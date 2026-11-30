import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/storage.js';

const boom = () => { throw new Error('blocked'); };

test('falls back to memory when localStorage methods throw', () => {
  const s = createStore(() => ({ getItem: boom, setItem: boom, removeItem: boom }));
  s.set('advent.pass', 'abc');
  assert.equal(s.get('advent.pass', null), 'abc');
});

test('falls back to memory when localStorage itself is inaccessible', () => {
  const s = createStore(boom);
  s.set('k', { x: 1 });
  assert.deepEqual(s.get('k', null), { x: 1 });
});

test('roundtrips JSON through a working backend and removes', () => {
  const m = new Map();
  const s = createStore(() => ({
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
  }));
  s.set('a', { x: 1 });
  assert.equal(m.get('a'), '{"x":1}');
  assert.deepEqual(s.get('a', null), { x: 1 });
  s.remove('a');
  assert.equal(s.get('a', 'fallback'), 'fallback');
});

test('corrupt stored JSON returns the fallback', () => {
  const s = createStore(() => ({ getItem: () => '{kaputt', setItem() {}, removeItem() {} }));
  assert.equal(s.get('a', 'fb'), 'fb');
});

import { overlayStore } from '../js/storage.js';

function memBase() {
  const m = new Map();
  return { m, s: createStore(() => ({ getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) })) };
}

test('preview overlay: writes stay in memory and never reach the real storage', () => {
  const { m, s } = memBase();
  const o = overlayStore(s);
  o.set('nordpol.seen.5', true);
  assert.equal(o.get('nordpol.seen.5', false), true);
  assert.equal(m.has('nordpol.seen.5'), false);
});

test('preview overlay: reads fall back to the real storage', () => {
  const { s } = memBase();
  s.set('nordpol.pass', 'x');
  assert.equal(overlayStore(s).get('nordpol.pass', null), 'x');
});

test('preview overlay: remove hides a value without deleting it for real', () => {
  const { m, s } = memBase();
  s.set('k', 1);
  const o = overlayStore(s);
  o.remove('k');
  assert.equal(o.get('k', 'fb'), 'fb');
  assert.equal(m.get('k'), '1');
});
