// card-pool.js — suits, lanes, the 48-card pool, six relics, summit
// weather and lane combos.
// Every card is original to Summit Duel: name, suit, cost, power, rarity,
// keyword ability and the one line of rules text printed on the card face.

export const SUITS = {
  mountain: { glyph: '山', label: 'Mountain', shape: '▲' },
  water:    { glyph: '水', label: 'Water',    shape: '●' },
  wind:     { glyph: '风', label: 'Wind',     shape: '◆' },
  fire:     { glyph: '火', label: 'Fire',     shape: '✦' },
};

export const LANES = [
  { name: 'Peak Path',     cn: '山径', favoured: 'mountain', key: 'Q' },
  { name: 'Sea of Clouds', cn: '云海', favoured: 'water',    key: 'W' },
  { name: 'Pine Forest',   cn: '松林', favoured: 'wind',     key: 'E' },
];

// [name, suit, cost, power, rarity, ability, rules text]
export const CARD_POOL = [
  ['Stone Sentinel', 'mountain', 2, 4, 'common', 'guard', 'Block 1 clash damage here.'],
  ['Pine Archer', 'mountain', 1, 2, 'common', 'ping', 'Deal 1 to the rival.'],
  ['Cliff Banner', 'mountain', 3, 4, 'rare', 'rally', 'Allies here gain +1 power.'],
  ['Summit Bell', 'mountain', 4, 7, 'rare', '', 'Its toll rolls over three valleys.'],
  ['Granite Ox', 'mountain', 5, 9, 'epic', 'guard', 'Block 1 clash damage here.'],
  ['Trail Porter', 'mountain', 1, 3, 'common', '', 'Knows every step by heart.'],
  ['Echo Shrine', 'mountain', 3, 5, 'rare', 'sap', 'Rival cards here lose 1 each.'],
  ['First Snow Monk', 'mountain', 2, 3, 'rare', 'heal', 'Heal your duellist for 2.'],
  ['Mist Ferry', 'water', 2, 3, 'common', 'draw', 'Draw a card.'],
  ['Jade Current', 'water', 3, 5, 'common', '', 'It carries more than boats.'],
  ['Rain Ledger', 'water', 1, 2, 'common', 'heal', 'Heal your duellist for 2.'],
  ['Deep Pool Sage', 'water', 4, 6, 'rare', 'draw', 'Draw a card.'],
  ['Floodgate', 'water', 5, 8, 'epic', 'heal', 'Heal your duellist for 2.'],
  ['Spring Sprite', 'water', 2, 4, 'common', '', 'Cold, bright, unbothered.'],
  ['Mirror Carp', 'water', 3, 4, 'rare', 'sap', 'Rival cards here lose 1 each.'],
  ['Tide Cartographer', 'water', 1, 2, 'rare', 'draw', 'Draw a card.'],
  ['Gale Courier', 'wind', 1, 2, 'common', 'energy', 'Gain 1 energy this turn.'],
  ['Cloud Kite', 'wind', 2, 4, 'common', '', 'It has seen the far side.'],
  ['Whistling Pine', 'wind', 3, 4, 'rare', 'rally', 'Allies here gain +1 power.'],
  ['Sky Ladder', 'wind', 4, 7, 'rare', '', 'One rung above the weather.'],
  ['Storm Herald', 'wind', 5, 8, 'epic', 'pierce', 'This lane strikes up to 4.'],
  ['Feather Scout', 'wind', 1, 3, 'common', '', 'Back before the bell.'],
  ['Rope Dancer', 'wind', 2, 3, 'rare', 'energy', 'Gain 1 energy this turn.'],
  ['North Gust', 'wind', 3, 6, 'rare', 'pierce', 'This lane strikes up to 4.'],
  ['Ember Cook', 'fire', 1, 3, 'common', '', 'Soup first, duel second.'],
  ['Lantern Guard', 'fire', 2, 4, 'common', 'guard', 'Block 1 clash damage here.'],
  ['Forge Spark', 'fire', 2, 3, 'common', 'energy', 'Gain 1 energy this turn.'],
  ['Beacon Keeper', 'fire', 3, 6, 'rare', '', 'The light answers itself.'],
  ['Charcoal Giant', 'fire', 5, 9, 'epic', 'pierce', 'This lane strikes up to 4.'],
  ['Firefly Duelist', 'fire', 3, 5, 'rare', 'ping', 'Deal 1 to the rival.'],
  ['Ash Alchemist', 'fire', 4, 5, 'rare', 'sap', 'Rival cards here lose 1 each.'],
  ['Dawn Phoenix', 'fire', 6, 10, 'epic', 'ping', 'Deal 1 to the rival.'],
  ['Bamboo Breaker', 'mountain', 3, 5, 'rare', 'pierce', 'This lane strikes up to 4.'],
  ['Cedar Ward', 'mountain', 2, 3, 'common', 'guard', 'Block 1 clash damage here.'],
  ['Monsoon Herald', 'water', 4, 6, 'rare', 'sap', 'Rival cards here lose 1 each.'],
  ['Pearl Diver', 'water', 2, 3, 'common', 'draw', 'Draw a card.'],
  ['Kite Runner', 'wind', 2, 3, 'common', 'energy', 'Gain 1 energy this turn.'],
  ['Cyclone Dancer', 'wind', 4, 7, 'epic', 'rally', 'Allies here gain +1 power.'],
  ['Ember Leech', 'fire', 3, 4, 'rare', 'drain', 'Deal 1, heal 1.'],
  ['Wildfire Sage', 'fire', 4, 6, 'rare', 'drain', 'Deal 1, heal 1.'],
  ['Summit Cartographer', 'mountain', 2, 3, 'rare', 'surge', 'Surge: +1 per ally already here.'],
  ['Obsidian Gate', 'mountain', 4, 7, 'epic', 'guard', 'Block 1 clash damage here.'],
  ['Undertow Oracle', 'water', 3, 4, 'rare', 'surge', 'Surge: +1 per ally already here.'],
  ['Glasswater Eel', 'water', 2, 4, 'common', 'drain', 'Deal 1, heal 1.'],
  ['Banner Kite', 'wind', 3, 4, 'rare', 'surge', 'Surge: +1 per ally already here.'],
  ['Zephyr Duelist', 'wind', 4, 6, 'rare', 'pierce', 'This lane strikes up to 4.'],
  ['Cinder Herald', 'fire', 2, 3, 'rare', 'surge', 'Surge: +1 per ally already here.'],
  ['Pyre Archivist', 'fire', 3, 5, 'rare', 'draw', 'Draw a card.'],
];

