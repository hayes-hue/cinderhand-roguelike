// Card pool for Cinderhand. Every card is data: the combat engine in
// main.js resolves the effect fields, so a new card is one row here.
// Fields: dmg (per hit), hits, aoe, block, draw, energy, vuln (Vulnerable
// turns), weak (Weak turns), poison, strength, heal, thorns, exhaust,
// retain, selfDmg, gold. `up` overrides fields when the card is upgraded
// at a campfire. `text` is generated from the numbers so the printed
// card can never disagree with what it does.

export const CARDS = {
  // ---- starter deck ----
  strike:    { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'sword',  dmg: 6,  up: { dmg: 9 } },
  guard:     { name: 'Ash Guard',    cost: 1, type: 'Skill',  rarity: 'starter', target: 'self',  art: 'shield', block: 5, up: { block: 8 } },
  kindle:    { name: 'Kindle',       cost: 0, type: 'Skill',  rarity: 'starter', target: 'self',  art: 'flame',  draw: 1, energy: 0, exhaust: true, up: { draw: 2 } },
  bash:      { name: 'Cinder Bash',  cost: 2, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'hammer', dmg: 8, vuln: 2, up: { dmg: 10, vuln: 3 } },

  // ---- common ----
  twinFangs: { name: 'Twin Fangs',   cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'fangs',  dmg: 4, hits: 2, up: { dmg: 5 } },
  sweep:     { name: 'Coal Sweep',   cost: 1, type: 'Attack', rarity: 'common', target: 'all',   art: 'wave',   dmg: 5, aoe: true, up: { dmg: 7 } },
  brace:     { name: 'Iron Brace',   cost: 1, type: 'Skill',  rarity: 'common', target: 'self',  art: 'wall',   block: 8, up: { block: 11 } },
  feint:     { name: 'Smoke Feint',  cost: 1, type: 'Skill',  rarity: 'common', target: 'enemy', art: 'smoke',  block: 4, weak: 2, up: { block: 6, weak: 3 } },
  venom:     { name: 'Venom Dart',   cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'dart',   dmg: 3, poison: 4, up: { dmg: 4, poison: 6 } },
  stoke:     { name: 'Stoke',        cost: 1, type: 'Skill',  rarity: 'common', target: 'self',  art: 'bellows', energy: 2, exhaust: true, up: { energy: 2, draw: 1 } },
  quickstep: { name: 'Quickstep',    cost: 0, type: 'Skill',  rarity: 'common', target: 'self',  art: 'boot',   block: 3, draw: 1, up: { block: 5 } },
  heavyBlow: { name: 'Heavy Blow',   cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', art: 'axe',    dmg: 14, up: { dmg: 18 } },
  shrug:     { name: 'Shrug It Off', cost: 1, type: 'Skill',  rarity: 'common', target: 'self',  art: 'cloak',  block: 6, draw: 1, up: { block: 9 } },
  lunge:     { name: 'Ash Lunge',    cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', art: 'dagger', dmg: 4, up: { dmg: 6 } },

  // ---- uncommon ----
  immolate:  { name: 'Immolate',     cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all',   art: 'fireball', dmg: 11, aoe: true, selfDmg: 2, up: { dmg: 15 } },
  bloodPrice:{ name: 'Blood Price',  cost: 0, type: 'Skill',  rarity: 'uncommon', target: 'self',  art: 'drop',   energy: 2, draw: 2, selfDmg: 3, exhaust: true, up: { draw: 3 } },
  bulwark:   { name: 'Bulwark',      cost: 2, type: 'Skill',  rarity: 'uncommon', target: 'self',  art: 'tower',  block: 16, up: { block: 21 } },
  expose:    { name: 'Expose',       cost: 1, type: 'Skill',  rarity: 'uncommon', target: 'enemy', art: 'eye',    vuln: 3, draw: 1, up: { vuln: 4, cost: 0 } },
  flurry:    { name: 'Flurry',       cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'blades', dmg: 3, hits: 3, up: { dmg: 4 } },
  thornmail: { name: 'Thornmail',    cost: 1, type: 'Power',  rarity: 'uncommon', target: 'self',  art: 'thorns', thorns: 3, up: { thorns: 5 } },
  rally:     { name: 'Rally',        cost: 1, type: 'Power',  rarity: 'uncommon', target: 'self',  art: 'banner', strength: 2, up: { strength: 3 } },
  secondWind:{ name: 'Second Wind',  cost: 1, type: 'Skill',  rarity: 'uncommon', target: 'self',  art: 'wind',   heal: 6, block: 4, exhaust: true, up: { heal: 9, block: 6 } },
  plague:    { name: 'Plague Cloud', cost: 2, type: 'Skill',  rarity: 'uncommon', target: 'all',   art: 'cloud',  poison: 6, aoe: true, up: { poison: 9 } },
  riposte:   { name: 'Riposte',      cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'parry',  dmg: 7, block: 5, up: { dmg: 10, block: 7 } },

  // ---- rare ----
  execution: { name: 'Execution',    cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'skull', dmg: 18, vuln: 2, up: { dmg: 24 } },
  phoenix:   { name: 'Phoenix Heart',cost: 2, type: 'Power',  rarity: 'rare', target: 'self',  art: 'phoenix', strength: 2, heal: 8, up: { strength: 3, heal: 12 } },
  meteor:    { name: 'Meteor Call',  cost: 3, type: 'Attack', rarity: 'rare', target: 'all',   art: 'meteor', dmg: 22, aoe: true, exhaust: true, up: { dmg: 30 } },
  timeLoop:  { name: 'Time Loop',    cost: 1, type: 'Skill',  rarity: 'rare', target: 'self',  art: 'loop',   draw: 3, energy: 1, exhaust: true, up: { draw: 4 } },
  aegis:     { name: 'Aegis of Dawn',cost: 2, type: 'Skill',  rarity: 'rare', target: 'self',  art: 'aegis',  block: 14, draw: 2, up: { block: 18, draw: 3 } },
  dragonFang:{ name: 'Dragon Fang',  cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'dragon', dmg: 9, hits: 2, poison: 3, up: { dmg: 12 } },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'bash', 'kindle',
];

export const RARITY_COLOR = {
  starter: '#9a8f7d', common: '#c8bfa8', uncommon: '#5fb4c9', rare: '#e8b84b',
};

// Effective numbers for a card instance ({id, up}).
export function cardStats(inst) {
  const def = CARDS[inst.id];
  return inst.up && def.up ? { ...def, ...def.up } : def;
}

// Rules text generated from the numbers, one clause per effect.
export function cardText(inst) {
  const s = cardStats(inst);
  const parts = [];
  if (s.dmg) parts.push(`Deal ${s.dmg}${s.hits > 1 ? ` × ${s.hits}` : ''} damage${s.aoe ? ' to ALL enemies' : ''}.`);
  if (s.block) parts.push(`Gain ${s.block} Block.`);
  if (s.vuln) parts.push(`Apply ${s.vuln} Vulnerable.`);
  if (s.weak) parts.push(`Apply ${s.weak} Weak.`);
  if (s.poison) parts.push(`Apply ${s.poison} Poison.`);
  if (s.strength) parts.push(`Gain ${s.strength} Strength.`);
  if (s.thorns) parts.push(`Gain ${s.thorns} Thorns.`);
  if (s.heal) parts.push(`Heal ${s.heal} HP.`);
  if (s.energy) parts.push(`Gain ${s.energy} Energy.`);
  if (s.draw) parts.push(`Draw ${s.draw} card${s.draw > 1 ? 's' : ''}.`);
  if (s.selfDmg) parts.push(`Lose ${s.selfDmg} HP.`);
  if (s.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const RELICS = {
  emberHeart: { name: 'Ember Heart', icon: 'heart', text: '+12 Max HP. Heal 12 now.' },
  ironLantern:{ name: 'Iron Lantern', icon: 'lantern', text: 'Start each combat with 8 Block.' },
  whetstone:  { name: 'Whetstone', icon: 'stone', text: 'Start each combat with 1 Strength.' },
  ashCloak:   { name: 'Ash Cloak', icon: 'cloak', text: 'Draw 1 extra card on turn 1.' },
  luckyCoin:  { name: 'Lucky Coin', icon: 'coin', text: 'Gain 25% more gold from battles.' },
  bloodVial:  { name: 'Blood Vial', icon: 'vial', text: 'Heal 3 HP after each battle.' },
  thornCrown: { name: 'Thorn Crown', icon: 'crown', text: 'Start each combat with 2 Thorns.' },
  energyCore: { name: 'Energy Core', icon: 'core', text: '+1 Energy on turn 1 of each combat.' },
  warDrum:    { name: 'War Drum', icon: 'drum', text: 'Attacks deal +1 damage.' },
  soulJar:    { name: 'Soul Jar', icon: 'jar', text: 'Elites and the boss also drop a potion.' },
};

export const POTIONS = {
  fire:   { name: 'Fire Potion', icon: 'flask', text: 'Deal 14 damage to a random enemy.' },
  heal:   { name: 'Ember Draught', icon: 'flask', text: 'Heal 14 HP.' },
  energy: { name: 'Surge Tonic', icon: 'flask', text: 'Gain 2 Energy this turn.' },
  block:  { name: 'Stonebrew', icon: 'flask', text: 'Gain 14 Block.' },
};
