#!/usr/bin/env node
/**
 * Build Jonaki's knowledge base (docs/chatbot-jonaki.md §4).
 *
 * Reads every page in both languages from src/content/pages/{en,bn}/*.yaml,
 * plus the FAQ table (src/content/faq/faq.yaml) and fixed core facts
 * (src/content/jonaki/core-facts.yaml).
 *
 * Rules:
 *  - A section with a `todo` field containing "TODO(team)" is skipped whole.
 *  - A nested item (list row, decided item, role, …) containing "TODO(team)"
 *    is dropped on its own; the rest of its section survives.
 *  - The FAQ table carries a top-level TODO(team) until the team reviews every
 *    row, so it is skipped entirely until that line is removed.
 *  - Chunk ids are `${page}/${sectionId}` and are identical in EN and BN, so
 *    paired chunks can be added during retrieval.
 *  - Core facts are a real chunk with id `core-facts`, always included.
 *
 * Writes src/generated/kb.json and src/generated/kb-hash.txt, then logs the
 * measured token size per language.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

const SKIP_KEYS = new Set(['id', 'kind', 'to', 'toSection', 'linkTo', 'branches', 'form', 'source', 'todo', 'page', 'marginalia']);

function hasTodo(value) {
  return typeof value === 'string' && value.includes('TODO(team)');
}

function objectHasTodo(obj) {
  if (obj == null) return false;
  if (typeof obj === 'string') return hasTodo(obj);
  if (Array.isArray(obj)) return obj.some(objectHasTodo);
  if (typeof obj === 'object') return Object.values(obj).some(objectHasTodo);
  return false;
}

/** Plain text from a value; drops any nested item that contains a TODO string. */
function textOf(value) {
  if (value == null) return '';
  if (typeof value === 'string') {
    if (hasTodo(value)) return '';
    return value.trim();
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === 'object' && objectHasTodo(item)) return '';
        return textOf(item);
      })
      .filter(Boolean)
      .join('\n');
  }
  if (typeof value === 'object') {
    if (objectHasTodo(value)) return '';
    return Object.entries(value)
      .filter(([key]) => !SKIP_KEYS.has(key))
      .map(([, v]) => textOf(v))
      .filter(Boolean)
      .join('\n');
  }
  return '';
}

function pagePath(lang, page) {
  if (page === 'home') return lang === 'bn' ? '/bn/' : '/';
  return lang === 'bn' ? `/bn/${page}` : `/${page}`;
}

function readYaml(relPath) {
  return YAML.parse(readFileSync(join(ROOT, relPath), 'utf8'));
}

function estimateTokens(text, lang) {
  const charsPerToken = lang === 'bn' ? 2.2 : 4;
  return Math.ceil(text.length / charsPerToken);
}

