// 4×4-Bingo für die Leitungsrunde. Antippen markiert, der Stand bleibt auf dem Handy gespeichert.
import { h } from '../dom.js';
import { KEYS } from '../keys.js';

const LINES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12],
];

export function hasBingo(marked) {
  return LINES.some(line => line.every(i => marked[i]));
}

export function bingo(block, ctx) {
  const key = KEYS.bingo(block.id);
  const saved = ctx.store.get(key, null);
  const marked = Array.isArray(saved) && saved.length === 16 ? saved.map(Boolean) : Array(16).fill(false);
  const status = h('p', { class: 'bingo-status', role: 'status' });

  const update = () => {
    status.textContent = hasBingo(marked) ? 'BINGO! Laut rufen! 🎉' : `${marked.filter(Boolean).length} von 16 abgehakt`;
  };

  const cells = block.items.map((item, i) => {
    const cell = h('button', {
      class: `bingo-cell${marked[i] ? ' on' : ''}`, type: 'button', 'aria-pressed': String(marked[i]), text: item,
      onclick: () => {
        marked[i] = !marked[i];
        cell.classList.toggle('on', marked[i]);
        cell.setAttribute('aria-pressed', String(marked[i]));
        ctx.store.set(key, marked);
        update();
      },
    });
    return cell;
  });
  update();

  return h('section', { class: 'block block-bingo' },
    block.title ? h('h3', { text: block.title }) : null,
    h('div', { class: 'bingo-grid' }, cells),
    status);
}
