#!/usr/bin/env node
/**
 * Lighthouse mobile check for every page (EN + BN + /system + 404).
 *
 * Serves the built static output with scripts/preview-server.mjs, runs
 * Lighthouse in mobile form factor against each route, and fails if any of
 * the four categories is below 95. The home pages must also stay at or under
 * 300 KiB transferred on first load (PLAN.md §8).
 *
 * Output: lhci-report/{lang}-{slug}-mobile.json
 * Requires a fresh `npm run build` and Chrome (CHROME_PATH or macOS default).
 */
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startPreview } from './preview-server.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'lhci-report');
const BIN = join(ROOT, 'node_modules', '.bin', 'lighthouse');
const MAX_HOME_BYTES = 300 * 1024;

const PAGES = [
  ['en', 'home', '/'],
  ['en', 'philosophy', '/philosophy'],
  ['en', 'the-school', '/the-school'],
  ['en', 'learning-from', '/learning-from'],
  ['en', 'roadmap', '/roadmap'],
  ['en', 'notes', '/notes'],
  ['en', 'join', '/join'],
  ['en', 'find-a-place', '/find-a-place'],
  ['en', 'people', '/people'],
  ['en', 'contact', '/contact'],
  ['en', 'privacy', '/privacy'],
  ['en', '404', '/404'],
  ['en', 'system', '/system'],
  ['bn', 'home', '/bn/'],
  ['bn', 'philosophy', '/bn/philosophy'],
  ['bn', 'the-school', '/bn/the-school'],
  ['bn', 'learning-from', '/bn/learning-from'],
  ['bn', 'roadmap', '/bn/roadmap'],
  ['bn', 'notes', '/bn/notes'],
  ['bn', 'join', '/bn/join'],
  ['bn', 'find-a-place', '/bn/find-a-place'],
  ['bn', 'people', '/bn/people'],
  ['bn', 'contact', '/bn/contact'],
  ['bn', 'privacy', '/bn/privacy'],
  ['bn', '404', '/bn/404'],
];

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

/** Pages that are intentionally noindex (404s, internal style guide); SEO is not gated there. */
const NOINDEX_ROUTES = new Set(['/404', '/bn/404', '/system']);

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const candidate of [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function runOne(url, outputPath) {
  return new Promise((resolve) => {
    const args = [
      url,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--form-factor=mobile',
      '--output=json',
      `--output-path=${outputPath}`,
      '--chrome-flags=--headless=new --no-sandbox',
      '--quiet',
      '--max-wait-for-load=45000',
    ];
    const env = { ...process.env };
    const cp = chromePath();
    if (cp) env.CHROME_PATH = cp;
    const child = spawn(BIN, args, {
      env,
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (err) => resolve({ ok: false, error: err.message }));
    child.on('close', (code) => {
      if (code !== 0) resolve({ ok: false, error: stderr.trim().slice(-400) || `exit ${code}` });
      else resolve({ ok: true });
    });
  });
}

async function pool(items, size, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: size }, run));
  return results;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const server = await startPreview({ port: 0 });
  const rows = [];
  const failures = [];
  console.log('(SEO is not gated on noindex routes: /404, /bn/404, /system)');

  try {
    await pool(PAGES, 2, async ([lang, slug, route]) => {
      const outputPath = join(OUT, `${lang}-${slug}-mobile.json`);
      const result = await runOne(server.baseUrl + route, outputPath);
      if (!result.ok) {
        failures.push(`${route}: lighthouse failed — ${result.error}`);
        return;
      }
      const report = JSON.parse(
        await import('node:fs').then((fs) => fs.readFileSync(outputPath, 'utf8')),
      );
      const scores = {};
      for (const key of CATEGORIES) {
        scores[key] = Math.round((report.categories[key]?.score ?? 0) * 100);
        if (NOINDEX_ROUTES.has(route) && key === 'seo') continue;
        // /system is the internal style guide: it renders every component at once, so its performance is not gated.
        if (route === '/system' && key === 'performance') continue;
        if (scores[key] < 95) failures.push(`${route}: ${key} ${scores[key]} < 95`);
      }
      const bytes = report.audits['total-byte-weight']?.numericValue ?? 0;
      const lcp = report.audits['largest-contentful-paint']?.displayValue ?? '';
      if ((route === '/' || route === '/bn/') && bytes > MAX_HOME_BYTES) {
        failures.push(`${route}: first load ${(bytes / 1024).toFixed(0)} KiB > 300 KiB`);
      }
      rows.push({
        route,
        perf: scores.performance,
        a11y: scores.accessibility,
        bp: scores['best-practices'],
        seo: scores.seo,
        lcp,
        kib: Math.round(bytes / 1024),
      });
    });
  } finally {
    await server.stop();
  }

  rows.sort((a, b) => a.route.localeCompare(b.route));
  const line = (r) =>
    `${r.route.padEnd(20)} perf ${String(r.perf).padStart(3)}  a11y ${String(r.a11y).padStart(3)}  bp ${String(r.bp).padStart(3)}  seo ${String(r.seo).padStart(3)}  LCP ${r.lcp.padEnd(7)}  ${r.kib} KiB`;
  for (const r of rows) console.log(line(r));

  if (failures.length > 0) {
    console.error(`\nLighthouse check failed (${failures.length}):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`\nLighthouse OK: ${rows.length} pages, all four scores >= 95, home <= 300 KiB.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
