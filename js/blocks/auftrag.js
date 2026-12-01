// Kleiner Alltags-Auftrag mit Abhaken. Der Stand bleibt auf dem Handy gespeichert.
import { h } from '../dom.js';
import { formatText } from '../format.js';
import { KEYS } from '../keys.js';

export function auftrag(block, ctx) {
  const key = KEYS.auftrag(block.id);
  let done = ctx.store.get(key, false) === true;
  const stamp = h('p', { class: 'auftrag-stamp', text: 'Erledigt ✔' });
  const button = h('button', { class: 'btn-secondary auftrag-btn', type: 'button' });

  const update = () => {
    stamp.hidden = !done;
    button.textContent = done ? 'Doch noch nicht' : 'Auftrag erledigt';
    card.classList.toggle('done', done);
  };
  button.onclick = () => {
    done = !done;
    ctx.store.set(key, done);
    update();
  };

  const card = h('div', { class: 'auftrag-card' },
    h('p', { class: 'auftrag-title', text: block.title || 'Auftrag der Einsatzzentrale' }),
    h('div', { class: 'prose auftrag-text', html: formatText(block.text) }),
    block.beweis ? h('p', { class: 'auftrag-beweis' },
      h('strong', { text: '📸 Beweis: ' }), block.beweis,
      h('span', { class: 'auftrag-gruppe', text: ' → ab in die Gruppe „Die Fantastischen 4“' })) : null,
    stamp,
    button);
  update();
  return h('section', { class: 'block block-auftrag' }, card);
}
