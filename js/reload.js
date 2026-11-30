// Neue Türchen werden abends veröffentlicht. Bleibt die App offen, muss sie die Datei nachladen.
import { isUnlocked } from './schedule.js';

// true, wenn ein schon freigeschaltetes Türchen in der geladenen Datei noch fehlt.
export function missingUnlocked(bundle, now) {
  for (let d = 1; d <= 24; d++) {
    if (isUnlocked(d, now) && !bundle.doors[d]) return true;
  }
  return false;
}

// Die neu geladene Datei darf die alte nur ersetzen, wenn der Schlüssel weiter passt (gleiches Salz).
export function canSwap(oldBundle, newBundle) {
  return Boolean(newBundle && newBundle.doors && typeof newBundle.doors === 'object'
    && newBundle.salt === oldBundle.salt);
}
