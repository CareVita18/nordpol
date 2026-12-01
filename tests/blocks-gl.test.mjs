import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDoor } from '../tools/schema.js';
import { hasBingo } from '../js/blocks/bingo.js';

const marks = idx => Array.from({ length: 16 }, (_, i) => idx.includes(i));
const door = block => ({ title: 'T', blocks: [block] });
const sixteen = Array.from({ length: 16 }, (_, i) => `Feld ${i + 1}`);

test('hasBingo finds a full row, a full column and both diagonals', () => {
  assert.equal(hasBingo(marks([0, 1, 2, 3])), true);
  assert.equal(hasBingo(marks([3, 7, 11, 15])), true);
  assert.equal(hasBingo(marks([0, 5, 10, 15])), true);
  assert.equal(hasBingo(marks([3, 6, 9, 12])), true);
});

test('three in a row is not a bingo', () => {
  assert.equal(hasBingo(marks([0, 1, 2, 7])), false);
  assert.equal(hasBingo(marks([])), false);
});

test('bingo needs an id and exactly 16 texts', () => {
  assert.deepEqual(validateDoor(door({ type: 'bingo', id: 'b1', items: sixteen })), []);
  assert.deepEqual(validateDoor(door({ type: 'bingo', id: 'b1', items: sixteen.slice(1) })),
    ["blocks[0]: Feld 'items' braucht genau 16 Texte"]);
  assert.deepEqual(validateDoor(door({ type: 'bingo', items: sixteen })), ["blocks[0]: Feld 'id' fehlt"]);
});

test('joker needs holder and text', () => {
  assert.deepEqual(validateDoor(door({ type: 'joker', holder: 'X', text: 'Y' })), []);
  assert.deepEqual(validateDoor(door({ type: 'joker', text: 'Y' })), ["blocks[0]: Feld 'holder' fehlt"]);
});

test('chat needs lines with who and text', () => {
  assert.deepEqual(validateDoor(door({ type: 'chat', lines: [{ who: 'A', text: 'hallo' }] })), []);
  assert.deepEqual(validateDoor(door({ type: 'chat', lines: [{ who: 'A' }] })),
    ["blocks[0]: Feld 'lines' braucht Einträge mit 'who' und 'text'"]);
});

test('auftrag needs an id and a text', () => {
  assert.deepEqual(validateDoor(door({ type: 'auftrag', id: 'a2', text: 'Tu was' })), []);
  assert.deepEqual(validateDoor(door({ type: 'auftrag', text: 'Tu was' })), ["blocks[0]: Feld 'id' fehlt"]);
  assert.deepEqual(validateDoor(door({ type: 'auftrag', id: 'a2' })), ["blocks[0]: Feld 'text' fehlt"]);
});

test('auftrag may carry a photo proof text, which must be text', () => {
  assert.deepEqual(validateDoor(door({ type: 'auftrag', id: 'a2', text: 'Tu was', beweis: 'Foto vom Zettel' })), []);
  assert.deepEqual(validateDoor(door({ type: 'auftrag', id: 'a2', text: 'Tu was', beweis: 3 })),
    ["blocks[0]: Feld 'beweis' muss ein Text sein"]);
});
