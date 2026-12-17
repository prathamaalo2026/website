import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KB_HASH,
  KB_MODE,
  KB_STATS,
  allChunkIds,
  findChunk,
  getKnowledgeFor,
} from '../src/lib/jonaki/kb.ts';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const kb = JSON.parse(readFileSync(join(ROOT, 'src', 'generated', 'kb.json'), 'utf8'));
const hashFile = readFileSync(join(ROOT, 'src', 'generated', 'kb-hash.txt'), 'utf8').trim();

test('the built knowledge base matches its recorded hash', () => {
  assert.equal(KB_HASH, kb.hash);
  assert.equal(hashFile, kb.hash);
  assert.equal(KB_STATS.mode, KB_MODE);
});

test('no TODO(team) block reaches the chatbot knowledge base', () => {
  for (const chunk of kb.chunks) {
    assert.doesNotMatch(`${chunk.title}\n${chunk.text}`, /TODO\(team\)/, chunk.id);
  }
  assert.doesNotMatch(kb.coreFacts.en.text, /TODO\(team\)/);
  assert.doesNotMatch(kb.coreFacts.bn.text, /TODO\(team\)/);
});

test('English and Bengali chunks are paired by id', () => {
  const en = new Set(kb.chunks.filter((c) => c.lang === 'en').map((c) => c.id));
  const bn = new Set(kb.chunks.filter((c) => c.lang === 'bn').map((c) => c.id));
  assert.deepEqual([...en].sort(), [...bn].sort());
  assert.ok(en.size > 10);
});

test('every chunk has a usable id, language, title, url and text', () => {
  for (const chunk of kb.chunks) {
    assert.match(chunk.id, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(chunk.lang === 'en' || chunk.lang === 'bn');
    assert.ok(chunk.title.length > 0);
    assert.ok(chunk.text.length > 0);
    assert.match(chunk.url, /^\//);
    if (chunk.lang === 'bn') assert.match(chunk.url, /^\/bn\//);
  }
});

test('core facts carry the facts the bot must never invent', () => {
  const en = kb.coreFacts.en.text;
  assert.match(en, /Pratham Aalo/);
  assert.match(en, /not a registered organisation/);
  assert.match(en, /no donations/i);
  assert.match(en, /not chosen/i);
  assert.match(en, /prathamaalo2026@gmail\.com/);
  assert.match(en, /not connected/i);
  assert.match(kb.coreFacts.bn.text, /প্রথম আলো/);
  assert.match(kb.coreFacts.bn.text, /নথিভুক্ত সংস্থা নয়/);
});

test('the whole-language mode sends every chunk plus the core facts', () => {
  const en = getKnowledgeFor('What is Pratham Aalo?', 'en');
  assert.equal(en.mode, 'all');
  assert.equal(en.chunks.length, KB_STATS.chunkCount.en);
  assert.equal(en.coreChunk.id, 'core-facts');
  assert.equal(en.coreChunk.lang, 'en');
  assert.ok(en.chunks.every((c) => c.lang === 'en'));

  const bn = getKnowledgeFor('প্রথম আলো কী?', 'bn');
  assert.equal(bn.chunks.length, KB_STATS.chunkCount.bn);
  assert.ok(bn.chunks.every((c) => c.lang === 'bn'));
});

test('findChunk and allChunkIds expose the core facts and paired pages', () => {
  assert.equal(findChunk('core-facts', 'en')?.lang, 'en');
  assert.equal(findChunk('core-facts', 'bn')?.lang, 'bn');
  const en = findChunk('the-school/overview', 'en');
  const bn = findChunk('the-school/overview', 'bn');
  assert.equal(en?.lang, 'en');
  assert.equal(bn?.lang, 'bn');
  assert.equal(en?.id, bn?.id);
  assert.ok(allChunkIds().includes('core-facts'));
  assert.ok(allChunkIds().includes('the-school/overview'));
});
