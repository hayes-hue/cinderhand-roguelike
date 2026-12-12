// Enemy roster for Cinderhand. Each enemy cycles a move pattern; the
// next move is always shown as its intent before the player commits,
// which is the planning heart of the game. Move kinds:
//   attack {dmg, hits} · defend {block} · buff {strength}
//   debuff {weak|vuln} · drain {dmg, heal} · summon is boss-only flavour
// `tier`: 1 early rooms, 2 late rooms, elite, boss.

export const ENEMIES = {
  ashImp: {
    name: 'Ash Imp', art: 'imp', tier: 1, hp: [24, 30],
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'debuff', weak: 1, label: 'Cinders in your eyes' },
    ],
  },
  coalGolem: {
    name: 'Coal Golem', art: 'golem', tier: 1, hp: [38, 46],
    moves: [
      { kind: 'defend', block: 9 },
      { kind: 'attack', dmg: 11 },
      { kind: 'attack', dmg: 8 },
      { kind: 'buff', strength: 2, label: 'Stokes its core' },
    ],
  },
  sootWraith: {
    name: 'Soot Wraith', art: 'wraith', tier: 1, hp: [26, 32],
    moves: [
      { kind: 'debuff', vuln: 2, label: 'Marks you' },
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 5, hits: 2 },
    ],
  },
  cinderHound: {
    name: 'Cinder Hound', art: 'hound', tier: 1, hp: [28, 34],
    moves: [
      { kind: 'attack', dmg: 7 },
      { kind: 'attack', dmg: 7 },
      { kind: 'buff', strength: 2, label: 'Howls at the ash moon' },
    ],
  },
  slagKnight: {
    name: 'Slag Knight', art: 'knight', tier: 2, hp: [52, 62],
    moves: [
      { kind: 'attack', dmg: 12 },
      { kind: 'defend', block: 12 },
      { kind: 'attack', dmg: 6, hits: 2 },
      { kind: 'debuff', weak: 2, label: 'Shield-bash feint' },
    ],
  },
  emberWitch: {
    name: 'Ember Witch', art: 'witch', tier: 2, hp: [42, 50],
    moves: [
      { kind: 'debuff', vuln: 2, label: 'Hex of kindling' },
      { kind: 'attack', dmg: 10 },
      { kind: 'drain', dmg: 7, heal: 7 },
      { kind: 'buff', strength: 3, label: 'Drinks the fire' },
    ],
  },
  rustColossus: {
    name: 'Rust Colossus', art: 'colossus', tier: 2, hp: [70, 84],
    moves: [
      { kind: 'attack', dmg: 16 },
      { kind: 'defend', block: 14 },
      { kind: 'attack', dmg: 9, hits: 2 },
      { kind: 'attack', dmg: 13 },
    ],
  },
  ashArcher: {
    name: 'Ash Archer', art: 'archer', tier: 2, hp: [38, 46],
    moves: [
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'attack', dmg: 11 },
      { kind: 'debuff', weak: 1, label: 'Smokescreen arrow' },
    ],
  },
  // ---- elites ----
  pyreChampion: {
    name: 'Pyre Champion', art: 'champion', tier: 'elite', hp: [92, 104],
    moves: [
      { kind: 'buff', strength: 2, label: 'Raises the burning standard' },
      { kind: 'attack', dmg: 14 },
      { kind: 'attack', dmg: 7, hits: 2 },
      { kind: 'defend', block: 14 },
    ],
  },
  graveLantern: {
    name: 'The Grave Lantern', art: 'lanternBeast', tier: 'elite', hp: [84, 96],
    moves: [
      { kind: 'debuff', vuln: 2, label: 'Its light finds your throat' },
      { kind: 'drain', dmg: 10, heal: 8 },
      { kind: 'attack', dmg: 15 },
      { kind: 'attack', dmg: 6, hits: 3 },
    ],
  },
  // ---- boss ----
  ashenKing: {
    name: 'The Ashen King', art: 'king', tier: 'boss', hp: [168, 168],
    moves: [
      { kind: 'attack', dmg: 14 },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Decree of cinders' },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'buff', strength: 3, label: 'The crown remembers fire' },
      { kind: 'attack', dmg: 20 },
      { kind: 'defend', block: 18 },
    ],
  },
};

// Encounter tables by room kind and climb height (row 0..7, boss row 8).
export function encounterFor(kind, row, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['ashenKing'];
  if (kind === 'elite') return [pick(['pyreChampion', 'graveLantern'])];
  if (row <= 1) return [pick(['ashImp', 'cinderHound', 'sootWraith'])];
  if (row <= 3) return pick([
    ['coalGolem'], ['ashImp', 'sootWraith'], ['cinderHound', 'ashImp'], ['sootWraith', 'cinderHound'],
  ]);
  if (row <= 5) return pick([
    ['slagKnight'], ['emberWitch', 'ashImp'], ['ashArcher', 'cinderHound'], ['coalGolem', 'sootWraith'],
  ]);
  return pick([
    ['rustColossus'], ['slagKnight', 'emberWitch'], ['ashArcher', 'slagKnight'], ['emberWitch', 'cinderHound', 'ashImp'],
  ]);
}

// Human-readable intent, shown in the bubble above the enemy.
export function intentText(move, strength = 0) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': {
      const d = move.dmg + strength;
      return move.hits > 1 ? `Attack ${d} × ${move.hits}` : `Attack ${d}`;
    }
    case 'defend': return `Defend ${move.block}`;
    case 'buff': return move.label || 'Buff';
    case 'debuff': return move.label || 'Debuff';
    case 'drain': return `Drain ${move.dmg + strength}`;
    default: return move.kind;
  }
}

export function intentIcon(move) {
  if (!move) return 'sword';
  return { attack: 'sword', defend: 'shield', buff: 'arrowUp', debuff: 'hex', drain: 'drop' }[move.kind] || 'sword';
}
