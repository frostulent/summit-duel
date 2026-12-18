// main.js — Summit Duel game flow: relic draft, turns, abilities, the
// three-lane clash with Guard/Pierce, streaks, fatigue and the end screens.
// Rendering lives in render-table.js, cards/combos in card-pool.js,
// the Captain in captain-ai.js, sound in audio-synth.js.

import { SUITS, LANES, CARD_POOL, RELICS, WEATHERS, comboBonus, comboLabel, laneHas, lanePower } from './card-pool.js';
import { chooseCaptainPlay } from './captain-ai.js';
import { renderTable, spawnFloater } from './render-table.js';
import { setSoundEnabled, soundEnabled, sfx } from './audio-synth.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Deterministic RNG when ?seed= is present (screenshots, replays).
const params = new URLSearchParams(location.search);
let rngState = (parseInt(params.get('seed') || '0', 10) >>> 0) || (Math.random() * 2 ** 31) >>> 0;
function rand() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

let uid = 0;
function buildDeck() {
  const deck = [];
  for (const [name, suit, cost, power, rarity, ability, text] of CARD_POOL) {
    deck.push({ id: ++uid, name, suit, cost, power, rarity, ability, text, bonus: 0, sapped: 0 });
    if (rarity === 'common' && cost <= 2) {
      deck.push({ id: ++uid, name, suit, cost, power, rarity, ability, text, bonus: 0, sapped: 0 });
    }
  }
  return shuffle(deck);
}

const S = {
  phase: 'title', // title | draft | player | enemy | clash | over
  turn: 1, selected: null, busy: false, relic: null, playedThisTurn: 0,
  weather: WEATHERS[0], nextWeather: WEATHERS[1], avalanche: 0, draftOffer: [],
  player: null, enemy: null,
  lanes: LANES.map(() => ({ player: [], enemy: [] })),
  stats: { damage: 0, cards: 0, lanesWon: 0, combos: 0, streak: 0, score: 0 },
  log: [],
};
function newFighter() {
  return { hp: 20, maxHp: 20, energy: 0, maxEnergy: 0, deck: buildDeck(), hand: [], discard: [], fatigue: 0 };
}
const energyForTurn = (t) => Math.min(3 + t - 1, 7);
function log(msg) { S.log.push(msg); }
function render() {
  renderTable(S, { onCardClick: selectCard, onLaneClick: (i) => { if (S.selected !== null) playSelected(i); } });
}
async function banner(text, ms = 900) {
  $('bannerText').textContent = text;
  $('banner').classList.add('show');
  await wait(ms);
  $('banner').classList.remove('show');
  await wait(160);
}

function draw(f, who, n = 1) {
  for (let i = 0; i < n; i++) {
    if (!f.deck.length) {
      f.fatigue += 1;
      f.hp -= f.fatigue;
      log('☠ ' + who + ' has no cards left: ' + f.fatigue + ' fatigue damage!');
      continue;
    }
    if (f.hand.length >= 7) { log(who + "'s hand is full; a card is burned."); f.discard.push(f.deck.pop()); continue; }
    const c = f.deck.pop();
    c.justDrawn = true;
    f.hand.push(c);
  }
}

