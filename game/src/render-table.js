// render-table.js — everything the player sees: the three lanes with
// combo badges and clash totals, both hands, life and energy, the
// Captain's telegraphed intent, the drafted relic and the battle log.
// Cards are legible at thumbnail size: cost top-left, power bottom-right,
// suit told apart by glyph, colour and shape, rarity by frame.

import { SUITS, LANES, KEYWORDS, comboLabel, lanePower } from './card-pool.js';
import { captainIntent } from './captain-ai.js';

const $ = (id) => document.getElementById(id);

// A tiny painted scene per suit, drawn as inline SVG: layered peaks for
// Mountain, wave bands for Water, gust ribbons for Wind, flame tongues
// for Fire — each card face is a picture, not just a glyph on a colour.
const SUIT_SCENE = {
  mountain: '<polygon points="0,44 26,8 48,44" fill="#ffffff38"/><polygon points="30,44 58,2 88,44" fill="#00000030"/>' +
    '<polygon points="50,12 58,2 67,13 61,9 58,15 54,9" fill="#fff"/><circle cx="14" cy="10" r="5" fill="#ffe9b0"/>',
  water: '<path d="M0 30 Q12 20 24 30 T48 30 T72 30 T96 30 V46 H0 Z" fill="#ffffff30"/>' +
    '<path d="M0 38 Q12 29 24 38 T48 38 T72 38 T96 38 V46 H0 Z" fill="#00000030"/><circle cx="76" cy="10" r="6" fill="#eaf6ff"/>',
  wind: '<path d="M4 14 Q40 4 66 14 Q84 21 74 30 Q66 37 60 30" fill="none" stroke="#ffffff70" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M2 32 Q34 24 58 32" fill="none" stroke="#00000035" stroke-width="4" stroke-linecap="round"/>' +
    '<polygon points="12,46 26,28 40,46" fill="#00000028"/><polygon points="52,46 68,24 86,46" fill="#ffffff26"/>',
  fire: '<path d="M48 2 Q62 20 58 34 Q55 44 48 44 Q41 44 38 34 Q34 20 48 2Z" fill="#ffd166aa"/>' +
    '<path d="M22 16 Q32 28 29 40 Q27 46 22 46 Q17 46 15 39 Q13 28 22 16Z" fill="#ffffff40"/>' +
    '<path d="M74 14 Q84 27 81 39 Q79 46 74 46 Q69 46 67 38 Q65 27 74 14Z" fill="#00000030"/>' +
    '<circle cx="30" cy="8" r="2.4" fill="#ffe9b0"/><circle cx="66" cy="6" r="2" fill="#ffe9b0"/>',
};

export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = 'card rarity-' + card.rarity +
    (opts.small ? ' small' : '') + (opts.dealt ? ' dealt' : '');
  el.dataset.suit = card.suit;
  const fav = opts.lane !== undefined && card.suit === LANES[opts.lane].favoured;
  const sky = opts.weather && opts.weather.suit === card.suit;
  const shownPower = card.power + card.bonus + (fav ? 2 : 0) + (sky ? 1 : 0);
  const keyword = KEYWORDS[card.ability];
  el.innerHTML =
    (opts.key ? '<div class="key">' + opts.key + '</div>' : '') +
    '<div class="cost" title="Energy cost">' + card.cost + '</div>' +
    '<div class="art"><svg viewBox="0 0 96 46" preserveAspectRatio="none" aria-hidden="true">' +
    SUIT_SCENE[card.suit] + '</svg>' +
    '<span class="suit">' + SUITS[card.suit].glyph + '</span>' +
    '<span class="shape">' + SUITS[card.suit].shape + ' ' + SUITS[card.suit].label + '</span></div>' +
    '<div class="cname">' + card.name + '</div>' +
    (keyword ? '<div class="keyword kw-' + card.ability + '">' + keyword + '</div>' : '') +
    '<div class="ability">' + card.text + '</div>' +
    ((fav || sky) ? '<div class="tagrow">' +
      (fav ? '<span>★ +2 lane</span>' : '') + (sky ? '<span>☁ +1 sky</span>' : '') +
      '</div>' : '') +
    '<div class="power" title="Power">' + shownPower + '</div>';
  el.title = card.name + ' — ' + SUITS[card.suit].label + ', cost ' + card.cost +
    ', power ' + card.power + ', ' + card.rarity + '. ' + card.text;
  return el;
}

