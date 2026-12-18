// Nyx's brain: a readable opponent. It follows three rules a player can
// learn and counter, and it announces its next move before it makes it:
//  - hurt and low on life, it heals or guards instead of attacking;
//  - the player nearly beaten, it finishes with its biggest hit;
//  - otherwise it spends its mana on its strongest attacks first.
import { CARDS } from './cards.js';

/** Pick the next card index for `side` to play, or -1 when it passes. */
export function chooseCard(state, side, foe) {
  let best = -1;
  let bestScore = -1;
  for (let i = 0; i < side.hand.length; i += 1) {
    const card = CARDS[side.hand[i]];
    if (card.cost > side.mana) continue;
    const score = scoreCard(state, side, foe, card);
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}

function scoreCard(state, side, foe, card) {
  if (card.kind === 'mend') {
    // Healing matters most when hurt; it is wasted at full life.
    return side.life <= 12 ? 100 - side.life : 5;
  }
  if (card.kind === 'guard') {
    return side.life <= 18 ? 55 : 12;
  }
  if (card.kind === 'strike') {
    const bonus = foe.burn > 0 ? 2 : 0;
    return 40 + card.value + bonus;
  }
  if (card.kind === 'heavy') {
    // The finisher: worth far more when it can end the game.
    return foe.life <= card.value ? 200 : 60 + card.value;
  }
  if (card.kind === 'spark') {
    return 50 + card.value;
  }
  if (card.kind === 'ember') {
    return foe.burn > 0 ? 25 : 45;
  }
  return 0;
}

/**
 * The move Nyx announces before its turn: the name of the card it will
 * open with, or a plain statement when it will simply pass. The player
 * sees this banner and can guard, heal or race against it. The choice is
 * made as if Nyx's mana were already refilled for its coming turn.
 */
export function announceIntent(state, side, foe) {
  const rested = Object.assign({}, side, { mana: 3 });
  const index = chooseCard(state, rested, foe);
  if (index < 0) return 'Nyx holds back, saving mana.';
  const card = CARDS[side.hand[index]];
  if (card.kind === 'mend') return 'Nyx is about to mend its wounds!';
  if (card.kind === 'guard') return 'Nyx is about to raise a guard!';
  return `Nyx is about to cast ${card.name}!`;
}

/**
 * A play policy for the screenshot autopilot: pick the best-scoring card
 * while mana allows. `style` picks the personality: 'strong' plays to win,
 * 'weak' only guards and heals, 'idle' never plays at all.
 */
export function autopilotPick(state, side, foe, style) {
  if (style === 'idle') return -1;
  if (style === 'weak') {
    let best = -1;
    let bestScore = -1;
    for (let i = 0; i < side.hand.length; i += 1) {
      const card = CARDS[side.hand[i]];
      if (card.cost > side.mana) continue;
      if (card.kind !== 'guard' && card.kind !== 'mend') continue;
      const score = card.kind === 'mend' && side.life <= 12 ? 90 : 10;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return best;
  }
  return chooseCard(state, side, foe);
}
