// Alle Speicher-Schlüssel dieses Kalenders. Eigenes Präfix, weil andere Seiten
// unter derselben Adresse denselben Browser-Speicher nutzen.
export const KEYS = {
  pass: 'nordpol.pass',
  hint: 'nordpol.hintClosed',
  seen: day => `nordpol.seen.${day}`,
  bingo: id => `nordpol.bingo.${id}`,
  auftrag: id => `nordpol.auftrag.${id}`,
};