function energyOrbs(el, energy, max) {
  el.innerHTML = '';
  for (let i = 0; i < max; i++) {
    const orb = document.createElement('div');
    orb.className = 'orb' + (i < energy ? '' : ' spent');
    el.appendChild(orb);
  }
  const label = document.createElement('span');
  label.textContent = energy + '/' + max + ' ⚡';
  el.appendChild(label);
}

function lifeBar(fillEl, textEl, fighter) {
  fillEl.style.width = Math.max(0, (fighter.hp / fighter.maxHp) * 100) + '%';
  fillEl.className = 'hpfill' + (fighter.hp <= 6 ? ' low' : '');
  textEl.textContent = '♥ ' + Math.max(0, fighter.hp) + ' / ' + fighter.maxHp + ' life';
}

function clashDamage(winnerCards, loserCards, diff) {
  const cap = winnerCards.some((c) => c.ability === 'pierce') ? 4 : 3;
  let dmg = Math.min(cap, diff);
  if (loserCards.some((c) => c.ability === 'guard')) dmg = Math.max(0, dmg - 1);
  return dmg;
}

function laneElement(state, lane, i, onLaneClick) {
  const pPow = lanePower(lane.player, i, state.weather);
  const ePow = lanePower(lane.enemy, i, state.weather);
  const selected = state.selected !== null && state.phase === 'player'
    ? state.player.hand.find((c) => c.id === state.selected) : null;
  const projected = selected && lane.player.length < 3
    ? lanePower([...lane.player, selected], i, state.weather) : null;
  const div = document.createElement('div');
  div.className = 'lane' +
    (state.selected !== null && state.phase === 'player' ? ' targetable' : '') +
    (pPow > ePow ? ' winning' : ePow > pPow ? ' losing' : '');
  div.dataset.lane = i;
  const pCombo = comboLabel(lane.player);
  const eCombo = comboLabel(lane.enemy);
  div.innerHTML =
    '<div class="lanehead"><div class="lanename">' + LANES[i].name + ' ' + LANES[i].cn + '</div>' +
    '<div class="lanefav">' + SUITS[LANES[i].favoured].glyph + ' ' + SUITS[LANES[i].favoured].label +
    ' favoured here (+2) · key ' + LANES[i].key + '</div></div>';
  const eRow = document.createElement('div');
  eRow.className = 'row';
  if (lane.enemy.length) lane.enemy.forEach((c) => eRow.appendChild(cardElement(c, { small: true, lane: i, weather: state.weather })));
  else eRow.innerHTML = '<div class="empty">Captain has played<br>nothing here yet</div>';
  if (eCombo) eRow.insertAdjacentHTML('beforeend', '<div class="combobadge enemy">' + eCombo + '</div>');
  const vs = document.createElement('div');
  vs.className = 'vsline';
  const shownP = projected !== null ? projected : pPow;
  const verdict = shownP > ePow ? 'you deal ' + clashDamage(projected !== null && selected ? [...lane.player, selected] : lane.player, lane.enemy, shownP - ePow) + ' ♥'
    : ePow > shownP ? 'you take ' + clashDamage(lane.enemy, lane.player, ePow - shownP) + ' ♥'
    : shownP > 0 ? 'tied — no damage' : '⚔ CLASH ⚔';
  vs.innerHTML =
    '<div class="totalwrap"><div class="total ' + (ePow > pPow ? 'ahead' : ePow < pPow ? 'behind' : '') + '">' + ePow + '</div><div class="totallabel">CAPTAIN</div></div>' +
    '<div class="rule"></div><div class="vsword">' + verdict + '</div><div class="rule"></div>' +
    '<div class="totalwrap"><div class="total ' + (pPow > ePow ? 'ahead' : pPow < ePow ? 'behind' : '') +
    (projected !== null ? ' projected' : '') + '">' +
    (projected !== null ? pPow + '→' + projected : pPow) + '</div><div class="totallabel">YOU</div></div>';
  const pRow = document.createElement('div');
  pRow.className = 'row';
  if (lane.player.length) lane.player.forEach((c) => pRow.appendChild(cardElement(c, { small: true, lane: i, weather: state.weather })));
  else pRow.innerHTML = '<div class="empty">' +
    (state.selected !== null ? 'Click to play<br>your card here' : 'Your cards<br>go here') + '</div>';
  if (pCombo) pRow.insertAdjacentHTML('beforeend', '<div class="combobadge">' + pCombo + '</div>');
  div.append(eRow, vs, pRow);
  div.addEventListener('click', () => onLaneClick(i));
  return div;
}

