// Spielkarte (Joker) mit Inhaber und Text.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function joker(block) {
  return h('section', { class: 'block block-joker' },
    h('div', { class: 'joker-card' },
      h('p', { class: 'joker-corner', text: 'J' }),
      h('p', { class: 'joker-title', text: block.title || 'Joker' }),
      h('p', { class: 'joker-holder', text: block.holder }),
      h('div', { class: 'prose joker-text', html: formatText(block.text) }),
      h('p', { class: 'joker-corner bottom', text: 'J' })));
}
