// Cinderhand — a roguelike deckbuilder in the browser.
// Climb nine rooms of ash: fight with a hand of cards and 3 Energy,
// read every enemy's intent before you commit, draft a stronger deck
// after each battle, rest, shop, gamble on events, and dethrone the
// Ashen King. Static files only: no network, no libraries, all art and
// sound generated in code. Add ?seed=7 for a different climb, or
// ?shot=combat|map|reward|boss&seed=1 for staged screenshot scenes.

import { CARDS, STARTER_DECK, RELICS, POTIONS, RARITY_COLOR, cardStats, cardText } from './cards.js';
import { ENEMIES, encounterFor, intentText, intentIcon } from './enemies.js';
import { icon, heroArt, enemyArt, backdrop } from './art.js';
import { sfx, setMuted, isMuted } from './sound.js';

const $app = document.getElementById('app');
const $fx = document.getElementById('fx');
const params = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Deterministic RNG so a seed is a whole climb: map, fights, drafts.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uidSeq = 1;
const inst = (id, up = false) => ({ id, up, uid: uidSeq++ });

let G = null; // whole run state

function newRun(seed) {
  uidSeq = 1;
  const rng = mulberry32(seed);
  G = {
    seed, rng, screen: 'map', modal: null, busy: false, selected: null,
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => inst(id)),
    relics: [], potions: ['fire'],
    map: genMap(rng), current: null, visited: new Set(),
    combat: null, reward: null, shop: null, event: null, message: '',
    stats: { battles: 0, cards: 0, damage: 0, goldEarned: 0, turns: 0, elites: 0 },
    startedAt: Date.now(),
  };
  return G;
}

