import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kids } from '../js/dom.js';

test('kids drops null, undefined and false so replaceChildren never prints "null"', () => {
  const a = { n: 'a' };
  const b = { n: 'b' };
  assert.deepEqual(kids(a, null, b, undefined, false), [a, b]);
});

test('kids keeps real nodes in order', () => {
  const a = { n: 'a' };
  assert.deepEqual(kids(null, a), [a]);
});
