import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_IDLE_MS, isIdleExpired } from '../src/lib/admin-idle';

test('administrator idle deadline expires at exactly 15 minutes', () => {
  const start = 1000000;
  assert.equal(isIdleExpired(start, start + ADMIN_IDLE_MS - 1), false);
  assert.equal(isIdleExpired(start, start + ADMIN_IDLE_MS), true);
});
test('missing, invalid and future activity fail closed', () => {
  for (const last of [0, -1, NaN, Infinity, 1001]) assert.equal(isIdleExpired(last, 1000), true);
});
