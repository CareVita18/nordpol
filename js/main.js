import { MEETING_DAYS, isUnlocked, todayDoor, unlockAt, unlockLabel, weekday } from './schedule.js';
import { unlockBundle, decryptJson, normalizePass } from './crypto.js';
import { store as realStore, overlayStore } from './storage.js';
import { KEYS } from './keys.js';
import { missingUnlocked, canSwap } from './reload.js';
import { loadBrand } from './brand.js';
import { renderDoor } from './door.js';
import { h } from './dom.js';

const $ = id => document.getElementById(id);
const DAYS = Array.from({ length: 24 }, (_, i) => i + 1);
// Breite der Schwärzungsbalken – fest, damit sich nichts beim Neuladen verschiebt.
const BAR = [72, 58, 80, 64, 49, 76, 61, 83, 55, 70, 66, 52, 78, 60, 74, 57, 68, 81, 50, 73, 63, 77, 59, 85];

// Vorschau: ?now=2026-12-05T08:00 stellt die Uhr um (mit den echten, verschlüsselten Inhalten).
const params = new URLSearchParams(location.search);
const fixed = params.get('now') ? new Date(params.get('now')) : null;
const preview = fixed && !Number.isNaN(fixed.getTime());
const now = () => (preview ? new Date(fixed) : new Date());
// In der Vorschau wird nichts dauerhaft gespeichert (kein „erledigt“, kein Bingo-Stand).
const store = preview ? overlayStore(realStore) : realStore;

let source = null; // { has(day), get(day) }
let current = null; // { bundle, key } – für das Nachladen neuer Türchen
let lastReload = 0;
const titles = new Map(); // Tag -> Titel der entschlüsselten Tür
let cleanups = [];

// ---------- Bildschirme ----------
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
}

function showMessage(text) {
  $('message-text').textContent = text;
  show('screen-message');
}

