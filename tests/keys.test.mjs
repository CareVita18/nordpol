import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KEYS } from '../js/keys.js';

const JS = join(dirname(fileURLToPath(import.meta.url)), '..', 'js');

test('every storage key starts with nordpol.', () => {
  const all = [KEYS.pass, KEYS.hint, KEYS.seen(3), KEYS.bingo('x'), KEYS.auftrag('a2')];
  for (const k of all) assert.ok(k.startsWith('nordpol.'), k);
  assert.equal(KEYS.seen(3), 'nordpol.seen.3');
  assert.equal(KEYS.bingo('x'), 'nordpol.bingo.x');
  assert.equal(KEYS.auftrag('a2'), 'nordpol.auftrag.a2');
});

function filesIn(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesIn(p) : [p];
  });
}

test("no code under js/ touches the other calendar's advent.* keys", () => {
  for (const file of filesIn(JS)) {
    const src = readFileSync(file, 'utf8');
    assert.ok(!src.includes("'advent.") && !src.includes('`advent.') && !src.includes('"advent.'), file);
  }
});
