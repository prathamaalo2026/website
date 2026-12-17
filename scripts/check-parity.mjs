#!/usr/bin/env node
/**
 * Language parity gate (PLAN.md §4, §6, AGENTS.md).
 *
 * Fails the build (non-zero exit) if:
 *  - any page is missing its English or Bengali content file
 *  - the page/language frontmatter doesn't match the file path
 *  - EN and BN don't have the same sections in the same order (id + kind)
 *  - EN and BN don't have the same nested structure (keys, arrays, item counts)
 *  - a page repeats a section id, or a section has no id
 *  - the 404 route is missing in either language
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PAGES = [
  'home',
  'philosophy',
  'the-school',
  'learning-from',
  'roadmap',
  'notes',
  'join',
  'find-a-place',
  'people',
  'contact',
  'privacy',
];
const LANGS = ['en', 'bn'];

const errors = [];

function filePath(lang, page) {
  return join(ROOT, 'src', 'content', 'pages', lang, `${page}.yaml`);
}

function load(lang, page) {
  const path = filePath(lang, page);
  if (!existsSync(path)) {
    errors.push(`missing content file: src/content/pages/${lang}/${page}.yaml`);
    return null;
  }
  try {
    return YAML.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    errors.push(`invalid YAML in src/content/pages/${lang}/${page}.yaml: ${err.message}`);
    return null;
  }
}

/** Structural shape: primitives → typeof, arrays → array of shapes, objects → sorted keys. */
function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = shape(value[key]);
    return out;
  }
  return typeof value;
}

function collectShapeDiffs(a, b, path, out) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      out.push(`${path}: EN has ${a.length} items, BN has ${b.length}`);
      return;
    }
    for (let i = 0; i < a.length; i++) collectShapeDiffs(a[i], b[i], `${path}[${i}]`, out);
    return;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) {
      if (!(key in a)) out.push(`${path}.${key}: only in BN`);
      else if (!(key in b)) out.push(`${path}.${key}: only in EN`);
      else collectShapeDiffs(a[key], b[key], `${path}.${key}`, out);
    }
    return;
  }
  out.push(`${path}: structure differs (${String(a)} vs ${String(b)})`);
}

function checkPageIds(lang, page, data) {
  if (!Array.isArray(data.sections)) {
    errors.push(`${lang}/${page}: sections must be a list`);
    return;
  }
  const seen = new Set();
  for (const s of data.sections) {
    if (!s || typeof s !== 'object') {
      errors.push(`${lang}/${page}: a section is not an object`);
      continue;
    }
    if (!s.id || typeof s.id !== 'string') {
      errors.push(`${lang}/${page}: a section is missing its id`);
      continue;
    }
    if (seen.has(s.id)) errors.push(`${lang}/${page}: duplicate section id "${s.id}"`);
    seen.add(s.id);
    if (typeof s.kind !== 'string') errors.push(`${lang}/${page}#${s.id}: missing kind`);
  }
}

for (const page of PAGES) {
  const en = load('en', page);
  const bn = load('bn', page);

  for (const [lang, data] of [
    ['en', en],
    ['bn', bn],
  ]) {
    if (!data) continue;
    if (data.lang !== lang) errors.push(`${lang}/${page}: frontmatter lang is "${data.lang}", expected "${lang}"`);
    if (data.page !== page) errors.push(`${lang}/${page}: frontmatter page is "${data.page}", expected "${page}"`);
    if (!data.title) errors.push(`${lang}/${page}: missing title`);
    checkPageIds(lang, page, data);
  }

  if (!en || !bn) continue;

  const enIds = (en.sections || []).map((s) => `${s.id}:${s.kind}`);
  const bnIds = (bn.sections || []).map((s) => `${s.id}:${s.kind}`);
  if (JSON.stringify(enIds) !== JSON.stringify(bnIds)) {
    errors.push(`${page}: section ids/kinds/order differ between EN and BN`);
    errors.push(`  EN: ${enIds.join(', ')}`);
    errors.push(`  BN: ${bnIds.join(', ')}`);
  }

  const diffs = [];
  collectShapeDiffs(shape(en), shape(bn), page, diffs);
  for (const d of diffs.slice(0, 12)) errors.push(`structure ${d}`);
  if (diffs.length > 12) errors.push(`... and ${diffs.length - 12} more structural differences on ${page}`);
}

// The bilingual 404 exists in both languages (PLAN.md §5).
for (const rel of ['src/pages/404.astro', 'src/pages/bn/404.astro']) {
  if (!existsSync(join(ROOT, rel))) errors.push(`missing route file: ${rel}`);
}

if (errors.length > 0) {
  console.error(`Parity check failed (${errors.length} problem${errors.length === 1 ? '' : 's'}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Parity OK: ${PAGES.length} pages in EN + BN with matching structure; 404 routes present.`);
