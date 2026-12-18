// Rendering for Starfall Duel: plain DOM, no canvas. The table is built once
// and re-rendered from state after every action, so the screen always shows
// the real game: both hands, both life totals, mana, shield, burn, the
// foe's announced intent, and a short log of what just happened.
import { CARDS, CARD_KINDS } from './cards.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

/** One card face: big glyph, cost gem, name, value and one rule line. */
export function cardNode(cardId, opts) {
  const card = CARDS[cardId];
  const kind = CARD_KINDS[card.kind];
  const node = el('div', 'card kind-' + card.kind);
  node.style.setProperty('--card-color', kind.color);
  const cost = el('div', 'card-cost', String(card.cost));
  cost.title = 'Mana cost';
  const glyph = el('div', 'card-glyph', kind.glyph);
  const name = el('div', 'card-name', card.name);
  const value = el('div', 'card-value', valueText(card));
  const text = el('div', 'card-text', card.text);
  node.append(cost, glyph, name, value, text);
  if (opts && opts.playable === false) node.classList.add('unplayable');
  if (opts && opts.faceDown) {
    node.classList.add('face-down');
    node.textContent = '';
    node.append(el('div', 'card-back', '\u2726'));
  }
  return node;
}

function valueText(card) {
  if (card.kind === 'guard') return '+' + card.value + ' shield';
  if (card.kind === 'mend') return '+' + card.value + ' life';
  return card.value + ' damage';
}

/** A life bar with a big number, plus shield and burn badges when present. */
export function sideNode(name, title, side, isFoe) {
  const wrap = el('div', 'side' + (isFoe ? ' foe-side' : ' player-side'));
  const head = el('div', 'side-head');
  const avatar = el('div', 'avatar', isFoe ? '\u{1F98A}' : '\u2726');
  const names = el('div', 'side-names');
  names.append(el('div', 'side-name', name), el('div', 'side-title', title));
  head.append(avatar, names);
  const lifeRow = el('div', 'life-row');
  const lifeNum = el('div', 'life-num', side.life + ' / ' + side.maxLife);
  const bar = el('div', 'life-bar');
  const fill = el('div', 'life-fill');
  fill.style.width = Math.max(0, (side.life / side.maxLife) * 100) + '%';
  bar.append(fill);
  lifeRow.append(el('div', 'life-label', 'LIFE'), bar, lifeNum);
  wrap.append(head, lifeRow);
  const badges = el('div', 'badges');
  if (side.shield > 0) badges.append(el('div', 'badge shield-badge', '\u26e8 ' + side.shield + ' shield'));
  if (side.burn > 0) badges.append(el('div', 'badge burn-badge', '\u2668 Burn ' + side.burn));
  if (badges.children.length > 0) wrap.append(badges);
  return wrap;
}

/** A row of mana gems, filled up to the current mana. */
export function manaNode(mana, maxMana) {
  const wrap = el('div', 'mana-row');
  wrap.append(el('div', 'mana-label', 'MANA'));
  for (let i = 0; i < maxMana; i += 1) {
    wrap.append(el('div', 'mana-gem' + (i < mana ? ' filled' : ''), '\u25c6'));
  }
  return wrap;
}

/** A floating combat number that rises and fades over the table. */
export function floater(text, kind, anchor) {
  const node = el('div', 'floater floater-' + kind, text);
  const rect = anchor.getBoundingClientRect();
  const table = anchor.closest('.table');
  const tableRect = table ? table.getBoundingClientRect() : { left: 0, top: 0 };
  node.style.left = rect.left - tableRect.left + rect.width / 2 + 'px';
  node.style.top = rect.top - tableRect.top + 'px';
  if (table) table.append(node);
  window.setTimeout(() => node.remove(), 1400);
  return node;
}

/** The last few log lines, newest first. */
export function logNode(lines) {
  const wrap = el('div', 'log');
  for (const line of lines.slice(-3)) wrap.append(el('div', 'log-line', line));
  return wrap;
}
