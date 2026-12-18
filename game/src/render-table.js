// render-table.js — everything the player sees: the three lanes with
// combo badges and clash totals, both hands, life and energy, the
// Captain's telegraphed intent, the drafted relic and the battle log.
// Cards are legible at thumbnail size: cost top-left, power bottom-right,
// suit told apart by glyph, colour and shape, rarity by frame.

import { SUITS, LANES, comboLabel, lanePower } from './card-pool.js';
import { captainIntent } from './captain-ai.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = 'card rarity-' + card.rarity +
    (opts.small ? ' small' : '') + (opts.dealt ? ' dealt' : '');
  el.dataset.suit = card.suit;
  const fav = opts.lane !== undefined && card.suit === LANES[opts.lane].favoured;
  const shownPower = card.power + card.bonus + (fav ? 2 : 0);
  el.innerHTML =
    (opts.key ? '<div class="key">' + opts.key + '</div>' : '') +
    '<div class="cost" title="Energy cost">' + card.cost + '</div>' +
    '<div class="art"><span class="suit">' + SUITS[card.suit].glyph + '</span>' +
    '<span class="shape">' + SUITS[card.suit].shape + ' ' + SUITS[card.suit].label + '</span></div>' +
    '<div class="cname">' + card.name + '</div>' +
    '<div class="ability">' + card.text + '</div>' +
    (fav ? '<div class="favtag">★ +2 lane</div>' : '') +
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

function laneElement(state, lane, i, onLaneClick) {
  const pPow = lanePower(lane.player, i);
  const ePow = lanePower(lane.enemy, i);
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
  if (lane.enemy.length) lane.enemy.forEach((c) => eRow.appendChild(cardElement(c, { small: true, lane: i })));
  else eRow.innerHTML = '<div class="empty">Captain has played<br>nothing here yet</div>';
  if (eCombo) eRow.insertAdjacentHTML('beforeend', '<div class="combobadge enemy">' + eCombo + '</div>');
  const vs = document.createElement('div');
  vs.className = 'vsline';
  vs.innerHTML =
    '<div class="total ' + (ePow > pPow ? 'ahead' : ePow < pPow ? 'behind' : '') + '">' + ePow + '</div>' +
    '<div class="rule"></div><div class="vsword">⚔ CLASH ⚔</div><div class="rule"></div>' +
    '<div class="total ' + (pPow > ePow ? 'ahead' : pPow < ePow ? 'behind' : '') + '">' + pPow + '</div>';
  const pRow = document.createElement('div');
  pRow.className = 'row';
  if (lane.player.length) lane.player.forEach((c) => pRow.appendChild(cardElement(c, { small: true, lane: i })));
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
    const el = cardElement(card, { key: idx + 1, dealt: card.justDrawn });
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
          ? 'Click a glowing lane (Q / W / E) — same-suit pairs gain 连携 RESONANCE +3.'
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
