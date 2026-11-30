// Firmen-Look, der erst nach dem Zauberwort sichtbar wird (Logo liegt verschlüsselt im Bündel).
import { decryptJson } from './crypto.js';

export async function loadBrand(bundle, key) {
  if (!bundle || !bundle.brand) return null;
  const brand = await decryptJson(key, bundle.brand);
  if (!brand || typeof brand.logo !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/.test(brand.logo)) return null;
  return { logo: brand.logo };
}
