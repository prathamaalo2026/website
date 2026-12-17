import test from 'node:test';
import assert from 'node:assert/strict';
import { signReply, verifyReply, hasConfiguredHmacSecret } from '../src/lib/jonaki/hmac.ts';

test('a reply signature verifies and is stable within the process', () => {
  const reply = 'Pratham Aalo is a group of volunteers.';
  const signature = signReply(reply);
  assert.equal(verifyReply(reply, signature), true);
  assert.equal(signReply(reply), signature);
  assert.match(signature, /^[0-9a-f]{64}$/);
});

test('a changed reply or a forged signature does not verify', () => {
  const signature = signReply('real reply');
  assert.equal(verifyReply('tampered reply', signature), false);
  assert.equal(verifyReply('real reply', '0'.repeat(64)), false);
  assert.equal(verifyReply('real reply', ''), false);
  assert.equal(verifyReply('real reply', undefined), false);
});

test('the HMAC secret may be configured or ephemeral, never absent', () => {
  assert.equal(typeof hasConfiguredHmacSecret(), 'boolean');
  assert.equal(verifyReply('x', signReply('x')), true);
});
