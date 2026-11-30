import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingUnlocked, canSwap } from '../js/reload.js';

const bundle = doors => ({ v: 1, salt: 'S', verify: {}, doors });
const at = (d, h = 8) => new Date(2026, 11, d, h);

test('a door that is unlocked but not in the bundle triggers a reload', () => {
  assert.equal(missingUnlocked(bundle({ 1: {} }), at(2)), true);
});

test('no reload when every unlocked door is present', () => {
  assert.equal(missingUnlocked(bundle({ 1: {}, 2: {} }), at(2)), false);
});

test('no reload before December', () => {
  assert.equal(missingUnlocked(bundle({}), new Date(2026, 10, 30, 22)), false);
});

test('a freshly loaded bundle may replace the old one only with the same salt', () => {
  assert.equal(canSwap(bundle({}), bundle({ 1: {} })), true);
  assert.equal(canSwap(bundle({}), { ...bundle({ 1: {} }), salt: 'X' }), false);
  assert.equal(canSwap(bundle({}), null), false);
  assert.equal(canSwap(bundle({}), { salt: 'S' }), false);
});
