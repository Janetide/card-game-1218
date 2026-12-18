// Boot and input for Starfall Duel: builds the table, wires clicks and keys,
// runs the player's turn and Nyx's turn, and stages screenshot scenes when
// the page opens with ?shot=title|play|win|loss.
import { CARDS } from './cards.js';
import { newGame, playCard, startTurn, isOver, MANA_PER_TURN } from './state.js';
import { chooseCard, announceIntent } from './ai.js';
import { makeRng } from './rng.js';
import { cardNode, sideNode, manaNode, floater, logNode } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || '7');

let state = null;
let foeActing = false;
let intentText = '';

const table = document.getElementById('table');

function log(line) {
  state.log.push(line);
  if (state.log.length > 12) state.log.shift();
}

function cardName(id) {
  return CARDS[id].name;
}

function render() {
  table.innerHTML = '';
  if (state.phase === 'title') {
    renderTitle();
    return;
  }
  renderTopBar();
  renderFoeArea();
  renderMiddle();
  renderPlayerArea();
  if (state.phase === 'over') renderOver();
}

function renderTopBar() {
  const bar = document.createElement('div');
  bar.className = 'topbar';
  const title = document.createElement('div');
  title.className = 'game-title';
  title.textContent = 'STARFALL DUEL';
  const turn = document.createElement('div');
  turn.className = 'turn-pill';
  turn.textContent = 'Turn ' + state.turn + '  ·  Score ' + state.stats.damageDealt;
  const help = document.createElement('button');
  help.className = 'btn small';
  help.textContent = 'How to play';
  help.addEventListener('click', () => {
    document.getElementById('help').classList.toggle('hidden');
  });
  const again = document.createElement('button');
  again.className = 'btn small';
  again.textContent = 'New game';
  again.addEventListener('click', () => startGame());
  bar.append(title, turn, help, again);
  table.append(bar);
}

function renderFoeArea() {
  const area = document.createElement('div');
  area.className = 'foe-area';
  area.append(sideNode('Nyx, Ember Fox', 'Rival of the Star Court', state.foe, true));
  const hand = document.createElement('div');
  hand.className = 'foe-hand';
  for (const cardId of state.foe.hand) hand.append(cardNode(cardId, { faceDown: true }));
  area.append(hand);
  const intent = document.createElement('div');
  intent.className = 'intent';
  intent.textContent = intentText || 'Nyx is watching you…';
  area.append(intent);
  table.append(area);
}

function renderMiddle() {
  const mid = document.createElement('div');
  mid.className = 'middle';
  mid.append(logNode(state.log));
  const end = document.createElement('button');
  end.className = 'btn end-turn';
  end.textContent = foeActing ? 'Nyx is playing…' : 'End turn  (Space)';
  end.disabled = foeActing || state.phase !== 'play';
  end.addEventListener('click', () => endTurn());
  mid.append(end);
  table.append(mid);
}

function renderPlayerArea() {
  const area = document.createElement('div');
  area.className = 'player-area';
  const info = document.createElement('div');
  info.className = 'player-info';
  info.append(sideNode('Astra, Star Mage', 'You — the challenger', state.player, false));
  info.append(manaNode(state.player.mana, MANA_PER_TURN));
  area.append(info);
  const hand = document.createElement('div');
  hand.className = 'player-hand';
  state.player.hand.forEach((cardId, index) => {
    const card = CARDS[cardId];
    const playable = !foeActing && state.phase === 'play' && state.player.mana >= card.cost;
    const node = cardNode(cardId, { playable });
    node.addEventListener('click', () => playPlayerCard(index));
    node.title = card.text + '  [key ' + (index + 1) + ']';
    hand.append(node);
  });
  area.append(hand);
  const hint = document.createElement('div');
  hint.className = 'hint';
  hint.textContent = 'Click a card to play it (keys 1–7) · Space ends your turn · R starts a new game';
  area.append(hint);
  table.append(area);
}

function renderTitle() {
  const overlay = document.createElement('div');
  overlay.className = 'overlay title-screen';
  overlay.innerHTML =
    '<div class="title-glyph">\u2726</div>' +
    '<h1>STARFALL DUEL</h1>' +
    '<p class="tagline">A duel of starlight and embers. Outwit Nyx, the Ember Fox, ' +
    'card by card — thirty life, three mana a turn, and a rival who tells you ' +
    'what it plans to do next.</p>' +
    '<button class="btn big" id="start-btn">Begin the duel</button>' +
    '<p class="title-rules">Strike, guard, mend, chain sparks, curse with embers. ' +
    'Burning foes take +2 from Star Strike. First to 0 life loses.</p>';
  table.append(overlay);
  overlay.querySelector('#start-btn').addEventListener('click', () => startGame());
}

