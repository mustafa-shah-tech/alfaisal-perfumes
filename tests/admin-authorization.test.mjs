import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('rules require explicit boolean administrator claim', () => {
  for (const path of ['firestore.rules', 'storage.rules']) {
    const rules = read(path);
    assert.match(rules, /request\.auth != null && request\.auth\.token\.admin == true/);
    assert.doesNotMatch(rules, /return request\.auth != null;/);
  }
});
test('unknown Firestore collections are denied', () => {
  assert.match(read('firestore.rules'), /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});
test('admin interface requires claims and has no demo login', () => {
  const source = read('src/contexts/AuthContext.tsx');
  assert.match(source, /claims\.admin === true/);
  assert.match(source, /onIdTokenChanged/);
  assert.doesNotMatch(source, /localStorage|demo-admin-id/);
  assert.doesNotMatch(read('src/app/atelier/login/page.tsx'), /admin123/);
});

test('Atelier owns authentication and the public Firebase initializer does not load Auth', () => {
  assert.doesNotMatch(read('src/app/layout.tsx'), /AuthProvider|AuthContext/);
  assert.doesNotMatch(read('src/lib/firebase.ts'), /firebase\/auth|atelier-auth|getAuth\(/);
  assert.match(read('src/app/atelier/layout.tsx'), /<AuthProvider>[\s\S]*<AdminLayout>/);
  assert.match(read('src/lib/atelier-auth.ts'), /getAuth\(app\)/);
});
