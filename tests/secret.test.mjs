import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizePass } from '../js/crypto.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASS = join(ROOT, 'private', 'zauberwort.txt');
const PUBLIC = ['js', 'css', 'tests', 'tools', 'index.html', 'manifest.webmanifest', 'package.json'];

function files(p) {
  if (!existsSync(p)) return [];
  return statSync(p).isDirectory() ? readdirSync(p).flatMap(n => files(join(p, n))) : [p];
}

test('the Zauberwort never appears in a public file', { skip: !existsSync(PASS) }, () => {
  const secret = normalizePass(readFileSync(PASS, 'utf8'));
  assert.ok(secret.length >= 3);
  for (const f of PUBLIC.flatMap(p => files(join(ROOT, p)))) {
    if (/\.(png|ico)$/.test(f)) continue;
    // Ohne Inhalt in der Meldung: nur der Dateiname.
    assert.ok(!normalizePass(readFileSync(f, 'utf8')).includes(secret), `Zauberwort steckt in ${f}`);
  }
});
