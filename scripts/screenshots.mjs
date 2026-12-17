#!/usr/bin/env node
/**
 * Full-page screenshots at 360px, 768px and 1280px for every page (EN + BN),
 * plus 200%-zoom checks (640 CSS px at 2x, like a 1280px window zoomed to 200%).
 *
 * Also fails if any page has horizontal overflow or a console/page error.
 * Output: screenshots/{lang}-{slug}-{width}.png and screenshots/zoom-*.png
 *
 * Requires a fresh `npm run build` (.vercel/output/static).
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { startPreview } from './preview-server.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'screenshots');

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

const VIEWPORTS = [
  { width: 360, height: 800, label: '360' },
  { width: 768, height: 1024, label: '768' },
  { width: 1280, height: 900, label: '1280' },
];

async function main() {
  mkdirSync(OUT, { recursive: true });
  const server = await startPreview();
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const problems = [];

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      page.on('pageerror', (err) => problems.push(`pageerror at ${vp.label}px: ${err.message}`));
      page.on('console', (msg) => {
        if (msg.type() === 'error') problems.push(`console error at ${vp.label}px: ${msg.text()}`);
      });

      for (const [lang, slug, route] of PAGES) {
        await page.goto(server.baseUrl + route, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(60);
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (overflow.scrollWidth > overflow.innerWidth + 1) {
          problems.push(
            `horizontal overflow at ${vp.width}px on ${route}: ${overflow.scrollWidth} > ${overflow.innerWidth}`,
          );
        }
        await page.screenshot({
          path: join(OUT, `${lang}-${slug}-${vp.label}.png`),
          fullPage: true,
        });
      }
      await context.close();
      console.log(`[screenshots] ${vp.label}px: ${PAGES.length} pages`);
    }

    // 200% zoom equivalent: a 1280px-wide window zoomed to 200% has a 640 CSS px viewport.
    const zoomContext = await browser.newContext({
      viewport: { width: 640, height: 450 },
      deviceScaleFactor: 2,
    });
    const zoomPage = await zoomContext.newPage();
    for (const [lang, slug, route] of [
      ['en', 'home', '/'],
      ['bn', 'home', '/bn/'],
      ['en', 'roadmap', '/roadmap'],
      ['en', 'join', '/join'],
      ['en', 'system', '/system'],
    ]) {
      await zoomPage.goto(server.baseUrl + route, { waitUntil: 'load' });
      await zoomPage.evaluate(() => document.fonts.ready);
      await zoomPage.waitForTimeout(60);
      const overflow = await zoomPage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (overflow.scrollWidth > overflow.innerWidth + 1) {
        problems.push(
          `horizontal overflow at 200% zoom on ${route}: ${overflow.scrollWidth} > ${overflow.innerWidth}`,
        );
      }
      await zoomPage.screenshot({ path: join(OUT, `zoom-${lang}-${slug}.png`), fullPage: true });
    }
    await zoomContext.close();
    console.log('[screenshots] 200% zoom checks: 5 pages');
  } finally {
    await browser.close();
    await server.stop();
  }

  if (problems.length > 0) {
    console.error(`\nScreenshot check problems (${problems.length}):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`Screenshots written to ${OUT} — no horizontal overflow or console errors.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