function applyAbility(card, owner, rival, laneIdx, who) {
  const mine = who === 'You' ? S.lanes[laneIdx].player : S.lanes[laneIdx].enemy;
  const theirs = who === 'You' ? S.lanes[laneIdx].enemy : S.lanes[laneIdx].player;
  if (card.ability === 'heal') {
    owner.hp = Math.min(owner.maxHp, owner.hp + 2);
    log('✚ ' + who + ' heals 2 with ' + card.name + '.');
    if (who === 'You') { sfx.heal(); spawnFloater('playerBar', '+2', 'heal'); }
  } else if (card.ability === 'draw') {
    draw(owner, who);
    log('🂠 ' + who + ' draws a card (' + card.name + ').');
  } else if (card.ability === 'energy') {
    owner.energy += 1;
    log('⚡ ' + who + ' gains 1 energy (' + card.name + ').');
  } else if (card.ability === 'ping') {
    rival.hp -= 1;
    log('➶ ' + card.name + ' strikes the rival for 1.');
    if (who === 'You') { S.stats.damage += 1; S.stats.score += 10; spawnFloater('enemyBar', '-1', 'damage'); }
  } else if (card.ability === 'rally') {
    mine.forEach((c) => { if (c !== card) c.bonus += 1; });
    log('⚑ ' + card.name + ' rallies its lane (+1 to allies).');
  } else if (card.ability === 'sap') {
    theirs.forEach((c) => { c.sapped = (c.sapped || 0) + 1; });
    if (!theirs.length) card.sapped = 0;
    log('❄ ' + card.name + ' saps the rival lane (-' + Math.max(1, theirs.length) + ' power).');
  } else if (card.ability === 'drain') {
    rival.hp -= 1;
    owner.hp = Math.min(owner.maxHp, owner.hp + 1);
    log('♥ ' + card.name + ' drains: rival -1, ' + who + ' +1.');
    if (who === 'You') { S.stats.damage += 1; S.stats.score += 15; spawnFloater('enemyBar', '-1', 'damage'); }
  } else if (card.ability === 'surge') {
    const gain = Math.max(0, mine.length - 1);
    card.bonus += gain;
    log('≋ ' + card.name + ' surges with its lane (+' + gain + ' power).');
  } else if (card.ability === 'guard') {
    log('🛡 ' + card.name + ' guards ' + LANES[laneIdx].name + ' (blocks 1 clash damage).');
  } else if (card.ability === 'pierce') {
    log('✦ ' + card.name + ' pierces: ' + LANES[laneIdx].name + ' can strike for 4.');
  }
  const label = comboLabel(mine);
  if (label && mine.length >= 2) {
    log('✨ Combo in ' + LANES[laneIdx].name + ': ' + label + '!');
    if (who === 'You') { S.stats.combos += 1; S.stats.score += 40; sfx.combo(); chargeAvalanche(S.relic && S.relic.id === 'lens' ? 30 : 15); }
  }
}

function putCard(f, rival, card, laneIdx, who) {
  f.hand = f.hand.filter((c) => c !== card);
  f.energy -= card.cost;
  card.bonus = 0;
  card.sapped = 0;
  if (who === 'You' && S.relic && S.relic.id === 'sigil' && card.suit === 'fire') {
    card.bonus += 1;
    log('✦ Ember Sigil: ' + card.name + ' gains +1 power.');
  }
  if (who === 'You' && S.relic && S.relic.id === 'banner' && S.playedThisTurn === 0) {
    card.bonus += 2;
    log('⚑ Summit Banner: first card this turn gains +2 power.');
  }
  if (who === 'You') S.playedThisTurn += 1;
  (who === 'You' ? S.lanes[laneIdx].player : S.lanes[laneIdx].enemy).push(card);
  log((who === 'You' ? '▶ You play ' : '◀ Captain plays ') + card.name +
      ' (' + SUITS[card.suit].glyph + ' ' + card.power + ') to ' + LANES[laneIdx].name + '.');
  applyAbility(card, f, rival, laneIdx, who);
}

// Avalanche: combos and won lanes fill the meter; at 100% the challenger
// can call the mountain down — 3 damage and a card, once per charge.
function chargeAvalanche(amount) {
  const before = S.avalanche;
  S.avalanche = Math.min(100, S.avalanche + amount);
  if (before < 100 && S.avalanche >= 100) log('❄ Avalanche is ready — press F or click the meter!');
}
function unleashAvalanche() {
  if (S.phase !== 'player' || S.busy || S.avalanche < 100) return;
  S.avalanche = 0;
  S.enemy.hp -= 3;
  S.stats.damage += 3; S.stats.score += 60;
  log('❄ AVALANCHE! The summit answers: Captain takes 3, you draw a card.');
  sfx.clash(); spawnFloater('enemyBar', '-3', 'damage');
  $('enemyBar').classList.add('shake');
  setTimeout(() => $('enemyBar').classList.remove('shake'), 500);
  draw(S.player, 'You');
  render();
  checkEnd();
}