const ri = (lo, hi) => lo + Math.floor(G.rng() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(G.rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(G.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const hasRelic = (id) => G.relics.includes(id);

// ---------------- map ----------------
// Nine rows of rooms; the Ashen King waits at the top. Edges only ever
// climb one row, so every route is a real choice with no backtracking.
function genMap(rng) {
  const counts = [3, 3, 4, 3, 4, 3, 3, 2, 1];
  const rows = counts.map((n, row) => {
    const nodes = [];
    for (let i = 0; i < n; i++) {
      let type = 'battle';
      if (row === 8) type = 'boss';
      else if (row === 7) type = i === 0 ? 'rest' : 'shop';
      else if (row > 0) {
        const roll = rng();
        if (row >= 3 && roll < 0.16) type = 'elite';
        else if (roll < 0.30) type = 'event';
        else if ((row === 2 || row === 5) && roll < 0.42) type = 'rest';
        else if ((row === 2 || row === 4 || row === 6) && roll < 0.54) type = 'shop';
        else if (row === 4 && roll < 0.62) type = 'treasure';
      }
      nodes.push({
        id: `${row}-${i}`, row, i, type,
        x: n === 1 ? 0.5 : 0.16 + (0.68 * i) / (n - 1) + (rng() - 0.5) * 0.05,
        y: 0.925 - row * 0.094,
        edges: [],
      });
    }
    return nodes;
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const sorted = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.edges.push(sorted[1].id);
    }
    for (const next of rows[r + 1]) {
      if (!rows[r].some((n) => n.edges.includes(next.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - next.x) - Math.abs(b.x - next.x))[0];
        nearest.edges.push(next.id);
      }
    }
  }
  return rows.flat();
}
const nodeById = (id) => G.map.find((n) => n.id === id);
function reachableIds() {
  if (!G.current) return G.map.filter((n) => n.row === 0).map((n) => n.id);
  return nodeById(G.current).edges;
}
const NODE_META = {
  battle: { icon: 'sword', label: 'Battle' },
  elite: { icon: 'skull', label: 'Elite' },
  rest: { icon: 'camp', label: 'Campfire' },
  shop: { icon: 'shop', label: 'Shop' },
  event: { icon: 'event', label: 'Mystery' },
  treasure: { icon: 'treasure', label: 'Treasure' },
  boss: { icon: 'crown', label: 'The Ashen King' },
};

// ---------------- drafting ----------------
function draftChoices(n = 3, rareBoost = 0) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const out = [];
  while (out.length < n) {
    const roll = G.rng();
    const rarity = roll < 0.10 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !out.some((c) => c.id === id));
    if (!ofRarity.length) continue;
    const row = G.current ? nodeById(G.current).row : 0;
    out.push(inst(pick(ofRarity), row >= 5 && G.rng() < 0.22));
  }
  return out;
}
function randomRelic() {
  const left = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return left.length ? pick(left) : null;
}
function gainRelic(id) {
  if (!id || hasRelic(id)) return;
  G.relics.push(id);
  if (id === 'emberHeart') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  toast(`Relic gained: ${RELICS[id].name} — ${RELICS[id].text}`);
  sfx.coin();
}
function gainGold(n) {
  if (hasRelic('luckyCoin')) n = Math.round(n * 1.25);
  G.gold += n; G.stats.goldEarned += n;
  return n;
}

// ---------------- combat ----------------
function startCombat(node) {
  const kinds = encounterFor(node.type, node.row, G.rng);
  const scale = 1 + node.row * 0.045;
  const enemies = kinds.map((kind, i) => {
    const def = ENEMIES[kind];
    const hp = Math.round(ri(def.hp[0], def.hp[1]) * (def.tier === 'boss' || def.tier === 'elite' ? 1 : scale));
    return {
      kind, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
      strength: 0, vuln: 0, weak: 0, poison: 0,
      moveIdx: Math.floor(G.rng() * def.moves.length), moves: def.moves, idx: i,
    };
  });
  G.combat = {
    node, enemies, turn: 1, energy: 3, block: hasRelic('ironLantern') ? 8 : 0,
    strength: hasRelic('whetstone') ? 1 : 0, thorns: hasRelic('thornCrown') ? 2 : 0,
    vuln: 0, weak: 0,
    draw: shuffle([...G.deck]), hand: [], discard: [], exhaust: [],
    log: node.type === 'boss' ? 'The Ashen King rises from his throne of cinders.'
      : node.type === 'elite' ? 'Something old and furious blocks the way.'
      : 'Ash stirs. Read their intent, then strike.',
  };
  if (hasRelic('energyCore')) G.combat.energy += 1;
  drawCards(5 + (hasRelic('ashCloak') ? 1 : 0));
  G.screen = 'combat';
  G.selected = null;
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}

const enemyCenter = (i, n) => (n === 1 ? [68] : n === 2 ? [57, 80] : [50, 68, 86])[i];

function floater(text, xPct, yPct = 36, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${xPct}%`; el.style.top = `${yPct}%`;
  $fx.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}
function flash(selector) {
  requestAnimationFrame(() => document.querySelector(selector)?.classList.add('hit'));
}

function damageEnemy(e, amount) {
  if (e.hp <= 0) return;
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp = Math.max(0, e.hp - dmg);
  G.stats.damage += dmg;
  const x = enemyCenter(e.idx, G.combat.enemies.length);
  floater(blocked && !dmg ? `Blocked ${blocked}` : `-${dmg}`, x, 34, blocked && !dmg ? 'block' : '');
  if (dmg > 0) { sfx.hit(); flash(`[data-enemy="${e.idx}"]`); }
  else sfx.block();
}

function damageHero(amount, source) {
  let dmg = amount;
  if (G.combat.weak > 0 && source?.weakApplied) dmg = Math.floor(dmg * 0.75);
  if (G.combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(G.combat.block, dmg);
  G.combat.block -= blocked; dmg -= blocked;
  G.hp = Math.max(0, G.hp - dmg);
  floater(blocked && !dmg ? `Blocked ${blocked}` : `-${dmg}`, 16, 34, blocked && !dmg ? 'block' : 'hurt');
  if (dmg > 0) { sfx.hurt(); flash('.fighter.hero'); }
  else sfx.block();
  if (G.combat.thorns > 0 && source && source.hp > 0 && amount > 0) {
    source.hp = Math.max(0, source.hp - G.combat.thorns);
    floater(`Thorns -${G.combat.thorns}`, enemyCenter(source.idx, G.combat.enemies.length), 46, 'info');
  }
}

async function playCard(uid, targetIdx = null) {
  const c = G.combat;
  if (!c || G.busy) return;
  const handIdx = c.hand.findIndex((card) => card.uid === uid);
  if (handIdx < 0) return;
  const card = c.hand[handIdx];
  const s = cardStats(card);
  if (s.cost > c.energy) { toast(`Not enough Energy — ${s.name} costs ${s.cost}.`); sfx.error(); return; }
  const living = c.enemies.filter((e) => e.hp > 0);
  if (s.target === 'enemy' && targetIdx === null) {
    if (living.length === 1) targetIdx = living[0].idx;
    else { G.selected = G.selected === uid ? null : uid; sfx.select(); render(); return; }
  }
  G.selected = null;
  G.busy = true;
  c.energy -= s.cost;
  c.hand.splice(handIdx, 1);
  G.stats.cards++;
  sfx.play();
  if (s.selfDmg) { G.hp = Math.max(1, G.hp - s.selfDmg); floater(`-${s.selfDmg}`, 16, 40, 'hurt'); }
  if (s.block) { c.block += s.block; floater(`+${s.block} Block`, 16, 44, 'block'); sfx.block(); }
  if (s.strength) { c.strength += s.strength; floater(`+${s.strength} Strength`, 16, 44, 'info'); }
  if (s.thorns) { c.thorns += s.thorns; floater(`+${s.thorns} Thorns`, 16, 44, 'info'); }
  if (s.heal) { const h = Math.min(s.heal, G.maxHp - G.hp); G.hp += h; floater(`+${h} HP`, 16, 44, 'heal'); sfx.heal(); }
  if (s.energy) { c.energy += s.energy; floater(`+${s.energy} Energy`, 24, 72, 'info'); }
  const targets = s.aoe ? living : s.target === 'enemy' ? [c.enemies[targetIdx]] : [];
  for (const e of targets) {
    if (!e || e.hp <= 0) continue;
    if (s.dmg) {
      const per = s.dmg + c.strength + (hasRelic('warDrum') ? 1 : 0);
      const weakened = c.weak > 0 ? Math.floor(per * 0.75) : per;
      for (let h = 0; h < (s.hits || 1); h++) { damageEnemy(e, weakened); render(); await sleep(170); }
    }
    if (s.vuln) e.vuln += s.vuln;
    if (s.weak) e.weak += s.weak;
    if (s.poison) e.poison += s.poison;
  }
  if (s.draw) { drawCards(s.draw); sfx.draw(); }
  if (s.type !== 'Power') (s.exhaust ? c.exhaust : c.discard).push(card);
  c.log = `You play ${s.name}${card.up ? '+' : ''}.`;
  G.busy = false;
  render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c) return false;
  if (G.hp <= 0) { G.screen = 'defeat'; sfx.die(); render(); return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    const node = c.node;
    G.stats.battles++;
    if (node.type === 'elite') G.stats.elites++;
    if (hasRelic('bloodVial')) G.hp = Math.min(G.maxHp, G.hp + 3);
    if (node.type === 'boss') { G.screen = 'victory'; sfx.win(); render(); return true; }
    const gold = gainGold(node.type === 'elite' ? ri(38, 55) : ri(14, 28));
    const relic = node.type === 'elite' ? randomRelic() : null;
    let potion = null;
    if ((G.rng() < 0.35 || (node.type === 'elite' && hasRelic('soulJar'))) && G.potions.length < 3) {
      potion = pick(Object.keys(POTIONS));
      G.potions.push(potion);
    }
    G.reward = { gold, relic, potion, choices: draftChoices(3, node.type === 'elite' ? 0.14 : 0), elite: node.type === 'elite' };
    G.screen = 'reward';
    sfx.coin();
    render();
    return true;
  }
  return false;
}

async function endTurn() {
  const c = G.combat;
  if (!c || G.busy) return;
  G.busy = true; G.selected = null;
  c.discard.push(...c.hand); c.hand = [];
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  c.log = 'The enemy acts on its intent…';
  render();
  await sleep(420);
  for (const e of c.enemies) {
    if (e.hp <= 0 || G.hp <= 0) continue;
    e.block = 0;
    if (e.poison > 0) {
      e.hp = Math.max(0, e.hp - e.poison);
      floater(`Poison -${e.poison}`, enemyCenter(e.idx, c.enemies.length), 34, 'heal');
      e.poison--;
      render(); await sleep(380);
      if (e.hp <= 0) continue;
    }
    const move = e.moves[e.moveIdx % e.moves.length];
    e.moveIdx++;
    const x = enemyCenter(e.idx, c.enemies.length);
    if (move.kind === 'attack' || move.kind === 'drain') {
      let dmg = move.dmg + e.strength;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) {
        damageHero(dmg, e);
        render(); await sleep(300);
        if (G.hp <= 0) break;
      }
      if (move.kind === 'drain' && e.hp > 0) {
        e.hp = Math.min(e.maxHp, e.hp + move.heal);
        floater(`+${move.heal} HP`, x, 44, 'heal');
      }
    } else if (move.kind === 'defend') {
      e.block += move.block;
      floater(`+${move.block} Block`, x, 44, 'block'); sfx.block();
    } else if (move.kind === 'buff') {
      e.strength += move.strength;
      floater(`+${move.strength} Strength`, x, 44, 'info');
    } else if (move.kind === 'debuff') {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      floater(move.label || 'Debuffed!', 16, 44, 'hurt'); sfx.error();
    }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    render();
    await sleep(340);
  }
  G.busy = false;
  if (checkCombatEnd()) return;
  c.turn++; G.stats.turns++;
  c.block = 0;
  c.energy = 3;
  drawCards(5);
  c.log = `Turn ${c.turn}. Their intent is shown — plan around it.`;
  sfx.turn();
  render();
}

function usePotion(i) {
  const c = G.combat;
  if (!c || G.busy || !G.potions[i]) return;
  const [p] = G.potions.splice(i, 1);
  if (p === 'fire') {
    const living = c.enemies.filter((e) => e.hp > 0);
    if (living.length) damageEnemy(pick(living), 14);
  } else if (p === 'heal') { const h = Math.min(14, G.maxHp - G.hp); G.hp += h; floater(`+${h} HP`, 16, 44, 'heal'); sfx.heal(); }
  else if (p === 'energy') { c.energy += 2; floater('+2 Energy', 24, 72, 'info'); }
  else if (p === 'block') { c.block += 14; floater('+14 Block', 16, 44, 'block'); sfx.block(); }
  toast(`${POTIONS[p].name} used.`);
  render();
  checkCombatEnd();
}

// ---------------- rooms ----------------
function enterNode(id) {
  const node = nodeById(id);
  if (!node || !reachableIds().includes(id) || G.busy) return;
  G.current = id;
  G.visited.add(id);
  G.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') {
    G.shop = {
      cards: draftChoices(3, 0.08).map((card) => ({
        card, price: { common: ri(45, 60), uncommon: ri(75, 95), rare: ri(140, 175) }[CARDS[card.id].rarity], sold: false,
      })),
      relic: randomRelic(), relicPrice: 150, relicSold: false,
      removePrice: 75, removed: false, potion: pick(Object.keys(POTIONS)), potionPrice: 42, potionSold: false,
    };
    G.screen = 'shop';
  } else if (node.type === 'treasure') {
    G.reward = { gold: gainGold(ri(30, 50)), relic: randomRelic(), potion: null, choices: [], treasure: true };
    G.screen = 'reward';
    sfx.coin();
  } else if (node.type === 'event') {
    G.event = pick(EVENTS);
    G.screen = 'event';
  }
  sfx.select();
  render();
}

const EVENTS = [
  {
    id: 'shrine', icon: 'flame', title: 'The Ember Shrine',
    text: 'A shrine of banked coals hums in the ash. An offering bowl waits, blackened by a hundred hopeful hands.',
    choices: [
      { label: 'Offer 40 gold', detail: 'Gain a random relic.', can: () => G.gold >= 40,
        run: () => { G.gold -= 40; gainRelic(randomRelic()); return 'The coals flare gold. Something ancient is yours.'; } },
      { label: 'Warm your hands', detail: 'Heal 14 HP.', can: () => true,
        run: () => { G.hp = Math.min(G.maxHp, G.hp + 14); sfx.heal(); return 'The warmth sinks into your bones.'; } },
      { label: 'Walk on', detail: 'Nothing happens.', can: () => true, run: () => 'The shrine dims behind you.' },
    ],
  },
  {
    id: 'forge', icon: 'hammer', title: 'The Abandoned Forge',
    text: 'Bellows still breathe on their own. One card could be tempered here — or the forge could take its price in blood.',
    choices: [
      { label: 'Temper a card', detail: 'Upgrade a random card in your deck.', can: () => G.deck.some((c) => !c.up),
        run: () => { const c = pick(G.deck.filter((x) => !x.up)); c.up = true; return `${CARDS[c.id].name} comes out of the fire sharper.`; } },
      { label: 'Blood for steel', detail: 'Lose 8 HP, gain a rare card.', can: () => G.hp > 8,
        run: () => { G.hp -= 8; const rare = pick(Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare')); G.deck.push(inst(rare)); return `The forge drinks, and gives you ${CARDS[rare].name}.`; } },
      { label: 'Walk on', detail: 'Nothing happens.', can: () => true, run: () => 'The bellows sigh as you leave.' },
    ],
  },
  {
    id: 'gambler', icon: 'coin', title: 'The Ash Gambler',
    text: 'A figure in a soot-grey veil shuffles three cups on a flat stone. “Double or dust, little hand?”',
    choices: [
      { label: 'Bet 50 gold', detail: '50%: win 110 gold. Else lose the bet.', can: () => G.gold >= 50,
        run: () => { G.gold -= 50; if (G.rng() < 0.5) { gainGold(110); sfx.coin(); return 'The cup lifts on a pile of gold. The veil bows.'; } return 'Dust. The veil is already gone.'; } },
      { label: 'Refuse the game', detail: 'Heal 6 HP and move on.', can: () => true,
        run: () => { G.hp = Math.min(G.maxHp, G.hp + 6); return 'You keep your gold and your dignity.'; } },
    ],
  },
  {
    id: 'library', icon: 'deck', title: 'The Burnt Library',
    text: 'One shelf survived the fire. The books whisper card names in your own voice.',
    choices: [
      { label: 'Take a book', detail: 'Add a random uncommon card to your deck.', can: () => true,
        run: () => { const id = pick(Object.keys(CARDS).filter((x) => CARDS[x].rarity === 'uncommon')); G.deck.push(inst(id)); return `You learn ${CARDS[id].name}.`; } },
      { label: 'Burn a page', detail: 'Remove a random starter card from your deck.', can: () => G.deck.some((c) => CARDS[c.id].rarity === 'starter'),
        run: () => { const starters = G.deck.filter((c) => CARDS[c.id].rarity === 'starter'); const c = pick(starters); G.deck = G.deck.filter((x) => x.uid !== c.uid); return `${CARDS[c.id].name} curls into ash. Your deck is leaner.`; } },
      { label: 'Walk on', detail: 'Nothing happens.', can: () => true, run: () => 'The whispering fades.' },
    ],
  },
];

// ---------------- rendering ----------------
function cardHTML(card, { big = false, action = '', extra = '' } = {}) {
  const s = cardStats(card);
  const c = G.combat;
  const unaffordable = c && G.screen === 'combat' && s.cost > c.energy && action === 'card';
  return `<button class="card ${big ? 'big' : ''} ${unaffordable ? 'unaffordable' : ''} ${extra}"
    style="--rar:${RARITY_COLOR[s.rarity]}" ${action ? `data-action="${action}" data-uid="${card.uid}"` : ''}
    title="${s.name}${card.up ? '+' : ''} — ${cardText(card)}">
    <span class="cost">${s.cost}</span>
    <span class="cname">${s.name}${card.up ? ' <span class="upmark">+</span>' : ''}</span>
    <span class="cart">${icon(s.art, big ? 62 : 46)}</span>
    <span class="ctype">${s.type} · ${s.rarity}</span>
    <span class="ctext">${cardText(card)}</span>
  </button>`;
}

function chipsHTML(o, isHero) {
  const chips = [];
  if (o.block > 0) chips.push(`<span class="chip block">${icon('shield', 14)} ${o.block} Block</span>`);
  if (o.strength > 0) chips.push(`<span class="chip good">${icon('arrowUp', 14)} ${o.strength} Strength</span>`);
  if (isHero && o.thorns > 0) chips.push(`<span class="chip good">${icon('thorns', 14)} ${o.thorns} Thorns</span>`);
  if (o.vuln > 0) chips.push(`<span class="chip bad">${icon('vuln', 14)} ${o.vuln} Vulnerable</span>`);
  if (o.weak > 0) chips.push(`<span class="chip bad">${icon('weak', 14)} ${o.weak} Weak</span>`);
  if (!isHero && o.poison > 0) chips.push(`<span class="chip bad">${icon('poison', 14)} ${o.poison} Poison</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function topbarHTML() {
  const row = G.current ? nodeById(G.current).row + 1 : 0;
  return `<div class="topbar">
    <div class="logo">CINDERHAND<small>THE ASHEN CLIMB</small></div>
    <div class="stat">${icon('heart', 19, '#e0524d')}
      <span class="hpbar"><i style="width:${(100 * G.hp) / G.maxHp}%"></i><b>${G.hp} / ${G.maxHp}</b></span></div>
    <div class="stat">${icon('gold', 19, '#e8b84b')} <b>${G.gold}</b></div>
    <div class="stat"><span class="lab">Room</span> <b>${row} / 9</b></div>
    <div class="relics">${G.relics.map((id) => `<span class="relic" title="${RELICS[id].name} — ${RELICS[id].text}">${icon(RELICS[id].icon, 18)}</span>`).join('')}</div>
    <div class="potions">${[0, 1, 2].map((i) => G.potions[i]
      ? `<button class="potion" data-action="potion" data-i="${i}" title="${POTIONS[G.potions[i]].name} — ${POTIONS[G.potions[i]].text}">${icon('flask', 19)}</button>`
      : '<span class="potion empty"></span>').join('')}</div>
    <div class="topbtns">
      <button class="tbtn" data-action="viewDeck">${icon('deck', 16)} Deck ${G.deck.length}</button>
      <button class="tbtn" data-action="viewMap">${icon('map', 16)} Map</button>
      <button class="tbtn" data-action="sound" title="Toggle sound (M)">${icon('sound', 16)} ${isMuted() ? 'Off' : 'On'}</button>
    </div>
  </div>`;
}

function combatHTML() {
  const c = G.combat;
  const n = c.enemies.length;
  const enemies = c.enemies.map((e) => {
    const move = e.moves[e.moveIdx % e.moves.length];
    const targetable = G.selected !== null && e.hp > 0;
    return `<div class="fighter enemy ${e.kind === 'ashenKing' ? 'boss' : ''} ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
      data-enemy="${e.idx}" data-action="enemy" data-i="${e.idx}"
      style="left:${enemyCenter(e.idx, n)}%;margin-left:${e.kind === 'ashenKing' ? -150 : -107}px">
      ${e.hp > 0 ? `<div class="intent ${move.kind}">${icon(intentIcon(move), 19)} ${intentText(move, e.strength)}</div>` : ''}
      ${enemyArt(e.art)}
      <div class="nameplate"><div class="nm">${e.name}</div>
        <div class="minihp"><i style="width:${(100 * e.hp) / e.maxHp}%"></i><b>${e.hp} / ${e.maxHp}</b></div>
        ${chipsHTML(e, false)}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const off = i - (c.hand.length - 1) / 2;
    const html = cardHTML(card, { action: 'card', extra: G.selected === card.uid ? 'selected' : '' });
    return html.replace('style="--rar:', `style="transform:rotate(${off * 4.2}deg) translateY(${Math.abs(off) * 8}px);z-index:${i + 1};--rar:`);
  }).join('');
  const sel = G.selected !== null ? c.hand.find((x) => x.uid === G.selected) : null;
  return `${topbarHTML()}<div class="scene">${backdrop()}<div class="floorfade"></div>
    <div class="turnbanner">Turn ${c.turn} — ${c.node.type === 'boss' ? 'The Ashen King' : NODE_META[c.node.type].label}
      <small>${c.log}</small></div>
    <div class="fighter hero">${heroArt()}
      <div class="nameplate"><div class="nm">The Cinderhand</div>
        <div class="minihp"><i style="width:${(100 * G.hp) / G.maxHp}%"></i><b>${G.hp} / ${G.maxHp}</b></div>
        ${chipsHTML(c, true)}</div>
    </div>
    ${enemies}
    ${sel ? `<div class="hintline">Choose a target for ${cardStats(sel).name} — or click the card again to cancel</div>` : ''}
    <div class="handwrap">
      <button class="pile draw" data-action="viewDeck" title="Your deck"><span><b>${c.draw.length}</b><span>Draw pile</span></span></button>
      <div class="energyorb" title="Energy: spend it on cards, refills each turn"><span><b>${c.energy}</b><span>ENERGY</span></span></div>
      <div class="hand">${hand}</div>
      <button class="endturn" data-action="endTurn" ${G.busy ? 'disabled' : ''}>End Turn ▸</button>
      <div class="pile discard"><span><b>${c.discard.length}</b><span>Discard</span></span></div>
    </div>
  </div>`;
}

function mapBoardHTML(interactive = true) {
  const reach = interactive ? reachableIds() : [];
  const edges = G.map.flatMap((node) => node.edges.map((to) => {
    const t = nodeById(to);
    const walked = G.visited.has(node.id) && G.visited.has(to);
    const open = reach.includes(to) && (G.current === node.id || !G.current);
    return `<line x1="${node.x * 100}%" y1="${node.y * 100}%" x2="${t.x * 100}%" y2="${t.y * 100}%"
      stroke="${walked ? '#e8b84b' : open ? '#ff9a3c' : 'rgba(201,180,143,.34)'}"
      stroke-width="${walked || open ? 3.4 : 2}" stroke-dasharray="${walked ? '0' : '6 7'}" stroke-linecap="round"/>`;
  })).join('');
  const nodes = G.map.map((node) => {
    const meta = NODE_META[node.type];
    const cls = [
      G.visited.has(node.id) ? 'visited' : '',
      G.current === node.id ? 'current' : '',
      reach.includes(node.id) ? 'reachable' : '',
      !G.visited.has(node.id) && !reach.includes(node.id) ? 'locked' : '',
      node.type === 'boss' ? 'boss' : '',
    ].join(' ');
    return `<button class="mapnode ${cls}" style="left:${node.x * 100}%;top:${node.y * 100}%"
      ${reach.includes(node.id) ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="${meta.label} — room ${node.row + 1}">${icon(meta.icon, node.type === 'boss' ? 36 : 27)}
      <small>${meta.label}</small></button>`;
  }).join('');
  return `<div class="mapboard"><svg class="edges">${edges}</svg>${nodes}
    <div class="maphead"><h2>THE ASHEN CLIMB</h2>
    <p>${G.current ? 'Choose your next room — glowing doors are open to you.' : 'Nine rooms to the Ashen King. Choose where your climb begins.'}</p></div>
  </div>`;
}

function mapHTML() {
  const counts = {};
  for (const c of G.deck) counts[c.id + (c.up ? '+' : '')] = (counts[c.id + (c.up ? '+' : '')] || 0) + 1;
  const deckList = Object.entries(counts)
    .map(([key, n]) => `<div><b>${CARDS[key.replace('+', '')].name}${key.endsWith('+') ? '+' : ''}</b> × ${n}</div>`).join('');
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="mapwrap">
    ${mapBoardHTML(true)}
    <div class="mapside">
      <div class="sidepanel"><h3>Rooms</h3>
        ${Object.values(NODE_META).map((m) => `<div class="legendrow">${icon(m.icon, 19)} ${m.label}</div>`).join('')}
      </div>
      <div class="sidepanel"><h3>Your deck · ${G.deck.length} cards</h3><div class="decklist">${deckList}</div></div>
      <div class="sidepanel"><h3>The climb</h3>
        <div class="decklist">Seed <b>${G.seed}</b> · Battles won <b>${G.stats.battles}</b><br>
        Draft after every fight. Elites drop relics. Rest before the King.</div></div>
    </div>
  </div></div>`;
}

function rewardHTML() {
  const r = G.reward;
  const bits = [`<span class="chip good">${icon('gold', 16)} +${r.gold} gold</span>`];
  if (r.relic) bits.push(`<span class="chip good">${icon(RELICS[r.relic].icon, 16)} ${RELICS[r.relic].name}</span>`);
  if (r.potion) bits.push(`<span class="chip good">${icon('flask', 16)} ${POTIONS[r.potion].name}</span>`);
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="centercol">
    <h2 class="screenhead">${r.treasure ? 'TREASURE!' : r.elite ? 'ELITE SLAIN!' : 'VICTORY!'}</h2>
    <div class="rewardline">${bits.join('')}</div>
    ${r.relic ? `<p class="blurb"><b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}</p>` : ''}
    ${r.choices.length ? `<p class="blurb">Draft one card into your deck (${G.deck.length} cards) — or skip to keep it lean.</p>
    <div class="choices">${r.choices.map((card) => cardHTML(card, { big: true, action: 'rewardCard', extra: 'pickable' })).join('')}</div>
    <button class="ghostbtn" data-action="skipReward">Skip — take no card</button>`
    : `<button class="bigbtn" data-action="claimReward">Claim and climb on ▸</button>`}
  </div></div>`;
}

function restHTML() {
  const heal = Math.floor(G.maxHp * 0.3);
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="centercol">
    <h2 class="screenhead">${icon('camp', 34, '#ff9a3c')} CAMPFIRE</h2>
    <p class="blurb">Embers, a flat stone, a moment where the ash is only ash. The King can wait one breath.</p>
    <div class="choices">
      <button class="choice" data-action="restHeal">${icon('heart', 40)}<h3>Rest</h3>
        <p>Heal ${heal} HP (30% of max). You are at ${G.hp} / ${G.maxHp}.</p></button>
      <button class="choice" data-action="restUpgrade">${icon('hammer', 40)}<h3>Smith</h3>
        <p>Upgrade one card in your deck, permanently. Upgraded cards hit harder for the same Energy.</p></button>
    </div>
  </div></div>`;
}

function shopHTML() {
  const s = G.shop;
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="centercol">
    <h2 class="screenhead">${icon('shop', 34, '#ff9a3c')} THE ASH MERCHANT</h2>
    <p class="blurb">“Cards, relics, and forgetting — all fairly priced.” You carry <b>${G.gold} gold</b>.</p>
    <div class="shoprow">
      ${s.cards.map((item, i) => `<div class="${item.sold ? 'soldout' : ''}">
        ${cardHTML(item.card, { big: true, action: 'shopCard', extra: 'pickable' }).replace('data-uid', `data-i="${i}" data-uid`)}
        <div class="pricetag">${icon('gold', 16, '#e8b84b')} ${item.sold ? 'SOLD' : item.price}</div></div>`).join('')}
      <div class="choices" style="flex-direction:column;gap:12px">
        ${s.relic ? `<button class="choice ${s.relicSold ? 'soldout' : ''}" data-action="shopRelic" style="width:230px;padding:14px">
          ${icon(RELICS[s.relic].icon, 32)}<h3>${RELICS[s.relic].name}</h3><p>${RELICS[s.relic].text}</p>
          <div class="pricetag">${icon('gold', 15, '#e8b84b')} ${s.relicSold ? 'SOLD' : s.relicPrice}</div></button>` : ''}
        <button class="choice ${s.potionSold ? 'soldout' : ''}" data-action="shopPotion" style="width:230px;padding:14px">
          ${icon('flask', 32)}<h3>${POTIONS[s.potion].name}</h3><p>${POTIONS[s.potion].text}</p>
          <div class="pricetag">${icon('gold', 15, '#e8b84b')} ${s.potionSold ? 'SOLD' : s.potionPrice}</div></button>
        <button class="choice ${s.removed ? 'soldout' : ''}" data-action="shopRemove" style="width:230px;padding:14px">
          ${icon('smoke', 32)}<h3>Forget a card</h3><p>Remove one card from your deck forever.</p>
          <div class="pricetag">${icon('gold', 15, '#e8b84b')} ${s.removed ? 'DONE' : s.removePrice}</div></button>
      </div>
    </div>
    <button class="bigbtn" data-action="leaveRoom">Leave the shop ▸</button>
  </div></div>`;
}

function eventHTML() {
  const ev = G.event;
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="centercol">
    <h2 class="screenhead">${icon(ev.icon, 34, '#ff9a3c')} ${ev.title.toUpperCase()}</h2>
    <div class="panel" style="text-align:center"><p class="blurb" style="text-shadow:none">${ev.text}</p>
    ${G.message ? `<p class="blurb" style="color:var(--ember2);margin-top:14px;text-shadow:none">${G.message}</p>` : ''}</div>
    ${G.message
      ? '<button class="bigbtn" data-action="leaveRoom">Climb on ▸</button>'
      : `<div class="choices">${ev.choices.map((ch, i) => `<button class="choice" data-action="eventChoice" data-i="${i}"
          ${ch.can() ? '' : 'disabled style="opacity:.45"'}><h3>${ch.label}</h3><p>${ch.detail}</p></button>`).join('')}</div>`}
  </div></div>`;
}

function endHTML(won) {
  const mins = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  const score = G.stats.battles * 100 + G.stats.elites * 150 + G.hp * 4 + G.deck.length * 6;
  const grade = !won ? '—' : score > 1500 ? 'S' : score > 1200 ? 'A' : score > 950 ? 'B' : 'C';
  return `${topbarHTML()}<div class="screen">${backdrop()}<div class="centercol">
    <h2 class="screenhead" style="font-size:52px">${won ? 'THE KING IS ASH' : 'THE ASH CLAIMS YOU'}</h2>
    <p class="blurb">${won
      ? 'The crown cools. Somewhere below, the first green thing in a hundred years pushes through the ash. Your deck did that.'
      : `You fell in room ${(G.current ? nodeById(G.current).row + 1 : 1)} of 9. The climb remembers — draft leaner, block the big intents, and go again.`}</p>
    ${won ? `<div class="grade">${grade}</div>` : ''}
    <div class="panel"><div class="statsgrid">
      <span>Battles won</span><b>${G.stats.battles}</b>
      <span>Elites slain</span><b>${G.stats.elites}</b>
      <span>Cards played</span><b>${G.stats.cards}</b>
      <span>Damage dealt</span><b>${G.stats.damage}</b>
      <span>Final deck</span><b>${G.deck.length} cards</b>
      <span>Relics</span><b>${G.relics.length}</b>
      <span>Time</span><b>${mins} min</b>
      <span>Seed</span><b>${G.seed}</b>
    </div></div>
    <div style="display:flex;gap:14px">
      <button class="bigbtn" data-action="again">New climb ▸</button>
      <button class="ghostbtn" data-action="viewDeck">Inspect final deck</button>
    </div>
  </div></div>`;
}

function titleHTML() {
  const fan = ['execution', 'phoenix', 'meteor', 'aegis', 'dragonFang']
    .map((id, i) => cardHTML(inst(id, i === 2), {})
      .replace('style="--rar:', `style="transform:rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 13}px);--rar:`)).join('');
  return `<div class="screen" style="inset:0">${backdrop()}<div class="centercol">
    <div><h1 class="title">CINDERHAND</h1><div class="subtitle">A roguelike deckbuilder · The Ashen Climb</div></div>
    <div class="fanrow">${fan}</div>
    <p class="blurb">Nine rooms of ash between you and the Ashen King. Fight with a hand of cards and
      <b>3 Energy</b> a turn, read every enemy's <b>intent</b> before you commit, draft a stronger
      deck after each battle, and choose your path room by room.</p>
    <div style="display:flex;gap:14px;align-items:center">
      <button class="bigbtn" data-action="begin">Begin the climb ▸</button>
      <button class="ghostbtn" data-action="how">How to play</button>
    </div>
    <p class="blurb" style="font-size:13.5px;color:var(--dim)">Mouse + keyboard · seed ${G.seed} · every run different · no network, all art in code</p>
  </div></div>`;
}

function modalHTML() {
  if (!G.modal) return '';
  const m = G.modal;
  if (m === 'how') return `<div class="modalback" data-action="closeModal"><div class="modal" style="max-width:640px">
    <h2>HOW TO PLAY</h2><div class="helplist">
    <p>${icon('sword', 17, '#ff9a3c')} <b>Fight:</b> each turn you draw 5 cards and get <b>3 Energy</b>. Click a card to play it; targeted cards then ask for an enemy. <span class="kbd">1</span>–<span class="kbd">9</span> play by position, <span class="kbd">Space</span> ends the turn.</p>
    <p>${icon('eye', 17, '#ff9a3c')} <b>Intent:</b> the bubble above each enemy is exactly what it will do next — attack, defend, buff or hex. Block the big hits, race the buffs.</p>
    <p>${icon('deck', 17, '#ff9a3c')} <b>Build:</b> after every battle draft 1 of 3 cards (or skip). Vulnerable takes +50% damage, Weak deals −25%, Poison ticks each turn, Strength adds to every hit.</p>
    <p>${icon('map', 17, '#ff9a3c')} <b>Climb:</b> pick your route on the room map — elites drop relics, campfires heal or upgrade, shops sell cards and forgetting, mysteries gamble. Room 9 is the Ashen King.</p>
    <p>${icon('flask', 17, '#ff9a3c')} <b>Potions</b> in the top bar are free to use any time in combat. <span class="kbd">M</span> toggles sound.</p>
    </div><p style="text-align:center;margin-top:16px"><button class="bigbtn" data-action="closeModal">Got it</button></p></div></div>`;
  if (m === 'deck' || m === 'upgrade' || m === 'remove') {
    const title = m === 'deck' ? `YOUR DECK · ${G.deck.length} CARDS`
      : m === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE' : 'CHOOSE A CARD TO FORGET';
    const cards = [...G.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    return `<div class="modalback"><div class="modal"><h2>${title}</h2>
      <p class="sub">${m === 'deck' ? 'Your whole deck, cheapest first. In combat it shuffles into your draw pile.'
        : m === 'upgrade' ? 'Upgraded cards keep their cost and hit harder, forever.' : 'A leaner deck draws its best cards more often.'}</p>
      <div class="cardgrid">${cards.map((card) => cardHTML(card, {
        action: m === 'deck' ? '' : m === 'upgrade' ? 'upgradePick' : 'removePick',
        extra: m !== 'deck' && m === 'upgrade' && card.up ? 'soldout' : 'pickable',
      })).join('')}</div>
      <p style="text-align:center;margin-top:18px"><button class="ghostbtn" data-action="closeModal">${m === 'deck' ? 'Close' : 'Cancel'}</button></p>
    </div></div>`;
  }
  if (m === 'map') return `<div class="modalback"><div class="modal" style="width:860px;height:640px;display:flex;flex-direction:column">
    ${mapBoardHTML(false)}
    <p style="text-align:center;margin-top:14px"><button class="ghostbtn" data-action="closeModal">Close map</button></p></div></div>`;
  return '';
}

function render() {
  const screens = {
    title: titleHTML, map: mapHTML, combat: combatHTML, reward: rewardHTML,
    rest: restHTML, shop: shopHTML, event: eventHTML,
    victory: () => endHTML(true), defeat: () => endHTML(false),
  };
  $app.innerHTML = (screens[G.screen] || mapHTML)() + modalHTML();
}

// ---------------- actions ----------------
function claimRelicFromReward() {
  if (G.reward?.relic) { const id = G.reward.relic; G.reward.relic = null; gainRelic(id); }
}
const ACTIONS = {
  begin: () => { G.screen = 'map'; sfx.turn(); render(); },
  how: () => { G.modal = 'how'; render(); },
  closeModal: () => { G.modal = null; render(); },
  viewDeck: () => { G.modal = 'deck'; render(); },
  viewMap: () => { if (G.screen === 'map') return; G.modal = 'map'; render(); },
  sound: () => { setMuted(!isMuted()); render(); },
  node: (el) => enterNode(el.dataset.id),
  card: (el) => playCard(Number(el.dataset.uid)),
  enemy: (el) => { if (G.selected !== null) playCard(G.selected, Number(el.dataset.i)); },
  endTurn: () => endTurn(),
  potion: (el) => usePotion(Number(el.dataset.i)),
  rewardCard: (el) => {
    const card = G.reward.choices.find((c) => c.uid === Number(el.dataset.uid));
    if (card) { G.deck.push(card); toast(`${CARDS[card.id].name}${card.up ? '+' : ''} added to your deck (${G.deck.length} cards).`); sfx.draw(); }
    claimRelicFromReward();
    G.reward = null; G.screen = 'map'; render();
  },
  skipReward: () => { claimRelicFromReward(); G.reward = null; G.screen = 'map'; render(); },
  claimReward: () => { claimRelicFromReward(); G.reward = null; G.screen = 'map'; render(); },
  restHeal: () => {
    const h = Math.min(Math.floor(G.maxHp * 0.3), G.maxHp - G.hp);
    G.hp += h; toast(`You rest and heal ${h} HP.`); sfx.heal();
    G.screen = 'map'; render();
  },
  restUpgrade: () => { G.modal = 'upgrade'; render(); },
  upgradePick: (el) => {
    const card = G.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card && !card.up) { card.up = true; toast(`${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`); sfx.coin(); }
    G.modal = null; G.screen = 'map'; render();
  },
  shopCard: (el) => {
    const item = G.shop.cards[Number(el.dataset.i)];
    if (!item || item.sold) return;
    if (G.gold < item.price) { toast(`Not enough gold — that card is ${item.price}.`); sfx.error(); return; }
    G.gold -= item.price; item.sold = true; G.deck.push(item.card);
    toast(`${CARDS[item.card.id].name} added to your deck.`); sfx.coin(); render();
  },
  shopRelic: () => {
    const s = G.shop;
    if (!s.relic || s.relicSold) return;
    if (G.gold < s.relicPrice) { toast(`Not enough gold — the relic is ${s.relicPrice}.`); sfx.error(); return; }
    G.gold -= s.relicPrice; s.relicSold = true; gainRelic(s.relic); render();
  },
  shopPotion: () => {
    const s = G.shop;
    if (s.potionSold) return;
    if (G.potions.length >= 3) { toast('Your potion belt is full (3).'); sfx.error(); return; }
    if (G.gold < s.potionPrice) { toast(`Not enough gold — the potion is ${s.potionPrice}.`); sfx.error(); return; }
    G.gold -= s.potionPrice; s.potionSold = true; G.potions.push(s.potion);
    toast(`${POTIONS[s.potion].name} on your belt.`); sfx.coin(); render();
  },
  shopRemove: () => {
    if (G.shop.removed) return;
    if (G.gold < G.shop.removePrice) { toast(`Not enough gold — forgetting costs ${G.shop.removePrice}.`); sfx.error(); return; }
    G.modal = 'remove'; render();
  },
  removePick: (el) => {
    const card = G.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card) {
      G.deck = G.deck.filter((c) => c.uid !== card.uid);
      G.gold -= G.shop.removePrice; G.shop.removed = true;
      toast(`${CARDS[card.id].name} forgotten. Deck: ${G.deck.length} cards.`); sfx.coin();
    }
    G.modal = null; render();
  },
  eventChoice: (el) => {
    const ch = G.event.choices[Number(el.dataset.i)];
    if (ch && ch.can()) { G.message = ch.run(); render(); }
  },
  leaveRoom: () => { G.message = ''; G.screen = 'map'; render(); },
  again: () => { newRun((Math.random() * 1e9) | 0); G.screen = 'map'; render(); },
};
$app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  if (el.classList.contains('modalback') && ev.target !== el) return;
  ACTIONS[el.dataset.action]?.(el, ev);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') { setMuted(!isMuted()); render(); return; }
  if (ev.key === 'Escape') { G.modal = null; G.selected = null; render(); return; }
  if (G.screen !== 'combat' || G.modal) return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); endTurn(); }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9 && G.combat.hand[n - 1]) playCard(G.combat.hand[n - 1].uid);
});

