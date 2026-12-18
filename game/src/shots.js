// The screenshot scenes behind ?shot=title|play|win|loss. Each one plays the
// real rules forward from a fresh game with a fixed seed, steered by the
// autopilot, so every frame is a state a real game can reach and the same
// seed always gives the same frame.
import { newGame, playCard, startTurn, isOver } from './state.js';
import { autopilotPick } from './ai.js';
import { makeRng } from './rng.js';
import { CARDS } from './cards.js';

/** One honest log line for a played card, as the live game writes it. */
function describePlay(event, who) {
  const card = event.card;
  if (card.kind === 'strike') return who + ' casts ' + card.name + ' for ' + event.damage + ' damage' + (event.bonus ? ' (+' + event.bonus + ' Burning!)' : '') + '.';
  if (card.kind === 'heavy') return who + ' drops ' + card.name + ' for ' + event.damage + ' damage!';
  if (card.kind === 'guard') return who + ' raises ' + card.name + ' (+' + event.shield + ' shield).';
  if (card.kind === 'mend') return who + ' casts ' + card.name + ' and restores ' + event.healed + ' life.';
  if (card.kind === 'spark') return who + ' chains ' + card.name + ' for ' + event.damage + ' damage and draws a card.';
  if (card.kind === 'ember') return who + ' curses with ' + card.name + ': ' + event.damage + ' damage and Burn 2.';
  return who + ' plays ' + card.name + '.';
}

/**
 * Play one full turn for `sideName` ('player' or 'foe') using `policy`:
 * 'strong' plays to win, 'weak' only guards and heals, 'idle' never plays.
 * Returns false when the game ended mid-turn.
 */
export function playTurnAuto(state, sideName, policy) {
  const side = state[sideName];
  const foe = state[sideName === 'player' ? 'foe' : 'player'];
  const who = sideName === 'player' ? 'Astra' : 'Nyx';
  const burned = startTurn(state, side, sideName);
  if (burned > 0) state.log.push('Burn scorches ' + who + ' for ' + burned + '.');
  if (isOver(state)) return false;
  for (let guard = 0; guard < 12; guard += 1) {
    const index = autopilotPick(state, side, foe, policy);
    if (index < 0) break;
    const event = playCard(state, side, foe, index, sideName);
    if (event !== null) state.log.push(describePlay(event, who));
    if (isOver(state)) return false;
  }
  return true;
}

/**
 * Stage the named scene on a fresh game and return the state plus which
 * screen to show over it. Any other name stages the title.
 */
export function stageShot(name, seed) {
  const rng = makeRng(seed);
  const state = newGame(rng);
  state.phase = 'play';
  if (name === 'title') {
    state.phase = 'title';
    return { state, screen: 'title' };
  }
  if (name === 'play') {
    // Four real turns, both sides playing to win, ending on the player's
    // turn with full hands, changed life totals and an announced intent.
    for (let turn = 0; turn < 2; turn += 1) {
      if (!playTurnAuto(state, 'player', 'strong')) break;
      if (!playTurnAuto(state, 'foe', 'strong')) break;
      state.turn += 1;
    }
    startTurn(state, state.player, 'player');
    return { state, screen: 'play' };
  }
  if (name === 'win') {
    // A strong player against a foe that only guards and heals: the win
    // lands in a handful of turns, through real card play.
    for (let turn = 0; turn < 30 && !isOver(state); turn += 1) {
      if (!playTurnAuto(state, 'player', 'strong')) break;
      if (!playTurnAuto(state, 'foe', 'weak')) break;
      state.turn += 1;
    }
    return { state, screen: isOver(state) ? 'over' : 'play' };
  }
  if (name === 'loss') {
    // A player that never plays against a foe that plays to win.
    for (let turn = 0; turn < 30 && !isOver(state); turn += 1) {
      if (!playTurnAuto(state, 'player', 'idle')) break;
      if (!playTurnAuto(state, 'foe', 'strong')) break;
      state.turn += 1;
    }
    return { state, screen: isOver(state) ? 'over' : 'play' };
  }
  state.phase = 'title';
  return { state, screen: 'title' };
}