function renderOver() {
  const won = state.winner === 'player';
  const overlay = document.createElement('div');
  overlay.className = 'overlay over-screen ' + (won ? 'win' : 'loss');
  const stars = won ? '\u2726 \u2726 \u2726' : '';
  overlay.innerHTML =
    '<div class="over-glyph">' + (won ? '\u{1F3C6}' : '\u{1F98A}') + '</div>' +
    '<h1>' + (won ? 'VICTORY!' : 'DEFEAT') + '</h1>' +
    '<p class="over-stars">' + stars + '</p>' +
    '<p class="tagline">' +
    (won
      ? 'The Ember Fox bows. Your starlight outshone the embers — Nyx falls, and the Star Court is yours.'
      : 'The embers win this time. Nyx keeps the Star Court — shuffle up and challenge it again.') +
    '</p>' +
    '<p class="over-stats">Turns ' + state.turn + ' · Damage dealt ' + state.stats.damageDealt +
    ' · Cards played ' + state.stats.cardsPlayed + '</p>' +
    '<button class="btn big" id="again-btn">Play again  (R)</button>';
  table.append(overlay);
  overlay.querySelector('#again-btn').addEventListener('click', () => startGame());
}

function startGame() {
  const rng = makeRng((Date.now() % 2147483646) + 1);
  state = newGame(rng);
  state.phase = 'play';
  intentText = '';
  startTurn(state, state.player, 'player');
  log('The duel begins. Astra draws first — 3 mana, 2 cards a turn.');
  render();
}

function playPlayerCard(index) {
  if (foeActing || state.phase !== 'play') return;
  const cardId = state.player.hand[index];
  if (cardId === undefined) return;
  const event = playCard(state, state.player, state.foe, index, 'player');
  if (event === null) {
    log('Not enough mana for ' + cardName(cardId) + '.');
    render();
    return;
  }
  describeEvent(event, 'Astra');
  render();
  const foeSide = document.querySelector('.foe-side');
  if (foeSide && event.damage > 0) floater('-' + event.damage, 'damage', foeSide);
  if (isOver(state)) return;
}

function describeEvent(event, who) {
  const card = event.card;
  if (card.kind === 'strike') {
    log(who + ' casts ' + card.name + ' for ' + event.damage + ' damage' + (event.bonus ? ' (+' + event.bonus + ' Burning!)' : '') + '.');
  } else if (card.kind === 'heavy') {
    log(who + ' drops ' + card.name + ' for ' + event.damage + ' damage!');
  } else if (card.kind === 'guard') {
    log(who + ' raises ' + card.name + ' (+' + event.shield + ' shield).');
  } else if (card.kind === 'mend') {
    log(who + ' casts ' + card.name + ' and restores ' + event.healed + ' life.');
  } else if (card.kind === 'spark') {
    log(who + ' chains ' + card.name + ' for ' + event.damage + ' damage and draws a card.');
  } else if (card.kind === 'ember') {
    log(who + ' curses with ' + card.name + ': ' + event.damage + ' damage and Burn 2.');
  }
}

function endTurn() {
  if (foeActing || state.phase !== 'play') return;
  foeActing = true;
  intentText = announceIntent(state, state.foe, state.player);
  log('Nyx takes its turn. ' + intentText);
  render();
  window.setTimeout(() => {
    const burned = startTurn(state, state.foe, 'foe');
    if (burned > 0) log('Burn scorches Nyx for ' + burned + '.');
    render();
    const step = () => {
      if (isOver(state)) {
        foeActing = false;
        render();
        return;
      }
      const index = chooseCard(state, state.foe, state.player);
      if (index < 0) {
        state.turn += 1;
        state.stats.turnsPlayed += 1;
        const burnedByPlayer = startTurn(state, state.player, 'player');
        if (burnedByPlayer > 0) log('Burn scorches Astra for ' + burnedByPlayer + '.');
        intentText = '';
        foeActing = false;
        render();
        return;
      }
      const event = playCard(state, state.foe, state.player, index, 'foe');
      if (event !== null) {
        describeEvent(event, 'Nyx');
        render();
        const playerSide = document.querySelector('.player-side');
        if (playerSide && event.damage > 0) floater('-' + event.damage, 'damage', playerSide);
      }
      window.setTimeout(step, 650);
    };
    window.setTimeout(step, 650);
  }, 700);
}

document.addEventListener('keydown', (event) => {
  if (!state) return;
  if (state.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    startGame();
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    startGame();
    return;
  }
  if (state.phase !== 'play') return;
  if (event.key === ' ') {
    event.preventDefault();
    endTurn();
    return;
  }
  const n = Number(event.key);
  if (n >= 1 && n <= 7) playPlayerCard(n - 1);
});

if (SHOT) {
  document.body.classList.add('shot');
  const staged = stageShot(SHOT, SEED);
  state = staged.state;
  if (SHOT === 'play') intentText = announceIntent(state, state.foe, state.player);
  render();
} else {
  state = newGame(makeRng((Date.now() % 2147483646) + 1));
  state.phase = 'title';
  render();
}
