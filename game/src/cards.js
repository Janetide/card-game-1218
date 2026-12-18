// Card definitions for Starfall Duel. Every card is one plain object: an id,
// a name, a mana cost, a kind, a value, a glyph and a colour. The glyph and
// the colour together tell the kinds apart at a glance, never text alone:
// red sword = damage, blue shield = guard, green cross = healing,
// violet bolt = damage plus a draw, orange flame = damage plus burn.
export const CARD_KINDS = {
  strike: { glyph: '\u2694', color: '#e5484d', label: 'Strike' },
  heavy: { glyph: '\u2726', color: '#f76b15', label: 'Heavy Blow' },
  guard: { glyph: '\u26e8', color: '#3e9bff', label: 'Guard' },
  mend: { glyph: '\u271a', color: '#46c98a', label: 'Mend' },
  spark: { glyph: '\u26a1', color: '#9b7bff', label: 'Spark Chain' },
  ember: { glyph: '\u2668', color: '#ff8a3d', label: 'Ember' },
};

export const CARDS = {
  strike: {
    id: 'strike', kind: 'strike', name: 'Star Strike', cost: 1, value: 4,
    text: 'Deal 4 damage. +2 if foe is Burning.',
  },
  heavy: {
    id: 'heavy', kind: 'heavy', name: 'Comet Fall', cost: 2, value: 8,
    text: 'Deal 8 damage.',
  },
  guard: {
    id: 'guard', kind: 'guard', name: 'Moon Guard', cost: 1, value: 6,
    text: 'Gain 6 shield.',
  },
  mend: {
    id: 'mend', kind: 'mend', name: 'Dawn Mend', cost: 2, value: 7,
    text: 'Restore 7 life.',
  },
  spark: {
    id: 'spark', kind: 'spark', name: 'Spark Chain', cost: 2, value: 3,
    text: 'Deal 3 damage. Draw 1 card.',
  },
  ember: {
    id: 'ember', kind: 'ember', name: 'Ember Curse', cost: 1, value: 2,
    text: 'Deal 2 damage. Apply Burn 2.',
  },
};

/** The full deck: four copies of each of the six cards, in a fixed order. */
export function buildDeckList() {
  const ids = ['strike', 'heavy', 'guard', 'mend', 'spark', 'ember'];
  const deck = [];
  for (const id of ids) {
    for (let n = 0; n < 4; n += 1) deck.push(id);
  }
  return deck;
}

/** A short, human-readable description of what playing `card` does. */
export function describeCard(card) {
  return card.text;
}
