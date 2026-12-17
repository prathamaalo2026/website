#!/usr/bin/env node
/**
 * Accessibility gate: runs axe-core (via @axe-core/playwright + system Chrome)
 * against every page in English and Bengali, plus the home page with the Jonaki
 * dialog open. Fails (exit 1) on any violation.
 *
 * Requires a fresh build (.vercel/output/static). Serves it with
 * scripts/preview-server.mjs, or uses BASE_URL if set.
 */
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { startPreview } from './preview-server.mjs';

const ROUTES = [
  '/',
  '/philosophy',
  '/the-school',
  '/learning-from',
  '/roadmap',
  '/notes',
  '/join',
  '/find-a-place',
  '/people',
  '/contact',
  '/privacy',
  '/404',
  '/system',
  '/bn/',
  '/bn/philosophy',
  '/bn/the-school',
  '/bn/learning-from',
  '/bn/roadmap',
  '/bn/notes',
  '/bn/join',
  '/bn/find-a-place',
  '/bn/people',
  '/bn/contact',
  '/bn/privacy',
  '/bn/404',
];

async function runAxe(page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations;
}

async function main() {
  const server = process.env.BASE_URL ? null : await startPreview();
  const base = process.env.BASE_URL || server.baseUrl;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  let totalViolations = 0;
  const consoleErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));

    for (const route of ROUTES) {
      await page.goto(base + route, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const violations = await runAxe(page);
      if (violations.length === 0) {
        console.log(`  ok   ${route}`);
      } else {
        totalViolations += violations.length;
        console.log(`  FAIL ${route} — ${violations.length} violation(s)`);
        for (const v of violations) {
          console.log(`       [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
          for (const node of v.nodes.slice(0, 3)) {
            console.log(`         ${node.target.join(' ')}`);
            if (node.failureSummary) console.log(`         ${node.failureSummary.split('\n')[0]}`);
          }
        }
      }
    }

    // Home page with the Jonaki dialog open (launcher click loads the widget).
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.click('#jonaki-launcher');
    await page.waitForSelector('#jonaki-panel:not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(250);
    const openViolations = await runAxe(page);
    if (openViolations.length === 0) {
      console.log('  ok   / (Jonaki dialog open)');
    } else {
      totalViolations += openViolations.length;
      console.log(`  FAIL / (Jonaki dialog open) — ${openViolations.length} violation(s)`);
      for (const v of openViolations) {
        console.log(`       [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
        for (const node of v.nodes.slice(0, 3)) console.log(`         ${node.target.join(' ')}`);
      }
    }
    // Keyboard: Esc closes and focus returns to the launcher; verify quickly.
    await page.keyboard.press('Escape');
    const closed = await page.getAttribute('#jonaki-panel', 'hidden');
    const focusId = await page.evaluate(() => document.activeElement?.id || '');
    if (closed === null || focusId !== 'jonaki-launcher') {
      console.log(`  FAIL Jonaki Esc/focus return (hidden=${closed}, focus=${focusId})`);
      totalViolations += 1;
    } else {
      console.log('  ok   Jonaki Esc closes and returns focus to launcher');
    }

    // Mobile home (360px): menu open and Jonaki sheet open.
    const mobile = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const mpage = await mobile.newPage();
    await mpage.goto(base + '/', { waitUntil: 'load' });
    await mpage.click('#jonaki-launcher');
    await mpage.waitForSelector('#jonaki-panel:not([hidden])', { timeout: 5000 });
    await mpage.waitForTimeout(250);
    const mobileViolations = await runAxe(mpage);
    if (mobileViolations.length === 0) {
      console.log('  ok   / at 360px with Jonaki sheet open');
    } else {
      totalViolations += mobileViolations.length;
      console.log(`  FAIL / at 360px with Jonaki sheet open — ${mobileViolations.length} violation(s)`);
      for (const v of mobileViolations) {
        console.log(`       [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
        for (const node of v.nodes.slice(0, 3)) console.log(`         ${node.target.join(' ')}`);
      }
    }
    await mobile.close();
    await context.close();
  } finally {
    await browser.close();
    if (server) await server.stop();
  }

  for (const e of consoleErrors) console.log(`  WARN ${e}`);

  if (totalViolations > 0 || consoleErrors.length > 0) {
    console.error(`\nAccessibility check failed: ${totalViolations} axe violation(s), ${consoleErrors.length} page error(s).`);
    process.exit(1);
  }
  console.log('\nAccessibility OK: 0 axe violations across all routes (EN + BN) and the Jonaki dialog.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
