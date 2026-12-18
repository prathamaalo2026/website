#!/usr/bin/env node
/**
 * Builds the static raster images:
 *   public/og/en.png           1200×630  Open Graph card (English)
 *   public/og/bn.png           1200×630  Open Graph card (Bengali)
 *   public/apple-touch-icon.png 180×180  brand mark on white
 *
 * Rendered with the system Chrome via playwright-core, using the same fonts
 * and flat colours as the site (tokens: paper, graphite, red, rule). Re-run after changing fonts or the wordmark:
 *   npm run build:images
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
import { chromium } from 'playwright-core';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PUBLIC = join(ROOT, 'public');
const FONTS = join(PUBLIC, 'fonts');

const TOKENS = {
  paper: '#ffffff',
  graphite: '#202226',
  graphiteSoft: '#4a4f58',
  red: '#98241b',
  redLine: '#c8372d',
  rule: '#7fa2d4',
  ruleSoft: '#d6e1f2',
  yellow: '#f2d45c',
};

function fileUrl(path) {
  return pathToFileURL(path).href;
}

const fontCSS = `
  @font-face { font-family: 'Noto Serif Bengali'; font-weight: 700; unicode-range: U+0980-09FF;
    src: url('${fileUrl(join(FONTS, 'noto-serif-bengali-bengali-700.woff2'))}') format('woff2'); }
  @font-face { font-family: 'Noto Serif Bengali'; font-weight: 700; unicode-range: U+0000-00FF;
    src: url('${fileUrl(join(FONTS, 'noto-serif-bengali-latin-700.woff2'))}') format('woff2'); }
  @font-face { font-family: 'Anek Bangla'; font-weight: 600; unicode-range: U+0000-00FF;
    src: url('${fileUrl(join(FONTS, 'anek-bangla-latin-600.woff2'))}') format('woff2'); }
  @font-face { font-family: 'Anek Bangla'; font-weight: 400; unicode-range: U+0000-00FF;
    src: url('${fileUrl(join(FONTS, 'anek-bangla-latin-400.woff2'))}') format('woff2'); }
  @font-face { font-family: 'Anek Bangla'; font-weight: 400; unicode-range: U+0980-09FF;
    src: url('${fileUrl(join(FONTS, 'anek-bangla-bengali-400.woff2'))}') format('woff2'); }
`;

const MARK_SVG = readFileSync(join(PUBLIC, 'favicon.svg'), 'utf8').replace(
  '<svg ',
  '<svg style="display:block;width:100%;height:100%" ',
);

function ogHtml(lang) {
  const isBn = lang === 'bn';
  const tagline = isBn
    ? 'গ্রামবাংলার শিশুদের জন্য একটি গড়ে-ওঠা স্কুল'
    : 'A school-in-the-making for the children of rural Bengal';
  return `<!doctype html>
<html lang="${isBn ? 'bn' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
${fontCSS}
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; background: ${TOKENS.paper}; color: ${TOKENS.graphite}; overflow: hidden; }
  body { font-family: 'Anek Bangla', sans-serif; }
  .card { position: relative; width: 1200px; height: 630px; display: flex; }
  /* exercise-book ruling + red margin line */
  .ruling { position: absolute; inset: 0;
    background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 53px, ${TOKENS.ruleSoft} 53px, ${TOKENS.ruleSoft} 54px); }
  .margin { position: absolute; top: 0; bottom: 0; left: 76px; width: 4px; background: ${TOKENS.redLine}; }
  .left { position: relative; flex: 1; padding: 92px 24px 64px 124px; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
  .wordmark { font-family: 'Noto Serif Bengali', serif; font-weight: 700; font-size: ${isBn ? '112px' : '116px'}; line-height: 1.15; margin: 0; white-space: nowrap; }
  .sub { font-weight: 600; font-size: 34px; letter-spacing: 0.02em; color: ${TOKENS.graphiteSoft}; margin: 0; }
  .tagline { font-size: 33px; line-height: ${isBn ? '1.6' : '1.45'}; margin: 8px 0 0; max-width: 600px; }
  .right { position: relative; flex: none; width: 400px; display: flex; align-items: flex-end; justify-content: flex-end; padding: 0 56px 78px 0; }
  .letter { width: 330px; height: 270px; overflow: hidden; border-bottom: 5px solid ${TOKENS.rule};
    display: flex; align-items: flex-end; justify-content: flex-end;
    font-family: 'Noto Serif Bengali', serif; font-weight: 700; font-size: 320px; line-height: 1; }
  .letter span { display: block; margin-bottom: -60px; }
</style>
</head>
<body>
  <div class="card">
    <div class="ruling"></div><div class="margin"></div>
    <div class="left">
      <h1 class="wordmark">প্রথম আলো</h1>
      <p class="sub">Pratham Aalo · Dawn</p>
      <p class="tagline">${tagline}</p>
    </div>
    <div class="right"><div class="letter"><span>আ</span></div></div>
  </div>
</body>
</html>`;
}

function iconHtml() {
  return `<!doctype html>
<html><head><meta charset="utf-8" />
<style>
  html, body { margin: 0; width: 180px; height: 180px; background: ${TOKENS.paper}; }
  .wrap { width: 180px; height: 180px; display: flex; align-items: center; justify-content: center; }
  .mark { width: 140px; height: 140px; }
</style></head>
<body><div class="wrap"><div class="mark">${MARK_SVG}</div></div></body></html>`;
}

async function render(page, html, width, height, outPath) {
  const tmp = join(os.tmpdir(), `pa-image-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
  writeFileSync(tmp, html, 'utf8');
  try {
    await page.setViewportSize({ width, height });
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width, height }, type: 'png' });
  } finally {
    try {
      rmSync(tmp, { force: true });
    } catch {
      /* ignore */
    }
  }
}

async function main() {
  mkdirSync(join(PUBLIC, 'og'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    await render(page, ogHtml('en'), 1200, 630, join(PUBLIC, 'og', 'en.png'));
    await render(page, ogHtml('bn'), 1200, 630, join(PUBLIC, 'og', 'bn.png'));
    await render(page, iconHtml(), 180, 180, join(PUBLIC, 'apple-touch-icon.png'));
    console.log('[images] wrote public/og/en.png, public/og/bn.png, public/apple-touch-icon.png');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[images] failed:', err);
  process.exitCode = 1;
});