function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- Daten ----------
async function loadBundle() {
  try {
    const res = await fetch('data/doors.json', { cache: 'no-cache' });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

function useBundle(bundle, key) {
  current = { bundle, key };
  source = bundleSource(bundle, key);
  titles.clear();
  showBrand(bundle, key);
}

// Logo erst nach dem Zauberwort: es liegt verschlüsselt im Bündel.
async function showBrand(bundle, key) {
  const brand = await loadBrand(bundle, key);
  const img = $('brand-logo');
  if (!brand) return;
  img.src = brand.logo;
  img.hidden = false;
}

// Lädt data/doors.json neu, wenn ein freigeschaltetes Türchen fehlt (höchstens alle 2 Minuten, außer force).
async function reloadIfMissing(force = false) {
  if (!current || !missingUnlocked(current.bundle, now())) return;
  if (!force && Date.now() - lastReload < 120000) return;
  lastReload = Date.now();
  const fresh = await loadBundle();
  if (canSwap(current.bundle, fresh)) useBundle(fresh, current.key);
}

function bundleSource(bundle, key) {
  const cache = new Map();
  return {
    has: d => Boolean(bundle.doors[d]),
    get(d) {
      if (!bundle.doors[d]) return Promise.resolve(null);
      if (!cache.has(d)) cache.set(d, decryptJson(key, bundle.doors[d]));
      return cache.get(d);
    },
  };
}

// ---------- Zauberwort ----------
function showPass(bundle) {
  show('screen-pass');
  const form = $('pass-form');
  const input = $('pass-input');
  const button = $('pass-button');
  const error = $('pass-error');
  form.onsubmit = async e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    button.disabled = true;
    button.textContent = 'Prüfe …';
    error.textContent = '';
    const key = await unlockBundle(input.value, bundle);
    button.disabled = false;
    button.textContent = 'Einloggen';
    if (!key) {
      error.textContent = 'Zugang verweigert. Nochmal?';
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      return;
    }
    store.set(KEYS.pass, normalizePass(input.value));
    input.blur();
    useBundle(bundle, key);
    showCalendar();
  };
}

// ---------- Tourenplan ----------
async function loadTitles() {
  const n = now();
  await Promise.all(DAYS.filter(d => isUnlocked(d, n) && source.has(d) && !titles.has(d)).map(async d => {
    const door = await source.get(d);
    if (door && door.title) titles.set(d, door.title);
  }));
}

function renderNotice() {
  const n = now();
  const box = $('notice');
  box.replaceChildren();
  if (todayDoor(n) !== null) return;
  const before = n.getTime() < unlockAt(1).getTime();
  box.append(h('p', {
    class: 'notice',
    text: before
      ? 'Am 1. Dezember geht’s los – dann gibt’s jeden Morgen einen neuen Einsatz.'
      : 'Frohe Weihnachten! Die Tour ist geschafft, alle Einsätze bleiben offen.',
  }));
}

function renderPlan() {
  const n = now();
  const today = todayDoor(n);
  let open = 0;
  $('plan').replaceChildren(...DAYS.map(day => {
    const unlocked = isUnlocked(day, n);
    if (unlocked) open++;
    const has = unlocked && source.has(day);
    const seen = has && store.get(KEYS.seen(day), false);
    const state = !unlocked ? 'locked' : !has ? 'pending' : seen ? 'seen' : 'open';
    const meeting = MEETING_DAYS.includes(day) ? h('small', { text: 'Leitungsrunde' }) : null;

    let title;
    if (state === 'locked') title = h('span', { class: 'plan-title' }, h('span', { class: 'redacted', style: `width:${BAR[day - 1]}%` }), meeting);
    else if (state === 'pending') title = h('span', { class: 'plan-title', text: 'Einsatz in Vorbereitung' });
    else title = h('span', { class: 'plan-title' }, titles.get(day) || `Einsatz ${day}`, meeting);

    const status = state === 'locked' ? '🔒'
      : day === today && state === 'open' ? '▶ HEUTE'
        : state === 'seen' ? '✔ erledigt' : state === 'open' ? 'offen' : '…';

    const row = h('button', {
      class: ['plan-row', state, day === today && unlocked ? 'today' : ''].filter(Boolean).join(' '),
      type: 'button',
      'aria-label': `Einsatz ${day}, ${state === 'locked' ? 'noch gesperrt' : 'offen'}`,
      onclick: () => tapDoor(day, row),
    },
    h('span', { class: 'plan-num', text: String(day).padStart(2, '0') }),
    title,
    h('span', { class: 'plan-status', text: status }));
    return h('li', {}, row);
  }));
  $('progress-count').textContent = `${open}/24`;
  $('progress-bar').style.width = `${Math.max(4, (open / 24) * 100)}%`;
}

async function showCalendar() {
  await loadTitles();
  show('screen-calendar');
  renderNotice();
  renderPlan();
}

async function refresh() {
  if ($('screen-calendar').hidden) return;
  await reloadIfMissing();
  await loadTitles();
  renderNotice();
  renderPlan();
}

// ---------- Einsatz öffnen ----------
function tapDoor(day, row) {
  if (!isUnlocked(day, now())) {
    row.classList.remove('wiggle');
    void row.offsetWidth;
    row.classList.add('wiggle');
    toast(`Geduld! Einsatz ab ${unlockLabel(day)}`);
    return;
  }
  openDoor(day);
}

async function openDoor(day) {
  $('sheet-number').textContent = `Einsatz Nr. ${day}`;
  $('sheet-date').textContent = `${weekday(day)}, ${day}.12.${MEETING_DAYS.includes(day) ? ' · Leitungsrunde' : ''}`;
  const body = $('sheet-body');
  body.replaceChildren(h('div', { class: 'placeholder' }, h('div', { class: 'loader', style: 'margin:0 auto;border-color:rgba(0,0,0,.1);border-top-color:#00a19a' })));
  $('sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('.sheet-panel').scrollTop = 0;

  if (!source.has(day)) await reloadIfMissing(true);
  const door = source.has(day) ? await source.get(day) : null;
  cleanups = [];
  const ctx = { day, store, keys: KEYS, onClose: fn => cleanups.push(fn) };
  if (!door) {
    body.replaceChildren(h('div', { class: 'placeholder', html: 'Dieser Einsatz wird noch vorbereitet. 🛠️<br>Schau später nochmal rein.' }));
    return;
  }
  body.replaceChildren(renderDoor(door, ctx));
  store.set(KEYS.seen(day), true);
}

function closeDoor() {
  for (const fn of cleanups) {
    try { fn(); } catch { /* egal */ }
  }
  cleanups = [];
  $('sheet').hidden = true;
  document.body.style.overflow = '';
  refresh();
}

// ---------- Kleinkram ----------
function setupInstallHint() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!ios || standalone || store.get(KEYS.hint, false)) return;
  $('install-hint').hidden = false;
  $('install-close').onclick = () => {
    $('install-hint').hidden = true;
    store.set(KEYS.hint, true);
  };
}

function wireSheet() {
  for (const el of document.querySelectorAll('[data-close]')) el.addEventListener('click', closeDoor);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('sheet').hidden) closeDoor();
  });
}

// ---------- Start ----------
async function boot() {
  wireSheet();
  setupInstallHint();
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  if (preview) {
    $('preview-banner').textContent = `VORSCHAU · ${fixed.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}`;
    $('preview-banner').hidden = false;
  }

  const bundle = await loadBundle();
  if (!bundle) {
    showMessage('Der Tourenplan wird gerade noch eingerichtet. Schau gleich nochmal vorbei!');
    return;
  }
  const saved = store.get(KEYS.pass, null);
  if (saved) {
    const key = await unlockBundle(saved, bundle);
    if (key) {
      useBundle(bundle, key);
      showCalendar();
      return;
    }
    store.remove(KEYS.pass);
  }
  showPass(bundle);
}

boot();
