import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('preview requires explicit opt-in',()=>assert.match(read('src/lib/firebase.ts'), /NEXT_PUBLIC_DESIGN_PREVIEW === 'true' && !isFirebaseConfigured/));
test('database helpers have no local fake persistence',()=>assert.doesNotMatch(read('src/lib/firestore.ts'),/localStorage|fakeId/));
test('public catalog fixtures are available only in the development design preview', () => {
  for (const route of ['fragrances', 'portfolio', 'packaging', 'faq']) {
    const page = read(`src/app/${route}/page.tsx`);
    assert.match(page, /process\.env\.NODE_ENV === 'development' && isDesignPreview \? SEED_\w+ : getPublic\w+\(\)/);
    assert.match(page, /export const dynamic = 'force-dynamic'/);
    assert.doesNotMatch(page, /['"]use client['"]/);
  }
});
