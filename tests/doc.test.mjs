import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDoor } from '../tools/schema.js';

const door = (block, extra = {}) => ({ title: 'T', blocks: [block], ...extra });
const doc = { type: 'doc', kind: 'Krankmeldung', rows: [['Name', 'W.'], ['Dauer', 'bis 24.12.']], body: 'x', stamp: 'OK' };

test('a doc block with kind, rows, body and stamp is valid, and kicker is allowed', () => {
  assert.deepEqual(validateDoor(door(doc, { kicker: 'K' })), []);
});

test('doc needs a kind', () => {
  assert.deepEqual(validateDoor(door({ ...doc, kind: '' })), ["blocks[0]: Feld 'kind' fehlt"]);
});

test('doc rows must be pairs of two texts', () => {
  const errs = validateDoor(door({ ...doc, rows: [['nur eins']] }));
  assert.deepEqual(errs, ["blocks[0]: Feld 'rows' braucht Paare aus zwei Texten"]);
});

test('doc without rows and body is reported', () => {
  const { rows, body, ...bare } = doc;
  assert.deepEqual(validateDoor(door(bare)), ["blocks[0]: Feld 'rows' oder 'body' fehlt"]);
});

test('kicker must be text when present', () => {
  assert.deepEqual(validateDoor(door({ type: 'text', body: 'b' }, { kicker: 5 })), ["Feld 'kicker' muss ein Text sein"]);
});
