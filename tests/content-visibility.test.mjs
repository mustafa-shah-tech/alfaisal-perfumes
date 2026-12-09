import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');
for(const name of ["fragrances","packagingOptions","portfolio","testimonials","faqs"]) test(name+' requires published content or admin',()=>{
 const block=rules.split('match /'+name+'/{doc} {')[1].split('}')[0];
 assert.ok(block.includes('allow read: if isAdmin() || resource.data.visible == true;'));
});
