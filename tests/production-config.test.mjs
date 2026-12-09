import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('preview requires explicit opt-in',()=>assert.match(read('src/lib/firebase.ts'), /NEXT_PUBLIC_DESIGN_PREVIEW === 'true' && !isFirebaseConfigured/));
test('database helpers have no local fake persistence',()=>assert.doesNotMatch(read('src/lib/firestore.ts'),/localStorage|fakeId/));
test('public catalog placeholders are preview-only',()=>{for(const p of ['fragrances','portfolio','packaging','faq'])assert.match(read('src/app/'+p+'/page.tsx'),/isDesignPreview \? SEED_\w+ : \[\]/)});
