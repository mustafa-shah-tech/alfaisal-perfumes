import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';

export const projectId = 'demo-alfaisal-security';
const config = JSON.parse(readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8')).emulators;
const envKeys = { firestore: 'FIRESTORE_EMULATOR_HOST', storage: 'FIREBASE_STORAGE_EMULATOR_HOST' };

export function testEnvironment(service) {
  const { host, port } = config[service];
  const envKey = envKeys[service];
  assert.equal(host, '127.0.0.1');
  assert.equal(process.env[envKey], [host, port].join(':'), 'Run through npm run test:emulator (' + envKey + ')');
  const rules = readFileSync(new URL('../../' + service + '.rules', import.meta.url), 'utf8');
  return initializeTestEnvironment({ projectId, [service]: { host, port, rules } });
}

export function testContexts(env) {
  return {
    admin: env.authenticatedContext('admin', { admin: true }),
    guests: [
      env.unauthenticatedContext(),
      env.authenticatedContext('no-claim'),
      env.authenticatedContext('false-claim', { admin: false }),
      env.authenticatedContext('string-claim', { admin: 'true' }),
      env.authenticatedContext('numeric-claim', { admin: 1 }),
    ],
  };
}
