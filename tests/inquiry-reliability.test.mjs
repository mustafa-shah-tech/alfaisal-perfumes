import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('inquiry failure never reports success',()=>{
 const s=read('src/app/contact/page.tsx');
 const body=s.slice(s.indexOf('const handleSubmit'),s.indexOf('const whatsappDirectUrl'));
 assert.equal((body.match(/setSubmitted\(true\)/g)||[]).length,1);
 assert.ok(body.indexOf('await submitInquiry')<body.indexOf('setSubmitted(true)'));
 assert.match(body,/catch \(err: unknown\) \{[\s\S]*?setErrorMessage/);
});
test('unconfigured Firebase cannot acknowledge an inquiry',()=>{
 const s=read('src/lib/firestore.ts').split('export async function submitInquiry')[1];
 assert.match(s,/if \(!isFirebaseConfigured \|\| !db\?\.app\)/);
 assert.match(s,/throw new Error/);
});
