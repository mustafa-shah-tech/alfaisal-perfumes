import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedImageUrl } from '../src/lib/media-url';
test('accepts supported HTTPS image URLs', () => {
  assert.equal(isAllowedImageUrl('https://res.cloudinary.com/demo/image/upload/sample.jpg'), true);
  assert.equal(isAllowedImageUrl('https://firebasestorage.googleapis.com/v0/b/example/o/image.jpg?alt=media'), true);
});
test('rejects unsafe or unsupported URLs', () => {
  for (const value of ['http://res.cloudinary.com/demo/image/upload/sample.jpg','https://res.cloudinary.com.evil.example/demo/image/upload/sample.jpg','data:image/png;base64,abc','https://example.com/image.jpg','https://res.cloudinary.com/demo/raw/upload/file','https://user@res.cloudinary.com/demo/image/upload/sample.jpg']) assert.equal(isAllowedImageUrl(value), false);
});
