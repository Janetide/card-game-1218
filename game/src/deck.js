// Deck handling for Starfall Duel: a shuffled draw pile, a hand and a
// discard pile per side. When the draw pile runs out, the discard pile is
// shuffled back in; when both are empty, the side simply draws nothing.
import { shuffle } from './rng.js';

export function makeSide(deckIds, rng) {
  return {
    life: 30,
    maxLife: 30,
    shield: 0,
    burn: 0,
    mana: 0,
    maxMana: 3,
    drawPile: shuffle(deckIds, rng),
    hand: [],
    discard: [],
  };
}

/** Draw up to `count` cards into `side.hand` (hand cap 7). Returns how many. */
export function drawCards(side, rng, count) {
  let drawn = 0;
  for (let n = 0; n < count; n += 1) {
    if (side.hand.length >= 7) break;
    if (side.drawPile.length === 0) {
      if (side.discard.length === 0) break;
      side.drawPile = shuffle(side.discard, rng);
      side.discard = [];
    }
    side.hand.push(side.drawPile.pop());
    drawn += 1;
  }
  return drawn;
}

/** Move a played card from the hand to the discard pile. */
export function discardCard(side, handIndex) {
  const [card] = side.hand.splice(handIndex, 1);
  if (card !== undefined) side.discard.push(card);
  return card;
}
