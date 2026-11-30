import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePass, deriveKey, encryptJson, decryptJson, unlockBundle, newSalt } from '../js/crypto.js';

test('encrypt/decrypt roundtrip', async () => {
  const key = await deriveKey('geheim', newSalt());
  const box = await encryptJson(key, { a: 1 });
  assert.deepEqual(await decryptJson(key, box), { a: 1 });
});

test('wrong key decrypts to null', async () => {
  const salt = newSalt();
  const box = await encryptJson(await deriveKey('richtig', salt), { a: 1 });
  assert.equal(await decryptJson(await deriveKey('falsch', salt), box), null);
});

test("pass normalization ignores case and whitespace", () => {
  assert.equal(normalizePass(" Lebkuchen Dose "), normalizePass("lebkuchendose"));
  assert.equal(normalizePass("LEBKUCHENDOSE\n"), "lebkuchendose");
});

test("a one-word pass opens with any case and surrounding spaces", async () => {
  const salt = newSalt();
  const key = await deriveKey(normalizePass("Zimtstern"), salt);
  const bundle = { v: 1, salt, verify: await encryptJson(key, "ok"), doors: {} };
  assert.ok(await unlockBundle("ZIMTSTERN ", bundle));
  assert.ok(await unlockBundle(" zimtstern", bundle));
  assert.ok(await unlockBundle("Zimtstern. ", bundle), "iPhone double-space adds a full stop");
  assert.ok(await unlockBundle("Zimtstern!", bundle));
});

test('unlockBundle returns a key for the right word and null for a wrong one', async () => {
  const salt = newSalt();
  const key = await deriveKey(normalizePass('Testwort'), salt);
  const bundle = { v: 1, salt, verify: await encryptJson(key, 'ok'), doors: {} };
  assert.ok(await unlockBundle(' testWort ', bundle));
  assert.equal(await unlockBundle('anders', bundle), null);
});
