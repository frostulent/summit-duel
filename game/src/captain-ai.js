// captain-ai.js — the Captain of the Guard. His intent is telegraphed on
// the table (captainIntent) so the player can read and counter him, and
// his play search values flipping lanes, completing combos and guarding
// a lane he is about to lose, not just raw power per energy.

import { LANES, comboBonus, lanePower } from './card-pool.js';

function addedPower(card, laneIdx, allies, weather) {
  const favoured = (card.suit === LANES[laneIdx].favoured ? 2 : 0) +
    (weather && weather.suit === card.suit ? 1 : 0);
  const comboGain = comboBonus([...allies, card]) - comboBonus(allies);
  return card.power + favoured + comboGain;
}

// What the Captain is visibly planning, shown as a chip beside his portrait.
export function captainIntent(state) {
  let worst = null;
  for (let lane = 0; lane < 3; lane++) {
    const mine = lanePower(state.lanes[lane].enemy, lane, state.weather);
    const theirs = lanePower(state.lanes[lane].player, lane, state.weather);
    const gap = theirs - mine;
    if (!worst || gap > worst.gap) worst = { lane, gap };
  }
  if (state.enemy.hp <= 10) return '怒 INTENT: ENRAGED — hold the gate, Guard + heal';
  if (worst.gap > 0) {
    return '意图 INTENT: defend ' + LANES[worst.lane].name + ' ' + LANES[worst.lane].cn +
      ' (-' + worst.gap + ')';
  }
  if (state.player.hp <= 7) return '杀招 INTENT: press for the kill';
  return '意图 INTENT: claim a lane, build a combo';
}

// Pick the Captain's next single play, or null when he is done.
// state: { lanes, player, enemy }; rand: () => [0,1) for tie-breaking.
export function chooseCaptainPlay(state, rand) {
  const f = state.enemy;
  const affordable = f.hand.filter((c) => c.cost <= f.energy);
  if (!affordable.length) return null;
  let best = null;
  for (const card of affordable) {
    for (let lane = 0; lane < 3; lane++) {
      const allies = state.lanes[lane].enemy;
      if (allies.length >= 3) continue;
      const mine = lanePower(allies, lane, state.weather);
      const theirs = lanePower(state.lanes[lane].player, lane, state.weather);
      const added = addedPower(card, lane, allies, state.weather);
      let value = added * 2 - card.cost;
      if (mine <= theirs && mine + added > theirs) value += 10;   // flip a lane
      if (comboBonus([...allies, card]) > comboBonus(allies)) value += 5; // complete a combo
      if (theirs === 0 && mine === 0) value += 4;                  // claim empty lane
      if (mine > theirs + 4) value -= 7;                           // already crushing it
      if (card.ability === 'guard' && mine < theirs) value += 4;  // blunt a losing lane
      if (card.ability === 'heal' && f.hp <= 9) value += 6;
      if (card.ability === 'ping' || card.ability === 'drain') value += 2;
      if (card.ability === 'surge') value += allies.length * 2;
      if (f.hp <= 10) value += 1; // enraged: the Captain presses every lane
      if (card.ability === 'sap' && theirs > mine) value += 4;
      if (state.player.hp <= 6 && mine + added > theirs) value += 7; // go for the kill
      value += rand() * 1.5;
      if (!best || value > best.value) best = { card, lane, value };
    }
  }
  return best && best.value >= 1 ? best : null;
}
