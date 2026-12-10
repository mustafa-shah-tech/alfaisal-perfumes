import { test } from 'node:test';
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { projectId, testContexts, testEnvironment } from './environment.mjs';

const image = new Uint8Array([1, 2, 3]);
const imageType = { contentType: 'image/png' };

function asset(context, name) {
  return ref(context.storage('gs://' + projectId + '.appspot.com'), 'catalog/' + name);
}

test('existing Storage rules preserve public reads and restrict image writes and deletions', async (context) => {
  const env = await testEnvironment('storage');
  context.after(() => env.cleanup());
  const { admin, guests } = testContexts(env);
  await env.withSecurityRulesDisabled(writer => uploadBytes(asset(writer, 'fixture.png'), image, imageType));
  await assertSucceeds(getDownloadURL(asset(guests[0], 'fixture.png')));
  for (const guest of guests) {
    await assertFails(uploadBytes(asset(guest, 'new.png'), image, imageType));
    await assertFails(uploadBytes(asset(guest, 'fixture.png'), image, imageType));
    await assertFails(deleteObject(asset(guest, 'fixture.png')));
  }
  const adminImage = asset(admin, 'admin.png');
  await assertSucceeds(uploadBytes(adminImage, image, imageType));
  await assertSucceeds(uploadBytes(adminImage, image, imageType));
  await assertFails(uploadBytes(adminImage, image, { contentType: 'text/plain' }));
  await assertFails(uploadBytes(adminImage, new Uint8Array(5 * 1024 * 1024), imageType));
  await assertSucceeds(deleteObject(adminImage));
});
