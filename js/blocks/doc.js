// Dokument in Formular-Optik: Kopfzeile (Art), Feld-Tabelle, Fließtext, schräger Stempel.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function doc(block) {
  return h('section', { class: 'block block-doc' },
    h('div', { class: 'doc-sheet' },
      h('p', { class: 'doc-kind', text: block.kind }),
      block.rows ? h('dl', { class: 'doc-rows' },
        block.rows.flatMap(([label, value]) => [
          h('dt', { text: label }),
          h('dd', { html: formatText(value) }),
        ])) : null,
      block.body ? h('div', { class: 'prose doc-body', html: formatText(block.body) }) : null,
      block.stamp ? h('p', { class: 'doc-stamp', text: block.stamp }) : null));
}