function buildChunks() {
  const chunks = [];

  for (const lang of LANGS) {
    for (const page of PAGES) {
      const data = readYaml(`src/content/pages/${lang}/${page}.yaml`);
      const url = pagePath(lang, page);

      // Overview chunk from the lede (or the hero line on the home page).
      let overview = '';
      if (data.hero?.line && !hasTodo(data.hero.line)) overview = data.hero.line.trim();
      else if (data.lede && !hasTodo(data.lede)) overview = data.lede.trim();
      if (overview) {
        chunks.push({
          id: `${page}/overview`,
          lang,
          title: data.title,
          url,
          text: overview,
        });
      }

      for (const section of data.sections || []) {
        if (section.kind === 'teaser' || section.kind === 'links') continue; // home only points at pages; the full chunks live there
        if (hasTodo(section.todo)) continue; // whole section unconfirmed
        const text = textOf(section);
        if (!text) continue;
        const title = section.heading || section.name || data.title;
        chunks.push({
          id: `${page}/${section.id}`,
          lang,
          title: String(title),
          url: `${url}#${section.id}`,
          text,
        });
      }
    }
  }

  // FAQ table — skipped entirely while its top-level TODO(team) is present.
  const faq = readYaml('src/content/faq/faq.yaml');
  const faqSkipped = hasTodo(faq.todo);
  if (!faqSkipped) {
    for (const item of faq.items || []) {
      if (objectHasTodo(item)) continue;
      const [page, anchor] = item.page.split('#');
      if (!PAGES.includes(page)) throw new Error(`faq/${item.id}: unknown page "${page}"`);
      for (const lang of LANGS) {
        const q = item[`q_${lang}`];
        const a = item[`a_${lang}`];
        if (!q || !a) throw new Error(`faq/${item.id}: missing ${lang} question or answer`);
        chunks.push({
          id: `faq/${item.id}`,
          lang,
          title: q,
          url: pagePath(lang, page) + (anchor ? `#${anchor}` : ''),
          text: a,
          // Search words only: other ways to ask, in both languages. Never sent to the model or shown.
          ask: [item[`q_${lang === 'en' ? 'bn' : 'en'}`], ...(item.ask || [])],
          next: item.next || [],
        });
      }
    }
  }
  // The link under an answer names the section it leads to, not the question.
  const titleAt = new Map(chunks.filter((c) => !c.id.startsWith('faq/')).map((c) => [c.url, c.title]));
  for (const c of chunks) {
    if (c.id.startsWith('faq/')) c.source = titleAt.get(c.url) ?? titleAt.get(c.url.split('#')[0]) ?? readYaml(`src/content/pages/${c.lang}/${c.url.split('#')[0].split('/').pop()}.yaml`).title;
  }

  const faqIds = new Set(chunks.filter((c) => c.id.startsWith('faq/')).map((c) => c.id.slice(4)));
  for (const c of chunks) {
    for (const id of c.next || []) if (!faqIds.has(id)) throw new Error(`${c.id}: unknown follow-up "${id}"`);
  }

  // Core facts (always included, in both languages).
  const coreYaml = readYaml('src/content/jonaki/core-facts.yaml');
  const coreFacts = {};
  for (const lang of LANGS) {
    const text = String(coreYaml[lang] || '').trim();
    if (!text) throw new Error(`core-facts.yaml is missing the ${lang} block`);
    if (hasTodo(text)) throw new Error(`core-facts.yaml ${lang} block contains TODO(team)`);
    coreFacts[lang] = {
      id: 'core-facts',
      lang,
      title: lang === 'bn' ? 'মূল তথ্য' : 'Core facts',
      url: lang === 'bn' ? '/bn/' : '/',
      text,
    };
  }

  return { chunks, coreFacts, faqSkipped };
}

function main() {
  const { chunks, coreFacts, faqSkipped } = buildChunks();
  chunks.sort((a, b) => (a.lang === b.lang ? a.id.localeCompare(b.id) : a.lang.localeCompare(b.lang)));

  const tokens = { en: 0, bn: 0 };
  const chunkCount = { en: 0, bn: 0 };
  for (const lang of LANGS) {
    const own = chunks.filter((c) => c.lang === lang);
    chunkCount[lang] = own.length;
    tokens[lang] =
      estimateTokens(coreFacts[lang].text, lang) +
      own.reduce((sum, c) => sum + estimateTokens(`${c.title}\n${c.text}`, lang), 0);
  }

  const bodyForHash = { chunks, coreFacts };
  const hash = createHash('sha256').update(JSON.stringify(bodyForHash)).digest('hex');
  // Keep the old timestamp when nothing changed, so `git diff --exit-code src/generated` in CI stays clean.
  let builtAt = new Date().toISOString();
  try {
    const prev = JSON.parse(readFileSync(join(ROOT, 'src', 'generated', 'kb.json'), 'utf8'));
    if (prev.hash === hash && typeof prev.builtAt === 'string') builtAt = prev.builtAt;
  } catch {
    /* first build */
  }
  const out = {
    builtAt,
    hash,
    chunks,
    coreFacts,
    stats: {
      tokens,
      chunkCount,
      faqIncluded: !faqSkipped,
    },
  };

  const outDir = join(ROOT, 'src', 'generated');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'kb.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
  writeFileSync(join(outDir, 'kb-hash.txt'), hash + '\n', 'utf8');

  console.log(
    `[kb] en: ${chunkCount.en} chunks ~${tokens.en} tokens · bn: ${chunkCount.bn} chunks ~${tokens.bn} tokens`,
  );
  console.log(
    `[kb] faq=${faqSkipped ? 'skipped (TODO present)' : 'included'} · hash=${hash.slice(0, 12)}`,
  );
}

main();