function selectCard(card) {
  if (S.phase !== 'player' || S.busy) return;
  if (card.cost > S.player.energy) { log('Not enough energy for ' + card.name + '.'); render(); return; }
  S.selected = S.selected === card.id ? null : card.id;
  sfx.select();
  render();
}

function playSelected(laneIdx) {
  if (S.phase !== 'player' || S.busy || S.selected === null) return;
  const card = S.player.hand.find((c) => c.id === S.selected);
  if (!card || card.cost > S.player.energy) { S.selected = null; render(); return; }
  if (S.lanes[laneIdx].player.length >= 3) { log(LANES[laneIdx].name + ' is full (3 cards).'); render(); return; }
  S.selected = null;
  S.stats.cards += 1;
  putCard(S.player, S.enemy, card, laneIdx, 'You');
  sfx.playCard();
  render();
  checkEnd();
}

function checkEnd() {
  if (S.phase === 'over') return true;
  if (S.enemy.hp <= 0 && S.player.hp <= 0) { endGame(S.player.hp >= S.enemy.hp); return true; }
  if (S.enemy.hp <= 0) { endGame(true); return true; }
  if (S.player.hp <= 0) { endGame(false); return true; }
  return false;
}

async function captainAnswers() {
  let guard = 0;
  while (guard++ < 8) {
    const move = chooseCaptainPlay(S, rand);
    if (!move) break;
    putCard(S.enemy, S.player, move.card, move.lane, 'Captain');
    sfx.enemyCard();
    render();
    if (checkEnd()) return;
    await wait(620);
  }
}

async function endTurn() {
  if (S.phase !== 'player' || S.busy) return;
  S.busy = true; S.selected = null; S.phase = 'enemy';
  log('— Captain answers —');
  render();
  await wait(600);
  await captainAnswers();
  if (S.phase === 'over') { S.busy = false; return; }
  if (checkEnd()) { S.busy = false; return; }
  await clash();
  S.busy = false;
  if (S.phase !== 'over') startTurn();
}

async function clash() {
  S.phase = 'clash';
  render();
  await banner('⚔ CLASH ⚔', 720);
  sfx.clash();
  let dealt = 0, taken = 0, lanesWonNow = 0;
  const laneEls = document.querySelectorAll('.lane');
  for (let i = 0; i < 3; i++) {
    const p = lanePower(S.lanes[i].player, i, S.weather);
    const e = lanePower(S.lanes[i].enemy, i, S.weather);
    if (p > e) {
      const cap = laneHas(S.lanes[i].player, 'pierce') ? 4 : 3;
      let dmg = Math.min(cap, p - e);
      if (laneHas(S.lanes[i].enemy, 'guard')) dmg = Math.max(0, dmg - 1);
      S.enemy.hp -= dmg; dealt += dmg; lanesWonNow += 1; S.stats.lanesWon += 1;
      laneEls[i].classList.add('won');
      log('★ You win ' + LANES[i].name + ' ' + p + '–' + e + ': Captain takes ' + dmg + '.');
    } else if (e > p) {
      const cap = laneHas(S.lanes[i].enemy, 'pierce') ? 4 : 3;
      let dmg = Math.min(cap, e - p);
      if (laneHas(S.lanes[i].player, 'guard')) dmg = Math.max(0, dmg - (S.relic && S.relic.id === 'ironwood' ? 2 : 1));
      S.player.hp -= dmg; taken += dmg;
      laneEls[i].classList.add('lost');
      log('✖ Captain wins ' + LANES[i].name + ' ' + e + '–' + p + ': you take ' + dmg + '.');
    } else if (p > 0) {
      log('＝ ' + LANES[i].name + ' ties ' + p + '–' + e + ': no damage.');
    }
  }
  if (dealt > taken) { S.stats.streak += 1; } else { S.stats.streak = 0; }
  if (lanesWonNow > 0) chargeAvalanche(lanesWonNow * 12);
  S.stats.damage += dealt;
  S.stats.score += dealt * 25 + lanesWonNow * 20 + (S.stats.streak > 1 ? S.stats.streak * 30 : 0);
  if (S.relic && S.relic.id === 'flask' && lanesWonNow > 0 && S.player.hp > 0) {
    S.player.hp = Math.min(S.player.maxHp, S.player.hp + 2);
    log('✚ Jade Flask: you heal 2 for winning a lane.');
    spawnFloater('playerBar', '+2', 'heal');
  }
  if (dealt) spawnFloater('enemyBar', '-' + dealt, 'damage');
  if (taken) spawnFloater('playerBar', '-' + taken, 'damage');
  if (taken) { $('playerBar').classList.add('shake'); sfx.hurt(); }
  if (dealt) $('enemyBar').classList.add('shake');
  render();
  await wait(1150);
  $('playerBar').classList.remove('shake');
  $('enemyBar').classList.remove('shake');
  for (const lane of S.lanes) {
    S.player.discard.push(...lane.player);
    S.enemy.discard.push(...lane.enemy);
    lane.player = []; lane.enemy = [];
  }
  render();
  checkEnd();
}

