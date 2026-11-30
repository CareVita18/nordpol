// node tools/brand.mjs <logo.png|jpg>
// Verschlüsselt das Logo und legt es in data/doors.json ab (sichtbar erst nach dem Zauberwort).
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { encryptJson } from '../js/crypto.js';
import { fail, openBundle, saveBundle } from './lib.mjs';

const file = process.argv[2];
if (!file) fail('Aufruf: node tools/brand.mjs <logo.png|jpg>');
const type = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' }[extname(file).toLowerCase()];
if (!type) fail('Logo muss .png, .jpg oder .webp sein.');

const logo = `data:image/${type};base64,${readFileSync(file).toString('base64')}`;
const { key, bundle } = await openBundle();
bundle.brand = await encryptJson(key, { logo });
saveBundle(bundle);
console.log(`Logo verschlüsselt (${Math.round(logo.length / 1024)} KB).`);
