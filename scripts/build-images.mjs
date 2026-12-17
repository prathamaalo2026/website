#!/usr/bin/env node
/**
 * Builds the static raster images:
 *   public/og/en.png           1200×630  Open Graph card (English)
 *   public/og/bn.png           1200×630  Open Graph card (Bengali)
 *   public/apple-touch-icon.png 180×180  lamp on white
 *
 * Rendered with the system Chrome via playwright-core, using the same fonts
 * and flat colours as the site (tokens: neel, dawn-1, dawn-2, haldi,
 * red-oxide, ink, alpana). Re-run after changing fonts or the wordmark:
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
  ink: '#1f1a17',
  alpana: '#ffffff',
  redOxide: '#7a2e22',
  neel: '#24346a',
  haldi: '#e3a224',
  dawn1: '#f7d9a8',
  dawn2: '#f0a65e',
  inkSoft: '#4a413b',
};

function fileUrl(path) {
  return pathToFileURL(path).href;
}

const fontCSS = `
  @font-face {
    font-family: 'Tiro Bangla';
    src: url('${fileUrl(join(FONTS, 'tiro-bangla-bengali-400.woff2'))}') format('woff2');
    font-weight: 400;
    unicode-range: U+0980-09FF;
  }
  @font-face {
    font-family: 'Tiro Bangla';
    src: url('${fileUrl(join(FONTS, 'tiro-bangla-latin-400.woff2'))}') format('woff2');
    font-weight: 400;
    unicode-range: U+0000-00FF;
  }
  @font-face {
    font-family: 'Hind Siliguri';
    src: url('${fileUrl(join(FONTS, 'hind-siliguri-latin-600.woff2'))}') format('woff2');
    font-weight: 600;
    unicode-range: U+0000-00FF;
  }
  @font-face {
    font-family: 'Hind Siliguri';
    src: url('${fileUrl(join(FONTS, 'hind-siliguri-bengali-400.woff2'))}') format('woff2');
    font-weight: 400;
    unicode-range: U+0980-09FF;
  }
`;

function sunriseSVG(width, height) {
  return `
  <svg width="${width}" height="${height}" viewBox="0 0 360 280" aria-hidden="true" style="display:block">
    <rect x="0" y="0" width="360" height="92" fill="${TOKENS.neel}"/>
    <rect x="0" y="92" width="360" height="64" fill="${TOKENS.dawn1}"/>
    <rect x="0" y="156" width="360" height="76" fill="${TOKENS.dawn2}"/>
    <path d="M 94 232 A 86 86 0 0 1 266 232 Z" fill="${TOKENS.haldi}"/>
    <path d="M 18 244 C 90 250, 270 250, 342 244" fill="none" stroke="${TOKENS.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M 48 260 C 120 265, 240 265, 312 260" fill="none" stroke="${TOKENS.redOxide}" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

const LAMP_SVG = readFileSync(join(PUBLIC, 'favicon.svg'), 'utf8')
  .replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')
  .replace(/width="64" height="64"/, '');

function ogHtml(lang) {
  const isBn = lang === 'bn';
  const wordmark = 'প্রথম আলো';
  const sub = 'Pratham Aalo · Dawn';
  const tagline = isBn
    ? 'গ্রামবাংলার শিশুদের জন্য একটি গড়ে-ওঠা স্কুল'
    : 'A school-in-the-making for the children of rural Bengal';
  const langAttr = isBn ? 'bn' : 'en';
  return `<!doctype html>
<html lang="${langAttr}">
<head>
<meta charset="utf-8" />
<style>
${fontCSS}
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; background: ${TOKENS.alpana}; color: ${TOKENS.ink}; overflow: hidden; }
  body { font-family: 'Hind Siliguri', sans-serif; }
  .card { position: relative; width: 1200px; height: 630px; background: ${TOKENS.alpana}; display: flex; align-items: stretch; }
  .alpana { position: absolute; top: 0; left: 0; right: 0; height: 26px; opacity: 0.9; }
  .left { flex: 1; padding: 96px 36px 72px 84px; display: flex; flex-direction: column; justify-content: center; gap: 24px; }
  .wordmark { font-family: 'Tiro Bangla', serif; font-size: ${isBn ? '118px' : '124px'}; line-height: 1.12; margin: 0; white-space: nowrap; }
  .sub { font-family: 'Hind Siliguri', sans-serif; font-weight: 600; font-size: 34px; letter-spacing: 0.02em; color: ${TOKENS.inkSoft}; margin: 0; }
  .rule { width: 132px; height: 8px; background: ${TOKENS.redOxide}; }
  .tagline { font-family: 'Hind Siliguri', sans-serif; font-weight: 400; font-size: ${isBn ? '33px' : '33px'}; line-height: ${isBn ? '1.55' : '1.45'}; margin: 0; max-width: 560px; }
  .right { flex: none; width: 440px; padding: 70px 64px 70px 0; display: flex; align-items: center; }
  .sun { width: 376px; height: 292px; border: 3px solid ${TOKENS.ink}; }
</style>
</head>
<body>
  <div class="card">
    <svg class="alpana" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1200" height="26" fill="${TOKENS.alpana}"/>
      <path d="M0 20 C 30 10, 60 10, 90 20 S 150 30, 180 20 S 240 10, 270 20 S 330 30, 360 20 S 420 10, 450 20 S 510 30, 540 20 S 600 10, 630 20 S 690 30, 720 20 S 780 10, 810 20 S 870 30, 900 20 S 960 10, 990 20 S 1050 30, 1080 20 S 1140 10, 1170 20 S 1195 24, 1200 22" fill="none" stroke="${TOKENS.ink}" stroke-opacity="0.24" stroke-width="2"/>
    </svg>
    <div class="left">
      <h1 class="wordmark">${wordmark}</h1>
      <p class="sub">${sub}</p>
      <div class="rule"></div>
      <p class="tagline">${tagline}</p>
    </div>
    <div class="right">
      <div class="sun">${sunriseSVG(370, 286)}</div>
    </div>
  </div>
</body>
</html>`;
}

function iconHtml() {
  return `<!doctype html>
<html><head><meta charset="utf-8" />
<style>
${fontCSS}
  html, body { margin: 0; width: 180px; height: 180px; background: ${TOKENS.alpana}; }
  .wrap { width: 180px; height: 180px; display: flex; align-items: center; justify-content: center; background: ${TOKENS.alpana}; }
  .lamp { width: 132px; height: 132px; }
</style></head>
<body><div class="wrap"><div class="lamp">${LAMP_SVG}</div></div></body></html>`;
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
