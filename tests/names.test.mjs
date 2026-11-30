import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAMES = join(ROOT, 'private', 'names.txt');
const PUBLIC = ['js', 'css', 'tests', 'tools', 'index.html', 'manifest.webmanifest', 'package.json'];

function files(p) {
  if (!existsSync(p)) return [];
  return statSync(p).isDirectory() ? readdirSync(p).flatMap(n => files(join(p, n))) : [p];
}

test('no real name appears in a public file', { skip: !existsSync(NAMES) }, () => {
  const names = readFileSync(NAMES, 'utf8').split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(Boolean);
  for (const f of PUBLIC.flatMap(p => files(join(ROOT, p)))) {
    if (/\.(png|ico)$/.test(f)) continue;
    const src = readFileSync(f, 'utf8').toLowerCase();
    // Meldung nennt nur Datei und Nummer des Namens, nicht den Namen selbst.
    names.forEach((n, i) => assert.ok(!src.includes(n), `Name Nr. ${i + 1} steckt in ${f}`));
  }
});
