#!/usr/bin/env node
/**
 * Internal link + anchor check for the built static site.
 *
 * Scans every generated HTML file in .vercel/output/static, resolves every
 * same-origin href/src to a file in the output, and verifies that #anchors
 * exist in the target document. External links, mailto:, tel: and data: URLs
 * are ignored (external sites are not fetched here).
 *
 * Usage: node scripts/check-links.mjs
 * Requires a fresh `npm run build`.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const STATIC = join(ROOT, '.vercel', 'output', 'static');

if (!existsSync(STATIC)) {
  console.error('check-links: .vercel/output/static is missing — run `npm run build` first.');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function routeForFile(file) {
  const rel = relative(STATIC, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  if (rel.endsWith('.html')) return `/${rel.slice(0, -'.html'.length)}`;
  return `/${rel}`;
}

const htmlFiles = walk(STATIC).filter((f) => extname(f) === '.html');
const pages = new Map();
for (const file of htmlFiles) {
  pages.set(routeForFile(file), readFileSync(file, 'utf8'));
}

const idsIn = (html) => {
  const ids = new Set();
  for (const m of html.matchAll(/\sid=["']([^"']+)["']/g)) ids.add(m[1]);
  for (const m of html.matchAll(/\sname=["']([^"']+)["']/g)) ids.add(m[1]);
  return ids;
};

const idCache = new Map();
function hasAnchor(route, hash) {
  const html = pages.get(route);
  if (!html) return false;
  if (!idCache.has(route)) idCache.set(route, idsIn(html));
  return idCache.get(route).has(decodeURIComponent(hash));
}

function fileForPath(pathname) {
  const clean = decodeURIComponent(pathname);
  const candidates = [];
  if (clean.endsWith('/')) candidates.push(join(STATIC, clean, 'index.html'));
  else {
    candidates.push(join(STATIC, clean));
    candidates.push(join(STATIC, `${clean}.html`));
    candidates.push(join(STATIC, clean, 'index.html'));
  }
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

const problems = [];
let checked = 0;

for (const [route, html] of pages) {
  for (const match of html.matchAll(/\s(href|src)=["']([^"']*)["']/g)) {
    const attr = match[1];
    const raw = match[2].trim();
    if (!raw) continue;
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) continue; // http(s), mailto, tel, data, protocol-relative
    checked += 1;

    let url;
    try {
      url = new URL(raw, `http://prathamaalo.test${route}`);
    } catch {
      problems.push(`${route}: cannot parse ${attr}="${raw}"`);
      continue;
    }
    if (url.origin !== 'http://prathamaalo.test') continue;

    const pathname = url.pathname;
    if (!fileForPath(pathname)) {
      problems.push(`${route}: missing target for ${attr}="${raw}" (${pathname})`);
      continue;
    }
    if (url.hash) {
      const targetRoute = pathname.endsWith('/')
        ? pathname
        : pathname.endsWith('.html')
          ? routeForFile(fileForPath(pathname))
          : pathname;
      if (!hasAnchor(targetRoute, url.hash.slice(1))) {
        problems.push(`${route}: missing anchor for ${attr}="${raw}" (#${url.hash.slice(1)})`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`Link check failed (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

console.log(`Link check OK: ${checked} internal links across ${pages.size} pages, all targets and anchors exist.`);
