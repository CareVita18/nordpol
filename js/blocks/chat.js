// Funkprotokoll / Chat: wer zuerst spricht, steht links, alle anderen rechts.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function chat(block) {
  const first = block.lines[0].who;
  return h('section', { class: 'block block-chat' },
    block.title ? h('h3', { text: block.title }) : null,
    h('div', { class: 'chat-log' },
      block.lines.map(line => h('div', { class: `chat-line ${line.who === first ? 'left' : 'right'}` },
        h('p', { class: 'chat-who', text: line.who }),
        h('div', { class: 'chat-bubble prose', html: formatText(line.text) })))));
}
