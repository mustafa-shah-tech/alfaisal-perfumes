import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('quotation review leaves the inquiry unsent until the customer sends it in WhatsApp', () => {
 const wizard = read('src/components/QuotationWizard.tsx');
 assert.match(wizard, /Your request is not sent yet\. Open WhatsApp and press Send/);
 assert.match(wizard, /validNumber \? <a href=\{buildWhatsAppUrl\(number, message\)\}/);
 assert.match(wizard, /WhatsApp is currently unavailable/);
 assert.doesNotMatch(wizard, /submitInquiry\(/);
});
test('unconfigured Firebase cannot acknowledge an inquiry',()=>{
 const s=read('src/lib/firestore.ts').split('export async function submitInquiry')[1];
 assert.match(s,/if \(!isFirebaseConfigured \|\| !db\?\.app\)/);
 assert.match(s,/throw new Error/);
});
