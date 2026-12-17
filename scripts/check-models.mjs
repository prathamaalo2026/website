#!/usr/bin/env node
/**
 * Weekly check that every pinned Groq model id still exists
 * (docs/chatbot-jonaki.md §3: "Check https://api.groq.com/openai/v1/models
 * in CI weekly and open an issue if a pinned id is gone").
 *
 * Usage: node --import tsx scripts/check-models.mjs
 * Env:   GROQ_API_KEY (optional for the models list; required if Groq asks)
 *        GH_TOKEN / GITHUB_REPOSITORY — when both are set and a model is gone,
 *        opens an issue with `gh issue create`.
 */
import { execFileSync } from 'node:child_process';
import { MODELS } from '../src/lib/jonaki/config.ts';

// Load .env locally (Astro does this automatically, plain Node does not).
try {
  process.loadEnvFile?.('.env');
} catch {
  /* no .env: CI passes env vars directly */
}

const MODELS_URL = 'https://api.groq.com/openai/v1/models';

async function fetchModels() {
  const key = process.env.GROQ_API_KEY;
  const headers = { Accept: 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(MODELS_URL, { headers, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Groq /models returned HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data?.data)) throw new Error('Unexpected /models response shape');
  return new Set(data.data.map((m) => m.id));
}

function openIssue(missing) {
  if (!process.env.GH_TOKEN || !process.env.GITHUB_REPOSITORY) return;
  const title = `Pinned Groq model missing: ${missing.join(', ')}`;
  const body = [
    'The weekly model check found pinned model ids that Groq no longer lists:',
    '',
    ...missing.map((id) => `- \`${id}\``),
    '',
    'See `docs/chatbot-jonaki.md` §3 for which model to switch to, then re-run evals.',
  ].join('\n');
  try {
    execFileSync('gh', ['issue', 'create', '--title', title, '--body', body], {
      stdio: 'inherit',
      env: process.env,
    });
    console.log(`Opened issue: ${title}`);
  } catch (err) {
    console.error(`Could not open issue: ${err.message}`);
  }
}

async function main() {
  let ids;
  try {
    ids = await fetchModels();
  } catch (err) {
    console.error(`check-models: could not fetch ${MODELS_URL}: ${err.message}`);
    if (!process.env.GROQ_API_KEY) {
      console.log('check-models: no GROQ_API_KEY set; skipping without failing locally.');
      return;
    }
    process.exit(1);
  }

  const missing = Object.values(MODELS).filter((id) => !ids.has(id));
  const preview = new Set([MODELS.injection, MODELS.policy]);
  for (const [step, id] of Object.entries(MODELS)) {
    const present = ids.has(id);
    const note = preview.has(id) ? ' (preview model; pipeline fails open without it)' : '';
    console.log(`${present ? 'ok  ' : 'GONE'} ${step.padEnd(9)} ${id}${note}`);
  }

  if (missing.length > 0) {
    openIssue(missing);
    console.error(`check-models: missing pinned model ids: ${missing.join(', ')}`);
    process.exit(1);
  }
  console.log('check-models: all pinned Groq model ids are present.');
}

main();
