// Ein Renderer pro Block-Typ: (block, ctx) => HTMLElement
import { text } from './text.js';
import { steps } from './steps.js';
import { quiz } from './quiz.js';
import { riddles } from './riddles.js';
import { letter } from './letter.js';
import { doc } from './doc.js';
import { bingo } from './bingo.js';
import { joker } from './joker.js';
import { chat } from './chat.js';
import { auftrag } from './auftrag.js';

export const renderers = { text, steps, quiz, riddles, letter, doc, bingo, joker, chat, auftrag };
