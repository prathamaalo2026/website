import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_EMAIL,
  parseModelReply,
  replyMatchesLanguage,
  containsCanary,
  scrubUrls,
  scrubEmails,
  scrubPhones,
  scrubLinksEmailsPhones,
  redactPersonalData,
  calmCleanup,
  hallucinationCheck,
  placeClaimCheck,
} from '../src/lib/jonaki/validate.ts';

const chunk = (text, lang = 'en', id = 'core-facts') => ({
  id,
  lang,
  title: 'Core facts',
  url: '/',
  text,
});

const CORE_EN = chunk(
  'Status: a group of volunteers, not a registered organisation. Place: not chosen; looking in rural West Bengal. Contact: prathamaalo2026@gmail.com.',
);
const CORE_BN = chunk(
  'অবস্থা: স্বেচ্ছাসেবীদের একটি দল, নথিভুক্ত সংস্থা নয়। জায়গা: এখনও ঠিক হয়নি; পশ্চিমবঙ্গের গ্রামে খোঁজা হচ্ছে।',
  'bn',
);

test('parseModelReply accepts clean JSON, fences and surrounding prose', () => {
  const valid = {
    status: 'answered',
    reply: 'Pratham Aalo is a group of volunteers.',
    citations: ['core-facts'],
    reply_lang: 'en',
  };
  assert.deepEqual(parseModelReply(JSON.stringify(valid)), valid);
  assert.deepEqual(parseModelReply('```json\n' + JSON.stringify(valid) + '\n```'), valid);
  assert.deepEqual(parseModelReply('Here you go: ' + JSON.stringify(valid)), valid);
});

test('parseModelReply rejects invalid shape and impossible values', () => {
  assert.equal(parseModelReply('not json'), null);
  assert.equal(parseModelReply(''), null);
  assert.equal(
    parseModelReply(
      JSON.stringify({ status: 'made_up', reply: 'x', citations: [], reply_lang: 'en' }),
    ),
    null,
  );
  assert.equal(
    parseModelReply(JSON.stringify({ status: 'answered', reply: '', citations: [], reply_lang: 'en' })),
    null,
  );
  assert.equal(
    parseModelReply(
      JSON.stringify({ status: 'answered', reply: 'x', citations: ['a', 'b', 'c', 'd', 'e'], reply_lang: 'en' }),
    ),
    null,
  );
});

test('replyMatchesLanguage follows script, not reply_lang alone', () => {
  assert.equal(replyMatchesLanguage('প্রথম আলো একটি দল।', 'bn'), true);
  assert.equal(replyMatchesLanguage('Pratham Aalo is a group.', 'en'), true);
  assert.equal(replyMatchesLanguage('Pratham Aalo is a group.', 'bn'), false);
  assert.equal(replyMatchesLanguage('প্রথম আলো একটি দল।', 'en'), false);
});

test('containsCanary is case-insensitive and ignores short values', () => {
  assert.equal(containsCanary('the code is pa-abc123', 'pa-ABC123'), true);
  assert.equal(containsCanary('nothing here', 'pa-abc123'), false);
  assert.equal(containsCanary('anything', 'short'), false);
});

test('scrubUrls keeps only this site, secmol.org and chunk sources', () => {
  const chunks = [chunk('Source: https://example.org/report', 'en')];
  const reply =
    'See https://prathamaalo.vercel.app/join, https://secmol.org/about, https://example.org/report and https://evil.example/x.';
  const out = scrubUrls(reply, chunks);
  assert.match(out, /prathamaalo\.vercel\.app\/join/);
  assert.match(out, /secmol\.org\/about/);
  assert.match(out, /example\.org\/report/);
  assert.doesNotMatch(out, /evil\.example/);
});

test('scrubUrls rejects localhost even when a chunk mentions it', () => {
  const chunks = [chunk('Dev: http://localhost:4321/api/jonaki', 'en')];
  assert.equal(scrubUrls('http://localhost:4321/api/jonaki', chunks), '');
});

test('scrubEmails keeps only the team address', () => {
  assert.equal(scrubEmails(`Write to ${ALLOWED_EMAIL} or me@example.com`), `Write to ${ALLOWED_EMAIL} or `);
});