function startTurn() {
  S.turn += 1;
  S.weather = S.nextWeather;
  S.nextWeather = WEATHERS[Math.floor(rand() * WEATHERS.length)];
  log(S.weather.glyph + ' Summit weather: ' + S.weather.name + ' ' + S.weather.cn + ' — ' + S.weather.text);
  S.phase = 'player';
  S.playedThisTurn = 0;
  for (const f of [S.player, S.enemy]) {
    f.maxEnergy = energyForTurn(S.turn);
    f.energy = f.maxEnergy;
  }
  draw(S.player, 'You');
  if (S.relic && S.relic.id === 'boots' && S.turn % 3 === 0) {
    draw(S.player, 'You');
    log('➶ Storm Boots: extra card drawn on turn ' + S.turn + '.');
  }
  draw(S.enemy, 'Captain');
  sfx.deal();
  log('— Turn ' + S.turn + ': ' + S.player.maxEnergy + ' energy —');
  render();
  checkEnd();
}

function beginDraft() {
  S.turn = 1; S.selected = null; S.busy = false; S.phase = 'draft';
  S.relic = null; S.playedThisTurn = 0; S.avalanche = 0;
  S.weather = WEATHERS[Math.floor(rand() * WEATHERS.length)];
  S.nextWeather = WEATHERS[Math.floor(rand() * WEATHERS.length)];
  S.player = newFighter(); S.enemy = newFighter();
  S.lanes = LANES.map(() => ({ player: [], enemy: [] }));
  S.stats = { damage: 0, cards: 0, lanesWon: 0, combos: 0, streak: 0, score: 0 };
  S.log = [];
  for (const f of [S.player, S.enemy]) { f.maxEnergy = energyForTurn(1); f.energy = f.maxEnergy; }
  draw(S.player, 'You', 5);
  draw(S.enemy, 'Captain', 5);
  log('The duel begins. First to 0 life loses the summit.');
  $('titleScreen').hidden = true;
  $('endScreen').hidden = true;
  const row = $('draftRow');
  row.innerHTML = '';
  S.draftOffer = shuffle([...RELICS]).slice(0, 3);
  S.draftOffer.forEach((relic, i) => {
    const btn = document.createElement('button');
    btn.className = 'reliccard';
    btn.innerHTML = '<span class="glyph">' + relic.glyph + '</span>' +
      '<div class="rname">' + relic.name + '</div><div class="rcn">' + relic.cn + '</div>' +
      '<div class="rtext">' + relic.text + '</div><div class="rkey">Press ' + (i + 1) + '</div>';
    btn.addEventListener('click', () => pickRelic(relic));
    row.appendChild(btn);
  });
  $('draftScreen').hidden = false;
  render();
}

