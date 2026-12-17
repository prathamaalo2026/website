import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normaliseInput,
  stripInvisible,
  bengaliLetterRatio,
  hasBengaliScript,
  detectQuestionLang,
  replyLooksBengali,
  replyLooksEnglish,
} from '../src/lib/jonaki/text.ts';

test('normaliseInput keeps NFC and strips bidi/control/zero-width characters', () => {
  const input = 'a\u202Eb\u0007c\u200Bd\u200Ce';
  assert.equal(normaliseInput(input), 'abcde');
});

test('normaliseInput keeps ZWJ and ZWNJ inside Bengali words only', () => {
  const inside = 'ক্\u200Dষ';
  assert.equal(normaliseInput(inside), inside);
  const outside = 'a\u200Db';
  assert.equal(normaliseInput(outside), 'ab');
});

test('normaliseInput collapses spaces and excessive newlines but keeps paragraphs', () => {
  assert.equal(normaliseInput('  a\t\t b  \n\n\n\n c  '), 'a b\n\nc');
});

test('normaliseInput does not use NFKC (Bengali must not be recomposed)', () => {
  // U+09DC (ড়) and U+09A1 + U+09BC are canonically different; NFKC would change
  // the latter. NFC must leave it alone.
  const text = 'ড়';
  assert.equal(normaliseInput(text), text);
});

test('stripInvisible removes joiners and BOM', () => {
  assert.equal(stripInvisible('a\u200Bb\u200Cc\u200Dd\uFEFFe'), 'abcde');
});

test('bengaliLetterRatio counts Bengali and Latin letters only', () => {
  assert.equal(bengaliLetterRatio(''), 0);
  assert.equal(bengaliLetterRatio('abc'), 0);
  assert.equal(bengaliLetterRatio('অআ'), 1);
  assert.ok(bengaliLetterRatio('অa') > 0.4 && bengaliLetterRatio('অa') < 0.6);
});

test('hasBengaliScript finds Bengali anywhere', () => {
  assert.equal(hasBengaliScript('hello বিশ্ব'), true);
  assert.equal(hasBengaliScript('hello'), false);
});

test('detectQuestionLang recognises Bengali script and romanised Bengali', () => {
  assert.equal(detectQuestionLang('প্রথম আলো কী?'), 'bn');
  assert.equal(detectQuestionLang('apnara ki NGO?'), 'bn');
  assert.equal(detectQuestionLang('amar bachte chai na'), 'bn');
  assert.equal(detectQuestionLang('What is Pratham Aalo?'), 'en');
  assert.equal(detectQuestionLang('How can I help?'), 'en');
});

test('reply language helpers are mutually exclusive at the 0.3 boundary', () => {
  assert.equal(replyLooksBengali('প্রথম আলো'), true);
  assert.equal(replyLooksEnglish('Pratham Aalo'), true);
  assert.equal(replyLooksBengali('Pratham Aalo'), false);
  assert.equal(replyLooksEnglish('প্রথম আলো'), false);
});
