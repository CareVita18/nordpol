// node tools/check.mjs [--all]
// Entschlüsselt jedes Türchen und prüft den Aufbau – ohne Inhalt auszugeben.
// --all: fehlende Türchen zählen als Fehler.
import { decryptJson } from '../js/crypto.js';
import { validateDoor } from './schema.js';
import { openBundle } from './lib.mjs';

const all = process.argv.includes('--all');
const { key, bundle } = await openBundle();
let bad = 0;

for (let day = 1; day <= 24; day++) {
  const box = bundle.doors[String(day)];
  if (!box) {
    console.log(`Tür ${day}: fehlt`);
    if (all) bad++;
    continue;
  }
  const door = await decryptJson(key, box);
  if (door === null) {
    console.log(`Tür ${day}: FEHLER: nicht entschlüsselbar`);
    bad++;
    continue;
  }
  const errors = validateDoor(door);
  if (errors.length) {
    console.log(`Tür ${day}: FEHLER: ${errors.join('; ')}`);
    bad++;
  } else {
    console.log(`Tür ${day}: ok`);
  }
}
process.exit(bad ? 1 : 0);