// One relic is drafted from three before the first turn; it bends every
// later decision, so two duels with the same deck never play the same.
export const RELICS = [
  { id: 'banner', glyph: '⚑', name: 'Summit Banner', cn: '峰旗',
    text: 'The first card you play each turn gains +2 power.', short: '+2 to your first card each turn' },
  { id: 'flask', glyph: '✚', name: 'Jade Flask', cn: '玉壶',
    text: 'Win any lane in a clash: heal 2 life.', short: 'heal 2 when you win a lane' },
  { id: 'boots', glyph: '➶', name: 'Storm Boots', cn: '风靴',
    text: 'On turns 3, 6 and 9, draw an extra card.', short: 'extra draw on turns 3/6/9' },
  { id: 'ironwood', glyph: '🛡', name: 'Ironwood Charm', cn: '铁木符',
    text: 'Your Guard cards block 2 clash damage instead of 1.', short: 'Guard blocks 2' },
  { id: 'sigil', glyph: '✦', name: 'Ember Sigil', cn: '炎印',
    text: 'Every Fire card you play gains +1 power.', short: 'your Fire cards +1 power' },
  { id: 'lens', glyph: '◎', name: 'Cloud Lens', cn: '云镜',
    text: 'Draw 2 extra cards when the duel begins; combos charge Avalanche twice as fast.',
    short: '+2 opening cards, faster Avalanche' },
];

// Summit weather: one sky rules each turn and the next is forecast on the
// table, so a hand can be planned a turn ahead. The favoured suit's cards
// gain +1 power wherever they stand while their weather lasts.
export const WEATHERS = [
  { id: 'clear', glyph: '☀', name: 'Clear Summit', cn: '晴空', suit: null,
    text: 'No suit is favoured by the sky.' },
  { id: 'tailwind', glyph: '≋', name: 'Tailwind', cn: '顺风', suit: 'wind',
    text: 'Wind cards +1 power this turn.' },
  { id: 'monsoon', glyph: '☂', name: 'Monsoon', cn: '暴雨', suit: 'water',
    text: 'Water cards +1 power this turn.' },
  { id: 'emberfall', glyph: '✧', name: 'Emberfall', cn: '火雨', suit: 'fire',
    text: 'Fire cards +1 power this turn.' },
  { id: 'stillstone', glyph: '▲', name: 'Still Stone', cn: '静岩', suit: 'mountain',
    text: 'Mountain cards +1 power this turn.' },
];

// The keyword printed as a pill on every card face, so a card reads at a
// glance (and at thumbnail size) before its rules line is even parsed.
export const KEYWORDS = {
  guard: '🛡 GUARD', pierce: '✦ PIERCE', sap: '❄ SAP', rally: '⚑ RALLY',
  heal: '✚ HEAL', draw: '🂠 DRAW', energy: '⚡ ENERGY', ping: '➶ STRIKE',
  drain: '♥ DRAIN', surge: '≋ SURGE',
};

// Lane combos: cards combine in more than one way, and the badge on the
// lane tells both duellists exactly which combination is live.
export function comboBonus(cards) {
  if (cards.length < 2) return 0;
  const suits = cards.map((c) => c.suit);
  const distinct = new Set(suits).size;
  const pair = suits.some((s, i) => suits.indexOf(s) !== i);
  if (cards.length === 3 && distinct === 3) return 4; // Three Peaks 三峰阵
  if (pair) return 3;                                 // Suit Resonance 连携
  return 0;
}

export function comboLabel(cards) {
  if (cards.length < 2) return '';
  const suits = cards.map((c) => c.suit);
  const distinct = new Set(suits).size;
  const pair = suits.some((s, i) => suits.indexOf(s) !== i);
  if (cards.length === 3 && distinct === 3) return '三峰阵 THREE PEAKS +4';
  if (pair) {
    const suit = suits.find((s, i) => suits.indexOf(s) !== i);
    return SUITS[suit].glyph + ' 连携 RESONANCE +3';
  }
  return '';
}

export function lanePower(cards, laneIdx, weather = null) {
  const base = cards.reduce(
    (sum, c) => sum + c.power + c.bonus +
      (c.suit === LANES[laneIdx].favoured ? 2 : 0) +
      (weather && weather.suit === c.suit ? 1 : 0),
    0,
  );
  const sap = cards.reduce((sum, c) => sum + (c.sapped || 0), 0);
  return Math.max(0, base + comboBonus(cards) - sap);
}

export function laneHas(cards, ability) {
  return cards.some((c) => c.ability === ability);
}
