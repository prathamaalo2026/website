#!/usr/bin/env node
/**
 * Builds the static raster images:
 *   public/og/en.png           1200×630  Open Graph card (English)
 *   public/og/bn.png           1200×630  Open Graph card (Bengali)
 *   public/apple-touch-icon.png 180×180  brand mark on white
 *
 * Rendered with the system Chrome via playwright-core, using the same fonts
 * and flat colours as the site (read from src/styles/tokens.css). Re-run after changing fonts or the wordmark:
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

const token = (name) =>
  readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8').match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]+)`))[1];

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
    ? 'গ্রামবাংলার ছেলেমেয়েদের জন্য একটা স্কুল গড়ার চেষ্টা'
    : 'A school-in-the-making for the children of rural Bengal';
  return `<!doctype html>
<html lang="${isBn ? 'bn' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
${fontCSS}
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; background: ${token('night')}; color: ${token('on-night')}; overflow: hidden; }
  body { font-family: 'Anek Bangla', sans-serif; }
  svg { position: absolute; inset: 0; }
  .copy { position: relative; padding: 92px 0 0 84px; }
  .wordmark { font-family: 'Noto Serif Bengali', serif; font-weight: 700; font-size: 132px; line-height: 1.2; margin: 0; white-space: nowrap; }
  .sub { font-weight: 600; font-size: 34px; margin: 10px 0 0; color: ${token('dawn-gold')}; }
  .tagline { font-size: 34px; line-height: ${isBn ? '1.6' : '1.45'}; margin: 16px 0 0; max-width: 560px; }
</style>
</head>
<body>
  <svg viewBox="0 0 1200 630" width="1200" height="630">
    ${[
      [470, 'night-2'], [340, 'night-3'], [230, 'dawn-clay'], [168, 'dawn-apricot'], [114, 'dawn-gold'], [66, 'sun'],
    ].map(([r, c]) => `<circle cx="900" cy="500" r="${r}" fill="${token(c)}"/>`).join('')}
    <path d="M0 540C200 508 420 556 640 536S1000 512 1200 540V630H0z" fill="${token('trees')}"/>
    <path d="M0 590C260 566 560 604 820 586S1100 576 1200 588V630H0z" fill="${token('earth')}"/>
  </svg>
  <div class="copy">
    <h1 class="wordmark">প্রথম আলো</h1>
    <p class="sub">Pratham Aalo · Dawn</p>
    <p class="tagline">${tagline}</p>
  </div>
</body>
</html>`;
}

function iconHtml() {
  return `<!doctype html>
<html><head><meta charset="utf-8" />
<style>
  html, body { margin: 0; width: 180px; height: 180px; background: ${token('paper')}; }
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