// Drifting embers over every scene.
(function embers() {
  const cv = document.getElementById('embers');
  const ctx = cv.getContext('2d');
  let W, H;
  const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const parts = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2,
    vy: 0.00035 + Math.random() * 0.0009, vx: (Math.random() - 0.5) * 0.0004,
    a: 0.25 + Math.random() * 0.65, ph: Math.random() * 6.28,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.vy; p.x += p.vx + Math.sin(t / 900 + p.ph) * 0.00025;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, 6.29);
      ctx.fillStyle = `rgba(255,${150 + Math.floor(60 * Math.sin(t / 500 + p.ph))},60,${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
})();

// ---------------- staged screenshot scenes ----------------
// ?shot= scenes are real game states, arranged deterministically so the
// entry screenshots are reproducible: mid-combat, the room map, the
// post-elite draft, and the Ashen King.
function stageShot(name) {
  const give = (ids) => ids.forEach((id) => G.deck.push(inst(id.replace('+', ''), id.endsWith('+'))));
  const walkTo = (row) => {
    let node = G.map.find((n) => n.row === 0);
    G.visited.add(node.id); G.current = node.id;
    while (nodeById(G.current).row < row) {
      const next = nodeById(nodeById(G.current).edges[0]);
      G.current = next.id; G.visited.add(next.id);
    }
  };
  if (name === 'map') {
    give(['twinFangs', 'venom', 'brace', 'flurry', 'rally']);
    G.relics = ['ironLantern', 'luckyCoin'];
    G.gold = 164; G.hp = 54; G.stats.battles = 3;
    walkTo(3);
    G.screen = 'map';
  } else if (name === 'reward') {
    give(['twinFangs', 'venom', 'brace', 'flurry']);
    G.relics = ['ironLantern'];
    G.gold = 187; G.hp = 47; G.stats.battles = 5; G.stats.elites = 1;
    walkTo(5);
    G.reward = {
      gold: 46, relic: 'thornCrown', potion: 'heal', elite: true,
      choices: [inst('execution'), inst('phoenix'), inst('aegis', true)],
    };
    G.screen = 'reward';
  } else if (name === 'boss' || name === 'combat') {
    const boss = name === 'boss';
    give(['twinFangs', 'venom', 'flurry', 'rally', 'immolate', 'execution+', 'aegis', 'meteor', 'phoenix', 'bulwark']);
    G.relics = boss ? ['ironLantern', 'whetstone', 'ashCloak', 'thornCrown', 'warDrum'] : ['ironLantern', 'whetstone', 'ashCloak'];
    G.potions = ['fire', 'heal', 'energy'];
    G.gold = boss ? 231 : 142;
    G.maxHp = 84; G.hp = boss ? 41 : 57;
    G.stats.battles = boss ? 8 : 4;
    walkTo(boss ? 8 : 4);
    const node = nodeById(G.current);
    node.type = boss ? 'boss' : 'battle';
    startCombat(node);
    const c = G.combat;
    if (boss) {
      c.enemies[0].hp = 96; c.enemies[0].strength = 3; c.enemies[0].vuln = 2; c.enemies[0].poison = 5;
      c.enemies[0].moveIdx = 4; // the 20-damage decree turn
      c.turn = 5; c.block = 14; c.strength = 3; c.thorns = 2;
      c.hand = [inst('execution', true), inst('aegis'), inst('flurry'), inst('guard', true), inst('meteor')];
      c.log = 'The King raises his blade for 23 — block it, or end him first.';
    } else {
      // A two-enemy fight with readable intents, whatever the seed dealt.
      c.enemies = [
        { kind: 'slagKnight', name: 'Slag Knight', art: 'knight', hp: 38, maxHp: 58, block: 0, strength: 0, vuln: 2, weak: 0, poison: 0, moveIdx: 0, moves: ENEMIES.slagKnight.moves, idx: 0 },
        { kind: 'emberWitch', name: 'Ember Witch', art: 'witch', hp: 31, maxHp: 46, block: 6, strength: 0, vuln: 0, weak: 0, poison: 4, moveIdx: 1, moves: ENEMIES.emberWitch.moves, idx: 1 },
      ];
      c.turn = 3; c.block = 8; c.strength = 1;
      c.hand = [inst('twinFangs'), inst('bash'), inst('guard', true), inst('venom'), inst('immolate')];
      c.log = 'The Knight winds up for 12; the Witch is about to strike. Spend 3 Energy wisely.';
    }
    c.energy = 3;
    c.draw = G.deck.slice(0, boss ? 7 : 9);
    c.discard = G.deck.slice(0, boss ? 8 : 5);
  } else {
    G.screen = 'title';
  }
}

// ---------------- boot ----------------
const seed = Number(params.get('seed')) || ((Math.random() * 1e9) | 0);
newRun(seed);
const shot = params.get('shot');
if (shot) stageShot(shot);
else G.screen = 'title';
render();
window.Cinderhand = { get state() { return G; }, newRun, enterNode, playCard, endTurn };
