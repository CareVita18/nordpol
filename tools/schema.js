// Prüft den Aufbau eines Türchens. Fehlertexte nennen nur Pfad und Feldname, nie Inhalt.

const SPECS = {
  text: { required: ['body'] },
  steps: {
    required: ['items'],
    check: b => (Array.isArray(b.items) && b.items.every(i => i && typeof i.text === 'string' && i.text)
      ? [] : ["Feld 'items' braucht Einträge mit 'text'"]),
  },
  quiz: {
    required: ['questions'],
    check: b => [
      ...(Array.isArray(b.questions) && b.questions.every(validQuestion) ? []
        : ["Feld 'questions' braucht Fragen mit 'q', mind. 2 'options' und gültigem 'correct'"]),
      ...(b.players === undefined || (Array.isArray(b.players) && b.players.length >= 2 && b.players.every(isText))
        ? [] : ["Feld 'players' braucht mindestens 2 Namen"]),
    ],
  },
  riddles: {
    required: ['items'],
    check: b => (Array.isArray(b.items) && b.items.every(i => i && isText(i.q) && isText(i.a))
      ? [] : ["Feld 'items' braucht Einträge mit 'q' und 'a'"]),
  },
  letter: { required: ['to', 'body', 'from'] },
  bingo: {
    required: ['id', 'items'],
    check: b => (b.items === undefined || (Array.isArray(b.items) && b.items.length === 16 && b.items.every(isText))
      ? [] : ["Feld 'items' braucht genau 16 Texte"]),
  },
  joker: { required: ['holder', 'text'] },
  auftrag: {
    required: ['id', 'text'],
    check: b => (b.beweis === undefined || isText(b.beweis) ? [] : ["Feld 'beweis' muss ein Text sein"]),
  },
  chat: {
    required: ['lines'],
    check: b => (b.lines === undefined || (Array.isArray(b.lines) && b.lines.every(l => l && isText(l.who) && isText(l.text)))
      ? [] : ["Feld 'lines' braucht Einträge mit 'who' und 'text'"]),
  },
  doc: {
    required: ['kind'],
    check: b => {
      if (b.rows === undefined && b.body === undefined) return ["Feld 'rows' oder 'body' fehlt"];
      if (b.rows !== undefined && !(Array.isArray(b.rows) && b.rows.every(r => Array.isArray(r) && r.length === 2 && r.every(isText)))) {
        return ["Feld 'rows' braucht Paare aus zwei Texten"];
      }
      return [];
    },
  },
};

function isText(v) {
  return typeof v === 'string' && v.trim() !== '';
}

function validQuestion(x) {
  return x && isText(x.q) && Array.isArray(x.options) && x.options.length >= 2 && x.options.every(isText)
    && (x.correct === undefined || (Number.isInteger(x.correct) && x.correct >= 0 && x.correct < x.options.length));
}

export const BLOCK_TYPES = Object.keys(SPECS);

const missing = v => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

export function validateDoor(door) {
  const errors = [];
  if (!door || typeof door !== 'object') return ['Tür: kein Objekt'];
  if (typeof door.title !== 'string' || !door.title) errors.push("Feld 'title' fehlt");
  if (door.kicker !== undefined && !isText(door.kicker)) errors.push("Feld 'kicker' muss ein Text sein");
  if (!Array.isArray(door.blocks) || door.blocks.length === 0) {
    errors.push("Feld 'blocks' fehlt oder ist leer");
    return errors;
  }
  door.blocks.forEach((block, i) => {
    const at = `blocks[${i}]`;
    const spec = block && SPECS[block.type];
    if (!spec) {
      errors.push(`${at}: unbekannter Typ`);
      return;
    }
    for (const field of spec.required) {
      if (missing(block[field])) errors.push(`${at}: Feld '${field}' fehlt`);
    }
    if (spec.check) errors.push(...spec.check(block).map(e => `${at}: ${e}`));
  });
  return errors;
}
