import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveKey, encryptJson, newSalt, normalizePass } from '../js/crypto.js';
import { loadBrand } from '../js/brand.js';

async function setup() {
  const salt = newSalt();
  const key = await deriveKey(normalizePass('Zimtstern'), salt);
  return { key, bundle: { v: 1, salt, verify: await encryptJson(key, 'ok'), doors: {} } };
}

test('loadBrand returns the decrypted logo when the bundle has one', async () => {
  const { key, bundle } = await setup();
  bundle.brand = await encryptJson(key, { logo: 'data:image/png;base64,AAAA' });
  assert.deepEqual(await loadBrand(bundle, key), { logo: 'data:image/png;base64,AAAA' });
});

test('loadBrand returns null when the bundle has no brand', async () => {
  const { key, bundle } = await setup();
  assert.equal(await loadBrand(bundle, key), null);
});

test('loadBrand returns null for a logo that is not an image data URI', async () => {
  const { key, bundle } = await setup();
  bundle.brand = await encryptJson(key, { logo: 'javascript:alert(1)' });
  assert.equal(await loadBrand(bundle, key), null);
});
