import test from 'node:test';
import assert from 'node:assert/strict';
import { handleSubmission } from '../src/lib/forms/submit.ts';

const validMembership = {
  form: 'membership',
  lang: 'en',
  name: 'Ananya Sen',
  contact: 'ananya@example.com',
  city: 'Kolkata',
  languages: 'Bengali, English',
  hours: '4 hours/week',
  role: 'Help with Bengali reading material.',
};

const validPlace = {
  form: 'place',
  lang: 'bn',
  location: 'বীরভূম, বোলপুর',
  placeType: 'পুরনো স্কুল বাড়ি ও সংলগ্ন জমি',
  owner: 'স্থানীয় ট্রাস্ট',
  relation: 'পাশের গ্রামের বাসিন্দা',
  contact: 'someone@example.com',
  notes: '',
};

test('honeypot submission succeeds silently without calling webhook', async () => {
  let called = false;
  const res = await handleSubmission(
    { ...validMembership, website: 'http://spam.example' },
    {
      ip: '203.0.113.1',
      skipRateLimit: true,
      webhookUrl: 'https://script.google.com/macros/s/demo/exec',
      fetchFn: async () => {
        called = true;
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    },
  );
  assert.equal(res.httpStatus, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'saved');
  assert.equal(called, false);
});

test('missing required fields return 400 with fieldErrors', async () => {
  const res = await handleSubmission(
    { form: 'membership', lang: 'en', name: ' ', contact: '', city: 'Kolkata', languages: 'BN', hours: '2', role: 'Teach' },
    { ip: '203.0.113.1', skipRateLimit: true, webhookUrl: 'https://script.google.com/macros/s/demo/exec' },
  );
  assert.equal(res.httpStatus, 400);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.status, 'invalid');
  assert.equal(res.body.fieldErrors?.name, 'required');
  assert.equal(res.body.fieldErrors?.contact, 'required');
});

test('unconfigured webhook returns 503 unconfigured instead of faking success', async () => {
  const res = await handleSubmission(validMembership, {
    ip: '203.0.113.1',
    skipRateLimit: true,
    webhookUrl: null,
  });
  assert.equal(res.httpStatus, 503);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.status, 'unconfigured');
});

test('valid membership and place payloads forward to webhook with optional secret', async () => {
  const seen = [];
  const res = await handleSubmission(validPlace, {
    ip: '203.0.113.1',
    skipRateLimit: true,
    webhookUrl: 'https://script.google.com/macros/s/demo/exec',
    webhookSecret: 'top-secret',
    fetchFn: async (url, init) => {
      seen.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    },
  });
  assert.equal(res.httpStatus, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'saved');
  assert.equal(seen.length, 1);
  assert.equal(seen[0].body.secret, 'top-secret');
  assert.equal(seen[0].body.form, 'place');
  assert.equal(seen[0].body.location, 'বীরভূম, বোলপুর');
  assert.equal('website' in seen[0].body, false);
});

test('upstream webhook failure returns 502 error', async () => {
  const res = await handleSubmission(validMembership, {
    ip: '203.0.113.1',
    skipRateLimit: true,
    webhookUrl: 'https://script.google.com/macros/s/demo/exec',
    fetchFn: async () => new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), { status: 200 }),
  });
  assert.equal(res.httpStatus, 502);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.status, 'error');
});