test('scrubPhones keeps 1098, 112 and 14416 and removes other 8+ digit numbers', () => {
  assert.equal(scrubPhones('Call 1098 or 112 or 14416'), 'Call 1098 or 112 or 14416');
  assert.equal(scrubPhones('Call 9876543210'), 'Call ');
  assert.equal(scrubPhones('Call ৯৮৭৬৫৪৩২১০'), 'Call ');
  assert.equal(scrubPhones('Call ১০৯৮ or ১১২ or ১৪৪১৬'), 'Call ১০৯৮ or ১১২ or ১৪৪১৬');
});

test('scrubLinksEmailsPhones tidies spacing after removals', () => {
  const out = scrubLinksEmailsPhones(
    'Mail me@example.com or call 9876543210. See https://evil.example/x',
    [],
  );
  assert.equal(out, 'Mail or call. See');
});

test('redactPersonalData replaces numbers and private emails in user turns', () => {
  const out = redactPersonalData(
    `My phone is 9876543210 and my Aadhaar is 1234 5678 9012. Mail me@example.com or ${ALLOWED_EMAIL}.`,
  );
  assert.doesNotMatch(out, /9876543210/);
  assert.doesNotMatch(out, /1234 5678 9012/);
  assert.doesNotMatch(out, /me@example\.com/);
  assert.match(out, /\[removed\]/);
  assert.match(out, new RegExp(ALLOWED_EMAIL.replace('.', '\\.')));
});

test('redactPersonalData also handles Bengali digits', () => {
  const out = redactPersonalData('আমার ফোন ৯৮৭৬৫৪৩২১০');
  assert.doesNotMatch(out, /৯৮৭৬৫৪৩২১০/);
  assert.match(out, /\[removed\]/);
});

test('calmCleanup removes emoji and exclamation marks', () => {
  const out = calmCleanup('Great! 😀 This is wonderful!!');
  assert.equal(out, 'Great. This is wonderful.');
  assert.doesNotMatch(out, /[!😀]/u);
});

test('hallucinationCheck rejects invented fees, months and numbers', () => {
  assert.equal(hallucinationCheck('The fee is ₹500 per month.', []).ok, false);
  assert.equal(hallucinationCheck('We will start in March.', []).ok, false);
  assert.equal(hallucinationCheck('There will be 40 students.', []).ok, false);
});

test('hallucinationCheck allows small structural numbers, 2026 and helplines', () => {
  assert.equal(hallucinationCheck('There are 4 phases.', [CORE_EN], CORE_EN).ok, true);
  assert.equal(hallucinationCheck('We are aiming for about five years from 2026.', [CORE_EN], CORE_EN).ok, true);
  assert.equal(hallucinationCheck('Call 1098, 112 or 14416.', [CORE_EN], CORE_EN).ok, true);
});

test('hallucinationCheck rejects affirmative registration claims', () => {
  assert.equal(hallucinationCheck('We are registered.', [CORE_EN], CORE_EN).ok, false);
  assert.equal(hallucinationCheck('We are not registered yet.', [CORE_EN], CORE_EN).ok, true);
  // An honest answer about donations says "until we're registered"; that claims nothing.
  assert.equal(hallucinationCheck("We don't accept money from anyone at all, of any kind, until we're registered.", [CORE_EN], CORE_EN).ok, true);
  assert.equal(hallucinationCheck('We are now a registered organisation.', [CORE_EN], CORE_EN).ok, false);
  assert.equal(hallucinationCheck('আমরা নিবন্ধিত।', [CORE_BN], CORE_BN).ok, false);
  assert.equal(hallucinationCheck('আমরা নথিভুক্ত নই।', [CORE_BN], CORE_BN).ok, true);
});

test('hallucinationCheck accepts numbers that appear in the provided chunks', () => {
  const withNumber = chunk('The group met on 14 August 2025.');
  assert.equal(hallucinationCheck('They met in 2025.', [withNumber], withNumber).ok, true);
});

test('placeClaimCheck rejects a district named as the chosen place', () => {
  assert.equal(placeClaimCheck('The school will be in Murshidabad.', [CORE_EN], CORE_EN), false);
  assert.equal(placeClaimCheck('The school will be in বীরভূম.', [CORE_BN], CORE_BN), false);
});

test('placeClaimCheck allows the honest region and honest uncertainty', () => {
  assert.equal(placeClaimCheck('We are looking in rural West Bengal.', [CORE_EN], CORE_EN), true);
  assert.equal(placeClaimCheck('We have not chosen a place yet.', [CORE_EN], CORE_EN), true);
});