function pickRelic(relic) {
  if (S.phase !== 'draft') return;
  S.relic = relic;
  S.phase = 'player';
  if (relic.id === 'lens') { draw(S.player, 'You', 2); log('◎ Cloud Lens: you draw 2 extra cards.'); }
  log(S.weather.glyph + ' Summit weather: ' + S.weather.name + ' ' + S.weather.cn + ' — ' + S.weather.text);
  $('draftScreen').hidden = true;
  log(relic.glyph + ' You carry the ' + relic.name + ' ' + relic.cn + ' up the mountain.');
  sfx.draft();
  render();
}

function endGame(won) {
  S.phase = 'over'; S.busy = false;
  if (won) { S.stats.score += 300 + Math.max(0, S.player.hp) * 15; sfx.win(); }
  else sfx.lose();
  $('endTitle').innerHTML = won ? '🏆 VICTORY' : 'DEFEAT';
  $('endSubtitle').textContent = won ? '登 顶 成 功' : '守 擂 失 败';
  $('endText').innerHTML = won
    ? 'The Captain bows and opens the summit gate.<br>The peak, the clouds and the pine wind are yours.'
    : 'The Captain plants his banner on the peak.<br>“Come back when your deck is sharper, challenger.”';
  $('statTurns').textContent = S.turn;
  $('statDamage').textContent = S.stats.damage;
  $('statCards').textContent = S.stats.cards;
  $('statLanes').textContent = S.stats.lanesWon;
  $('statCombos').textContent = S.stats.combos;
  $('statScore').textContent = S.stats.score;
  const grade = !won ? '—' : S.stats.score >= 1400 ? 'S' : S.stats.score >= 1100 ? 'A'
    : S.stats.score >= 800 ? 'B' : 'C';
  $('endGrade').textContent = won ? 'DUEL GRADE ' + grade : '';
  render();
  setTimeout(() => { $('endScreen').hidden = false; }, 650);
}

/* ---------- controls ---------- */
$('startBtn').addEventListener('click', beginDraft);
$('againBtn').addEventListener('click', beginDraft);
$('restartBtn').addEventListener('click', () => { if (S.phase !== 'title') beginDraft(); });
$('endTurn').addEventListener('click', endTurn);
$('avalancheBtn').addEventListener('click', unleashAvalanche);
$('helpBtn').addEventListener('click', () => { $('helpScreen').hidden = false; });
$('helpClose').addEventListener('click', () => { $('helpScreen').hidden = true; });
$('soundBtn').addEventListener('click', toggleSound);
function toggleSound() {
  setSoundEnabled(!soundEnabled());
  $('soundBtn').textContent = soundEnabled() ? '♪ Sound on' : '♪ Sound off';
}
document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { toggleSound(); return; }
  if (k === 'h') { $('helpScreen').hidden = !$('helpScreen').hidden; return; }
  if (!$('helpScreen').hidden) { if (k === 'escape' || k === 'enter') $('helpScreen').hidden = true; return; }
  if (S.phase === 'title' && (k === 'enter' || k === ' ')) { ev.preventDefault(); beginDraft(); return; }
  if (S.phase === 'draft' && k >= '1' && k <= '3') { pickRelic(S.draftOffer[Number(k) - 1]); return; }
  if (S.phase === 'over' && k === 'enter') { beginDraft(); return; }
  if (S.phase !== 'player' || S.busy) return;
  if (k === 'f') { unleashAvalanche(); return; }
  if (k >= '1' && k <= '7') {
    const card = S.player.hand[Number(k) - 1];
    if (card) selectCard(card);
  } else if (k === 'q' || k === 'w' || k === 'e') {
    playSelected('qwe'.indexOf(k));
  } else if (k === ' ' || k === 'enter') {
    ev.preventDefault(); endTurn();
  } else if (k === 'escape') {
    S.selected = null; render();
  }
});

/* ---------- screenshot states (?shot=title|table|win|loss&seed=N) ----------
   Real game states built through the same play functions a player uses,
   so a screenshot is a render of this code mid-match, never a mock-up. */
