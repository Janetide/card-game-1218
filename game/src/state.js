// The rules of Starfall Duel: turns, mana, damage, shield, burn, healing,
// and the win and loss conditions. This file owns the numbers; render.js
// only shows them and ai.js only picks from them.
import { CARDS } from './cards.js';
import { drawCards, makeSide } from './deck.js';
import { buildDeckList } from './cards.js';

export const MAX_LIFE = 30;
export const MANA_PER_TURN = 3;
export const CARDS_DRAWN_PER_TURN = 2;
export const OPENING_HAND = 5;

/** A fresh game state. `rng` drives every shuffle and draw. */
export function newGame(rng) {
  const state = {
    rng,
    turn: 1,
    phase: 'title',
    winner: null,
    player: makeSide(buildDeckList(), rng),
    foe: makeSide(buildDeckList(), rng),
    log: [],
    stats: { damageDealt: 0, cardsPlayed: 0, turnsPlayed: 0 },
  };
  drawCards(state.player, rng, OPENING_HAND);
  drawCards(state.foe, rng, OPENING_HAND);
  return state;
}

/** Deal `amount` damage to `target`, shield first; returns damage to life. */
export function dealDamage(state, target, amount, sourceName) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const toLife = amount - absorbed;
  target.life = Math.max(0, target.life - toLife);
  if (sourceName === 'player') state.stats.damageDealt += toLife;
  return { absorbed, toLife };
}

/** Heal `amount` life, never above the maximum. Returns life actually restored. */
export function healLife(target, amount) {
  const before = target.life;
  target.life = Math.min(target.maxLife, target.life + amount);
  return target.life - before;
}

/** Burn ticks at the start of the afflicted side's turn: damage, then fade. */
export function tickBurn(state, side, sideName) {
  if (side.burn <= 0) return 0;
  const dealt = dealDamage(state, side, side.burn, null).toLife;
  side.burn -= 1;
  return dealt;
}

/** Begin a side's turn: refill mana, tick burn, draw two cards. */
export function startTurn(state, side, sideName) {
  side.mana = MANA_PER_TURN;
  const burned = tickBurn(state, side, sideName);
  drawCards(side, state.rng, CARDS_DRAWN_PER_TURN);
  return burned;
}

/**
 * Play the card at `handIndex` from `side`'s hand. `foe` is the other side.
 * Returns an event object describing what happened, or null when the card
 * cannot be played (not enough mana, wrong phase, or the game is over).
 */
export function playCard(state, side, foe, handIndex, sideName) {
  if (state.phase !== 'play' || state.winner !== null) return null;
  const cardId = side.hand[handIndex];
  if (cardId === undefined) return null;
  const card = CARDS[cardId];
  if (side.mana < card.cost) return null;
  side.mana -= card.cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(cardId);
  state.stats.cardsPlayed += 1;

  const event = { card, side: sideName, damage: 0, healed: 0, shield: 0, drawn: 0 };
  if (card.kind === 'strike') {
    const bonus = foe.burn > 0 ? 2 : 0;
    event.damage = dealDamage(state, foe, card.value + bonus, sideName).toLife;
    event.bonus = bonus;
  } else if (card.kind === 'heavy') {
    event.damage = dealDamage(state, foe, card.value, sideName).toLife;
  } else if (card.kind === 'guard') {
    side.shield += card.value;
    event.shield = card.value;
  } else if (card.kind === 'mend') {
    event.healed = healLife(side, card.value);
  } else if (card.kind === 'spark') {
    event.damage = dealDamage(state, foe, card.value, sideName).toLife;
    event.drawn = drawCards(side, state.rng, 1);
  } else if (card.kind === 'ember') {
    event.damage = dealDamage(state, foe, card.value, sideName).toLife;
    foe.burn += 2;
    event.burn = 2;
  }
  checkEnd(state);
  return event;
}

/** Set the winner when either side's life reaches zero. */
export function checkEnd(state) {
  if (state.foe.life <= 0) {
    state.winner = 'player';
    state.phase = 'over';
  } else if (state.player.life <= 0) {
    state.winner = 'foe';
    state.phase = 'over';
  }
}

/** The game is over when a winner is set. */
export function isOver(state) {
  return state.winner !== null;
}
