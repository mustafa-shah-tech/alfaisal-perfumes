import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, deleteField, doc, getDoc, getDocs, orderBy,
  query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { testContexts, testEnvironment } from './environment.mjs';

const publicCatalogs = ['fragrances', 'packagingOptions', 'portfolio', 'testimonials', 'faqs'];
const publicCollections = ['settings', 'theme', 'homeContent', 'processSteps', 'services', 'about', 'seo', 'legal'];
const inquiry = {
  fullName: 'Synthetic Test Buyer',
  businessName: 'Synthetic Studio',
  email: 'buyer@example.test',
  phone: '+12025550101',
  fragrances: ['Fixture scent'],
  quantity: '100',
  message: 'Emulator fixture only.',
  createdAt: Timestamp.fromMillis(1000),
  read: false,
  status: 'New',
  notes: '',
};

let env;
let admin;
let guests;
const inquiryRef = (context, id = 'existing') => doc(context.firestore(), 'inquiries', id);

before(async () => {
  env = await testEnvironment('firestore');
  ({ admin, guests } = testContexts(env));
  await env.withSecurityRulesDisabled(async (writer) => {
    const db = writer.firestore();
    const batch = writeBatch(db);
    for (const id of ['existing', 'deletable', 'batch-existing']) batch.set(doc(db, 'inquiries', id), inquiry);
    batch.set(doc(db, 'inquiries', 'legacy'), { fullName: 'Synthetic legacy buyer', createdAt: inquiry.createdAt, legacyFlag: 'keep' });
    batch.set(doc(db, 'unlisted', 'existing'), { private: true });
    batch.set(doc(db, 'inquiries', 'existing', 'nested', 'existing'), { private: true });
    for (const name of publicCatalogs) {
      batch.set(doc(db, name, 'visible'), { visible: true, display: 'Fixture' });
      batch.set(doc(db, name, 'hidden'), { visible: false, display: 'Fixture' });
    }
    for (const name of publicCollections) batch.set(doc(db, name, 'fixture'), { display: 'Fixture' });
    await batch.commit();
  });
});

after(async () => {
  await env?.cleanup();
});

test('every client, including administrators, is denied inquiry creation', async () => {
  for (const context of [...guests, admin]) {
    await assertFails(setDoc(inquiryRef(context, 'new'), { ...inquiry, createdAt: serverTimestamp() }));
    await assertFails(setDoc(inquiryRef(context, 'new'), { fullName: inquiry.fullName, email: inquiry.email, phone: inquiry.phone }));
  }
});

test('guests and invalid admin claims cannot get, list, update, or delete inquiries', async () => {
  for (const guest of guests) {
    await assertFails(getDoc(inquiryRef(guest)));
    await assertFails(getDocs(collection(guest.firestore(), 'inquiries')));
    await assertFails(updateDoc(inquiryRef(guest), { read: true }));
    await assertFails(deleteDoc(inquiryRef(guest)));
  }
});

test('administrators retain ordered inbox reads and authorized deletion', async () => {
  const records = await assertSucceeds(getDocs(query(collection(admin.firestore(), 'inquiries'), orderBy('createdAt', 'desc'))));
  assert.ok(records.docs.some(record => record.id === 'existing'));
  assert.deepEqual((await assertSucceeds(getDoc(inquiryRef(admin)))).data(), inquiry);
  await assertSucceeds(deleteDoc(inquiryRef(admin, 'deletable')));
  assert.equal((await getDoc(inquiryRef(admin, 'deletable'))).exists(), false);
});

test('administrators can change only valid inbox fields and leave intake data intact', async () => {
  const existing = inquiryRef(admin);
  await assertSucceeds(updateDoc(existing, { read: true, status: 'Quoted', notes: 'x'.repeat(4000) }));
  await assertSucceeds(updateDoc(existing, { read: false, status: 'Won', notes: '' }));
  assert.deepEqual((await getDoc(existing)).data(), { ...inquiry, status: 'Won' });
});

test('malformed, deleted, extra, or changed customer fields are rejected', async () => {
  const existing = inquiryRef(admin);
  const invalidUpdates = [
    { read: 'true' }, { read: deleteField() },
    { status: 'Unrecognized' }, { status: deleteField() },
    { notes: 'x'.repeat(4001) }, { notes: { text: 'Invalid type' } }, { notes: deleteField() },
    { email: 'different@example.test' }, { message: deleteField() },
    { createdAt: serverTimestamp() }, { extra: 'Unexpected field' },
    { read: true, phone: '+12025550102' },
  ];
  for (const update of invalidUpdates) await assertFails(updateDoc(existing, update));
  await assertFails(setDoc(existing, { read: true, status: 'Closed', notes: '' }));
});

test('legacy records can receive valid staff metadata without backfilling or losing original fields', async () => {
  const legacy = inquiryRef(admin, 'legacy');
  await assertSucceeds(updateDoc(legacy, { read: true, notes: 'Follow up' }));
  assert.deepEqual((await getDoc(legacy)).data(), {
    fullName: 'Synthetic legacy buyer', createdAt: inquiry.createdAt, legacyFlag: 'keep', read: true, notes: 'Follow up',
  });
  await assertFails(updateDoc(legacy, { legacyFlag: deleteField() }));
});

test('a batch cannot hide a forbidden create alongside an authorized update', async () => {
  const existing = inquiryRef(admin, 'batch-existing');
  const batch = writeBatch(admin.firestore());
  batch.update(existing, { read: true });
  batch.set(inquiryRef(admin, 'batch-new'), inquiry);
  await assertFails(batch.commit());
  assert.equal((await getDoc(existing)).get('read'), false);
});

test('published content remains accessible while draft queries and public writes are denied', async () => {
  const guest = guests[0].firestore();
  for (const name of publicCatalogs) {
    const visible = await assertSucceeds(getDocs(query(collection(guest, name), where('visible', '==', true))));
    assert.deepEqual(visible.docs.map(document => document.id), ['visible']);
    await assertFails(getDoc(doc(guest, name, 'hidden')));
    await assertFails(getDocs(collection(guest, name)));
  }
  for (const name of publicCollections) await assertSucceeds(getDoc(doc(guest, name, 'fixture')));
  for (const visitor of guests) await assertFails(updateDoc(doc(visitor.firestore(), 'settings', 'fixture'), { display: 'Changed' }));
  await assertSucceeds(updateDoc(doc(admin.firestore(), 'settings', 'fixture'), { display: 'Admin edit' }));
  await assertSucceeds(getDoc(doc(admin.firestore(), 'fragrances', 'hidden')));
});

test('unknown and nested collections deny client access even to administrators', async () => {
  const db = admin.firestore();
  for (const path of ['unlisted/existing', 'inquiries/existing/nested/existing']) {
    const privateRef = doc(db, path);
    await assertFails(getDoc(privateRef));
    await assertFails(setDoc(privateRef, { changed: true }));
    await assertFails(deleteDoc(privateRef));
  }
});