// Full table render. handlers: { onCardClick(card), onLaneClick(i) }
export function renderTable(state, handlers) {
  $('turnNo').textContent = state.turn;
  $('scoreNo').textContent = state.stats.score;
  $('lanesWon').textContent = state.stats.lanesWon;
  $('streakNo').textContent = state.stats.streak > 1 ? '🔥 x' + state.stats.streak : '—';
  lifeBar($('playerHpFill'), $('playerHpText'), state.player);
  lifeBar($('enemyHpFill'), $('enemyHpText'), state.enemy);
  energyOrbs($('playerEnergy'), state.player.energy, state.player.maxEnergy);
  energyOrbs($('enemyEnergy'), state.enemy.energy, state.enemy.maxEnergy);
  $('playerDeck').textContent = state.player.deck.length;
  $('playerDiscard').textContent = state.player.discard.length;
  $('enemyDeck').textContent = state.enemy.deck.length;
  $('intentChip').textContent = captainIntent(state);
  document.querySelector('.portrait.captain').classList.toggle('enraged', state.enemy.hp <= 10);
  if (state.weather && $('weatherChip')) {
    $('weatherChip').textContent = state.weather.glyph + ' ' + state.weather.name + ' ' +
      state.weather.cn + (state.weather.suit ? ' · ' + SUITS[state.weather.suit].glyph + ' +1' : '') +
      (state.nextWeather ? '  → next: ' + state.nextWeather.name : '');
    $('weatherChip').title = state.weather.text;
  }
  if ($('avalancheBtn')) {
    const charge = Math.min(100, state.avalanche || 0);
    $('avalancheFill').style.width = charge + '%';
    $('avalancheBtn').disabled = charge < 100 || state.phase !== 'player' || state.busy;
    $('avalancheBtn').classList.toggle('ready', charge >= 100);
    $('avalancheLabel').textContent = charge >= 100
      ? '❄ AVALANCHE READY (F)' : '❄ Avalanche ' + charge + '%';
  }
  $('relicChip').textContent = state.relic
    ? state.relic.glyph + ' ' + state.relic.name + ' ' + state.relic.cn + ': ' + state.relic.short
    : '遗物 RELIC: none drafted yet';

  const enemyHand = $('enemyHand');
  enemyHand.innerHTML = '';
  state.enemy.hand.forEach(() => {
    const back = document.createElement('div');
    back.className = 'cardback';
    back.textContent = '峰';
    back.title = "Captain's hand";
    enemyHand.appendChild(back);
  });

  const lanesEl = $('lanes');
  lanesEl.innerHTML = '';
  state.lanes.forEach((lane, i) => lanesEl.appendChild(laneElement(state, lane, i, handlers.onLaneClick)));

  const hand = $('hand');
  hand.innerHTML = '';
  state.player.hand.forEach((card, idx) => {
    const el = cardElement(card, { key: idx + 1, dealt: card.justDrawn, weather: state.weather });
    card.justDrawn = false;
    if (state.phase === 'player' && !state.busy) {
      el.classList.add(card.cost <= state.player.energy ? 'playable' : 'unaffordable');
      if (state.selected === card.id) el.classList.add('selected');
      el.addEventListener('click', () => handlers.onCardClick(card));
    }
    hand.appendChild(el);
  });

  $('endTurn').disabled = state.phase !== 'player' || state.busy;
  $('hint').textContent =
    state.phase === 'player'
      ? (state.selected !== null
          ? 'Click a glowing lane (Q / W / E) — totals preview your new lane power.'
          : 'Your move: click a card, then a lane. Pairs resonate, three suits make 三峰阵. Space ends turn.')
      : state.phase === 'enemy' ? 'The Captain is answering your move…'
      : state.phase === 'clash' ? 'The lanes clash!'
      : state.phase === 'draft' ? 'Choose one relic to carry up the mountain.'
      : '';
  $('logLines').innerHTML = state.log.slice(-7).map((l) => '<div>' + l + '</div>').join('');
}

// A floating damage / heal number over a fighter bar during the clash.
export function spawnFloater(anchorId, text, kind) {
  const anchor = $(anchorId);
  if (!anchor) return;
  const el = document.createElement('div');
  el.className = 'floater ' + kind;
  el.textContent = text;
  anchor.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}
