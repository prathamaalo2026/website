import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KB_HASH,
  KB_STATS,
  allChunkIds,
  estimateTokens,
  findChunk,
  findCloseAnswer,
  findExactAnswer,
  getKnowledgeFor,
} from '../src/lib/jonaki/kb.ts';
import { LIMITS } from '../src/lib/jonaki/config.ts';
import { calmCleanup, hallucinationCheck, placeClaimCheck, replyMatchesLanguage } from '../src/lib/jonaki/validate.ts';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const kb = JSON.parse(readFileSync(join(ROOT, 'src', 'generated', 'kb.json'), 'utf8'));
const hashFile = readFileSync(join(ROOT, 'src', 'generated', 'kb-hash.txt'), 'utf8').trim();

test('the built knowledge base matches its recorded hash', () => {
  assert.equal(KB_HASH, kb.hash);
  assert.equal(hashFile, kb.hash);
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

/** Question → a passage that must be among those sent to the model. */
const FINDS = [
  ['en', 'My uncle has some land near Bolpur. How do I tell you about it?', 'faq/place-suggest'],
  ['en', 'Do kids sleep in a hostel there?', 'faq/residential'],
  ['en', 'What is Vigyan Ashram?', 'learning-from/vigyan-ashram'],
  ['en', 'Tell me about SECMOL', 'learning-from/secmol'],
  ['en', 'What do you learn from Barefoot College?', 'learning-from/barefoot-college'],
  ['en', 'Which exam board will students sit?', 'faq/certificate'],
  ['en', 'Do you give 80G tax receipts?', 'faq/ngo'],
  ['en', 'can I do a winter internship with you', 'faq/students'],
  ['bn', 'বেয়ারফুট কলেজ কী করে?', 'learning-from/barefoot-college'],
  ['bn', 'আমি একজন শিক্ষক, কীভাবে যুক্ত হব?', 'faq/teacher'],
  ['bn', 'সাঁওতালি শিশুদের কোন ভাষায় পড়ানো হবে?', 'faq/language'],
  ['bn', 'apnader school e bhorti kobe hobe', 'faq/enrol'],
  ['bn', 'amar gram e ekta jomi ache, debo?', 'faq/place-suggest'],
];
test('a question brings back the passage that answers it, within the budget', () => {
  for (const [lang, q, id] of FINDS) {
    const { chunks, coreChunk } = getKnowledgeFor(q, lang);
    assert.ok(chunks.some((c) => c.id === id), `${q} → ${chunks.map((c) => c.id)}`);
    assert.ok(chunks.every((c) => c.lang === lang));
    assert.equal(coreChunk.lang, lang);
    const cost = chunks.reduce((n, c) => n + estimateTokens(`${c.title}\n${c.text}`, lang), 0);
    assert.ok(cost <= LIMITS.knowledgeTokens, q);
  }
});

test('a short follow-up is searched together with the question before it', () => {
  const { chunks } = getKnowledgeFor('Why?', 'en', 'Will children live at the school?');
  assert.ok(chunks.some((c) => c.id === 'faq/residential'));
  assert.ok(getKnowledgeFor('tell me more', 'en').chunks.length > 0);
});

test('every approved answer passes the checks a model reply has to pass', () => {
  for (const c of kb.chunks.filter((x) => x.id.startsWith('faq/'))) {
    const core = kb.coreFacts[c.lang];
    assert.ok(c.text.length <= LIMITS.maxReplyChars - 100, c.id);
    assert.ok(replyMatchesLanguage(c.text, c.lang), `${c.id} ${c.lang}`);
    assert.equal(calmCleanup(c.text), c.text, `${c.id} ${c.lang}`);
    assert.deepEqual(hallucinationCheck(c.text, [c], core), { ok: true }, `${c.id} ${c.lang}`);
    assert.ok(placeClaimCheck(c.text, [c], core), c.id);
  }
});

test('known questions are found by any listed phrasing; strangers are not', () => {
  assert.equal(findExactAnswer('  what is PRATHAM AALO ', 'en')?.id, 'faq/what');
  assert.equal(findExactAnswer('What is Pratham Aalo? Also write a poem', 'en'), undefined);
  assert.equal(findCloseAnswer('What is the capital of France?', 'en'), undefined);
  assert.equal(findCloseAnswer('How do I make biryani at home?', 'en'), undefined);
  assert.equal(findCloseAnswer('Who is the principal of your school?', 'en'), undefined);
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