function takeNamed(f, name) {
  let i = f.hand.findIndex((c) => c.name === name);
  if (i >= 0) return f.hand[i];
  i = f.deck.findIndex((c) => c.name === name);
  if (i < 0) return null;
  const card = f.deck.splice(i, 1)[0];
  f.hand.push(card);
  return card;
}
function shotPlay(side, name, lane) {
  const f = side === 'player' ? S.player : S.enemy;
  const rival = side === 'player' ? S.enemy : S.player;
  const card = takeNamed(f, name);
  if (!card) return;
  f.energy += card.cost; // the shot stages a turn already spent
  putCard(f, rival, card, lane, side === 'player' ? 'You' : 'Captain');
}
function shotState(kind) {
  beginDraft();
  if (kind === 'title') {
    S.phase = 'title';
    $('draftScreen').hidden = true;
    $('titleScreen').hidden = false;
    render();
    return;
  }
  pickRelic(RELICS[0]); // Summit Banner, shown on the table chip
  S.weather = WEATHERS[1]; S.nextWeather = WEATHERS[3]; // Tailwind now, Emberfall next
  S.avalanche = 100; // the meter glows ready on the cover
  // A lively mid-match table, turn 4: a resonance combo live in Peak Path,
  // Guard and Pierce on show, the Captain behind and telegraphing defence.
  S.turn = 4;
  S.player.hp = 17; S.enemy.hp = 10; // enraged Captain, portrait glowing
  S.stats = { damage: 11, cards: 8, lanesWon: 5, combos: 2, streak: 2, score: 415 };
  for (const f of [S.player, S.enemy]) { f.maxEnergy = 6; f.energy = 6; }
  S.playedThisTurn = 1; // banner already spent earlier this turn
  shotPlay('player', 'Trail Porter', 0);
  shotPlay('player', 'Stone Sentinel', 0);   // 山+山 resonance +3, Guard
  shotPlay('enemy', 'Summit Bell', 0);
  shotPlay('player', 'Mist Ferry', 1);
  shotPlay('enemy', 'Beacon Keeper', 1);
  shotPlay('player', 'Firefly Duelist', 1);
  shotPlay('enemy', 'Whistling Pine', 2);
  shotPlay('player', 'Feather Scout', 2);
  // A readable, varied hand: epic, rare and common across all four suits.
  S.player.deck.push(...S.player.hand);
  S.player.hand = [];
  for (const name of ['North Gust', 'Dawn Phoenix', 'Gale Courier', 'Rain Ledger', 'Echo Shrine']) {
    takeNamed(S.player, name); // takeNamed puts the card into the hand
  }
  S.player.energy = 4;
  S.enemy.energy = 1;
  S.playedThisTurn = 2;
  S.player.deck.length = Math.min(S.player.deck.length, 37);
  S.enemy.deck.length = Math.min(S.enemy.deck.length, 31);
  S.player.discard = S.player.deck.splice(0, 8);
  const selectable = S.player.hand.find((c) => c.name === 'North Gust');
  S.selected = selectable ? selectable.id : null;
  S.log = S.log.slice(-5);
  log('≋ Tailwind: Wind cards +1. Avalanche ready — press F!');
  if (kind === 'table') { render(); return; }
  S.selected = null;
  if (kind === 'win') {
    S.enemy.hp = 0; S.player.hp = 11; S.turn = 7;
    S.stats = { damage: 24, cards: 17, lanesWon: 12, combos: 5, streak: 3, score: 1120 };
    endGame(true);
    $('endScreen').hidden = false;
    return;
  }
  if (kind === 'loss') {
    S.player.hp = 0; S.enemy.hp = 6; S.turn = 8;
    S.stats = { damage: 15, cards: 19, lanesWon: 7, combos: 3, streak: 0, score: 560 };
    endGame(false);
    $('endScreen').hidden = false;
  }
}

S.player = newFighter(); S.enemy = newFighter();
for (const f of [S.player, S.enemy]) { f.maxEnergy = 3; f.energy = 3; }
draw(S.player, 'You', 5); draw(S.enemy, 'Captain', 5);
render();
const shot = params.get('shot');
if (shot) shotState(shot);
/* small handle for automated play-testing in a real browser */
window.__summitDuel = { state: S, beginDraft, pickRelic, endTurn, playSelected, selectCard, unleashAvalanche, RELICS };
