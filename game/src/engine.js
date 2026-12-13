// Lanternfall engine: run state, the branching tower map, turn-based card combat,
// draft rewards, shops, rests and relics. Rendering lives in render.js; this file
// only mutates state and asks for a repaint through hooks.render().

import { CARDS, STARTER_DECK, DRAFT_POOL, CARD_PRICE, ENEMIES, RELICS, cardFx, cardCost, cardName } from './data.js';
import { makeRng } from './rng.js';
import { sfx } from './audio.js';

export const hooks = { render: () => {} };
let uidSeq = 1;
const nextUid = () => uidSeq++;

export let G = null;
export function getG() { return G; }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms * (G ? G.animScale : 1)));

function fx(anchor, text, cls = 'dmg') {
  const id = nextUid();
  G.fx.push({ id, anchor, text, cls, dx: G.rng.int(-26, 26) });
  setTimeout(() => { G.fx = G.fx.filter((f) => f.id !== id); hooks.render(); }, 1200 * G.animScale + 60);
}
function log(line) {
  G.log.push(line);
  if (G.log.length > 5) G.log.shift();
}
export function toast(text) {
  G.toast = { id: nextUid(), text };
  hooks.render();
  setTimeout(() => { if (G.toast && G.toast.text === text) { G.toast = null; hooks.render(); } }, 2300);
}
function banner(text) {
  G.banner = { id: nextUid(), text };
  hooks.render();
  setTimeout(() => { if (G.banner && G.banner.text === text) { G.banner = null; hooks.render(); } }, 1550 * G.animScale + 80);
}

const inst = (id, up = false) => ({ uid: nextUid(), id, up });
export const hasRelic = (id) => G.player.relics.includes(id);

// ---------------------------------------------------------------- run & map
export function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng, screen: 'map', animScale: 1,
    player: { hp: 80, maxHp: 80, gold: 60, deck: STARTER_DECK.map((id) => inst(id)), relics: [] },
    floor: 0, currentNodeId: null, visited: [], available: [],
    combat: null, reward: null, shop: null, modal: null,
    log: [], fx: [], banner: null, toast: null,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0 },
  };
  G.map = genMap(rng);
  G.available = G.map.floors[0].map((n) => n.id);
  log('The tide is rising. Climb, keeper.');
  return G;
}

function genMap(rng) {
  const counts = [2, 3, 3, 2, 3, 3, 2, 3, 2]; // floors 1..9, then the boss room
  const floors = [];
  let id = 0;
  for (let f = 0; f < 9; f++) {
    const row = [];
    for (let i = 0; i < counts[f]; i++) {
      let type = 'battle';
      if (f > 0) {
        const roll = rng.next();
        if (roll < 0.15 && f >= 2) type = 'elite';
        else if (roll < 0.28) type = 'shop';
        else if (roll < 0.43) type = 'rest';
      }
      row.push({ id: id++, floor: f + 1, col: i, cols: counts[f], type, children: [] });
    }
    floors.push(row);
  }
  // Guarantees: a shop mid-climb, a rest before the boss, at least one elite.
  const midShop = floors.slice(2, 6).flat();
  if (!midShop.some((n) => n.type === 'shop')) rng.pick(floors[3]).type = 'shop';
  floors[8][0].type = 'rest';
  if (!floors.flat().some((n) => n.type === 'elite')) rng.pick(floors[5]).type = 'elite';
  floors.push([{ id: id++, floor: 10, col: 0, cols: 1, type: 'boss', children: [] }]);

  const xOf = (n) => (n.cols === 1 ? 0.5 : 0.10 + (0.80 * n.col) / (n.cols - 1));
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const next = floors[f + 1].slice().sort((a, b) => Math.abs(xOf(a) - xOf(node)) - Math.abs(xOf(b) - xOf(node)));
      node.children.push(next[0].id);
      if (next[1] && rng.chance(0.55)) node.children.push(next[1].id);
    }
    // Every room above must be reachable from somewhere below.
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.children.includes(up.id))) {
        const nearest = floors[f].slice().sort((a, b) => Math.abs(xOf(a) - xOf(up)) - Math.abs(xOf(b) - xOf(up)))[0];
        nearest.children.push(up.id);
      }
    }
  }
  const byId = {};
  for (const row of floors) for (const n of row) byId[n.id] = n;
  return { floors, byId };
}

export function enterNode(nodeId) {
  if (!G.available.includes(nodeId)) return;
  const node = G.map.byId[nodeId];
  G.currentNodeId = nodeId;
  G.floor = node.floor;
  G.visited.push(nodeId);
  G.available = [];
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { G.screen = 'rest'; G.restDone = false; }
  hooks.render();
}

function completeNode() {
  const node = G.map.byId[G.currentNodeId];
  G.available = node ? node.children.slice() : [];
  G.screen = 'map';
  hooks.render();
}

// ---------------------------------------------------------------- combat setup
const ENCOUNTERS = [
  [['cinder-crab'], ['gloom-gull']],
  [['cinder-crab', 'gloom-gull'], ['kelp-husk'], ['lantern-moth', 'gloom-gull']],
  [['glass-eel'], ['kelp-husk', 'gloom-gull'], ['cinder-crab', 'lantern-moth']],
  [['brine-revenant'], ['glass-eel', 'lantern-moth'], ['kelp-husk', 'cinder-crab']],
  [['brine-revenant', 'gloom-gull'], ['glass-eel', 'glass-eel'], ['brine-revenant', 'lantern-moth']],
];

function spawnEnemy(id) {
  const base = ENEMIES[id];
  const hpMul = 1 + (G.floor - 1) * 0.03;
  const hp = Math.round(base.hp * hpMul * G.rng.next() * 0.08 + base.hp * hpMul * 0.96);
  return {
    uid: nextUid(), id, name: base.name, art: base.art, elite: !!base.elite, boss: !!base.boss,
    hp, maxHp: hp, block: 0, might: 0, soaked: 0, dimmed: 0, burning: hasRelic('moth-jar') ? 2 : 0,
    moveIdx: G.rng.int(0, base.moves.length - 1), anim: '', summoned: false,
  };
}

export function startCombat(nodeType) {
  let ids;
  if (nodeType === 'boss') ids = ['bellkeeper'];
  else if (nodeType === 'elite') ids = [G.rng.pick(['bell-wraith', 'barnacle-crown'])];
  else {
    const tier = Math.min(ENCOUNTERS.length - 1, Math.floor((G.floor - 1) / 2));
    ids = G.rng.pick(ENCOUNTERS[tier]);
  }
  const deck = G.rng.shuffle(G.player.deck.map((c) => ({ ...c })));
  G.combat = {
    nodeType, enemies: ids.map(spawnEnemy),
    drawPile: deck, hand: [], discard: [], exhausted: [],
    energy: 0, energyMax: 3, turn: 0, block: hasRelic('iron-bell') ? 5 : 0,
    might: hasRelic('cracked-lens') ? 1 : 0, weak: 0, burning: 0,
    powers: {}, selectedUid: null, aimIdx: 0, busy: false, over: false,
    firstAttackUsed: false, heroAnim: '',
  };
  G.screen = 'combat';
  G.stats.fights++;
  if (nodeType === 'elite') G.stats.elites++;
  log(nodeType === 'boss' ? 'The Drowned Bellkeeper rises.' : `Floor ${G.floor}: ${G.combat.enemies.map((e) => e.name).join(' & ')}.`);
  if (nodeType === 'boss') { sfx('bell'); banner('THE DROWNED BELLKEEPER'); }
  startPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      log('The discard pile is shuffled back in.');
    }
    c.hand.push(c.drawPile.pop());
  }
  if (n > 0) sfx('draw');
}

function startPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  if (!first) {
    c.block = hasRelic('anchor-charm') ? Math.floor(c.block / 2) : 0;
  }
  if (c.burning > 0) {
    damagePlayer(c.burning, 'burn');
    fx('hero', `-${c.burning} burn`, 'burn');
    c.burning = Math.max(0, c.burning - 1);
    if (checkDefeat()) return;
  }
  c.energy = c.energyMax;
  if (first && hasRelic('ember-pouch')) c.energy += 1;
  if (c.powers.stance) c.block += 3;
  if (c.powers.phoenix) {
    healPlayer(2, true);
    for (const e of c.enemies) e.burning += 1;
  }
  drawCards(5 + (first && hasRelic('brass-compass') ? 1 : 0));
  c.busy = false;
  hooks.render();
}

export function intentOf(enemy) {
  return ENEMIES[enemy.id].moves[enemy.moveIdx % ENEMIES[enemy.id].moves.length];
}
export function intentDamage(enemy) {
  const move = intentOf(enemy);
  if (move.kind !== 'attack') return 0;
  const bonus = Math.floor((G.floor - 1) / 4);
  return Math.max(0, move.dmg + bonus + enemy.might - enemy.dimmed * 2);
}
export function intentText(enemy) {
  const move = intentOf(enemy);
  if (move.kind === 'attack') return { icon: '⚔', main: `${intentDamage(enemy)}${move.hits ? ` ×${move.hits}` : ''}`, label: move.label, danger: true };
  if (move.kind === 'block') return { icon: '🛡', main: `${move.block}`, label: move.label, danger: false };
  if (move.kind === 'buff') return { icon: '↑', main: `+${move.might} Might`, label: move.label, danger: false };
  if (move.weak) return { icon: '≋', main: `Weak ${move.weak}`, label: move.label, danger: false };
  return { icon: '✺', main: `Burn ${move.burn}`, label: move.label, danger: false };
}

// ---------------------------------------------------------------- damage & healing
function damageEnemy(enemy, raw, { fromAttack = true } = {}) {
  let amount = raw;
  if (fromAttack && enemy.soaked > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  G.stats.damageDealt += dealt;
  if (blocked > 0 && dealt === 0) fx(enemy.uid, 'Blocked', 'blocked');
  else fx(enemy.uid, `-${dealt}`, 'dmg');
  enemy.anim = 'hit';
  setTimeout(() => { enemy.anim = ''; hooks.render(); }, 400 * G.animScale + 40);
  sfx(dealt >= 14 ? 'bigHit' : 'hit');
  log(`${enemy.name} takes ${dealt} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (enemy.hp <= 0) {
    enemy.anim = 'dying';
    sfx('death');
    log(`${enemy.name} is extinguished.`);
  }
  hooks.render();
  return dealt;
}

function damagePlayer(amount, source = 'attack') {
  const c = G.combat;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.player.hp -= dealt;
  if (dealt > 0) { fx('hero', `-${dealt}`, 'dmg'); sfx('hurt'); c.heroAnim = 'hit'; }
  else if (amount > 0) { fx('hero', 'Blocked', 'blocked'); sfx('block'); }
  setTimeout(() => { c.heroAnim = ''; hooks.render(); }, 400 * G.animScale + 40);
  if (source === 'attack') log(dealt > 0 ? `You take ${dealt} damage.` : 'Your Block holds.');
  hooks.render();
  return dealt;
}

export function healPlayer(amount, quiet = false) {
  const before = G.player.hp;
  G.player.hp = Math.min(G.player.maxHp, G.player.hp + amount);
  const healed = G.player.hp - before;
  if (healed > 0 && !quiet) { fx('hero', `+${healed}`, 'heal'); sfx('heal'); }
  return healed;
}

function gainGold(amount) {
  G.player.gold += amount;
  G.stats.goldEarned += amount;
}

// ---------------------------------------------------------------- playing cards
export function needsTarget(cardInst) {
  const fxv = cardFx(cardInst);
  return !!(fxv.dmg || fxv.soak || fxv.dim || fxv.burn);
}

export async function playCard(uid, targetIdx = null) {
  const c = G.combat;
  if (!c || c.busy || c.over) return false;
  const idx = c.hand.findIndex((h) => h.uid === uid);
  if (idx < 0) return false;
  const card = c.hand[idx];
  const cost = cardCost(card);
  if (cost > c.energy) { toast('Not enough Energy.'); return false; }
  const fxv = cardFx(card);
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = null;
  if (needsTarget(card)) {
    target = targetIdx !== null ? c.enemies[targetIdx] : (alive.length === 1 ? alive[0] : null);
    if (!target || target.hp <= 0) { c.selectedUid = uid; c.aimIdx = c.enemies.indexOf(alive[0]); hooks.render(); return 'aim'; }
  }
  c.energy -= cost;
  c.hand.splice(idx, 1);
  c.selectedUid = null;
  G.stats.cardsPlayed++;
  sfx('card');
  log(`You play ${cardName(card)}.`);
  c.heroAnim = 'lunge-left';
  setTimeout(() => { c.heroAnim = ''; hooks.render(); }, 460 * G.animScale + 40);
  hooks.render();
  await sleep(210);

  const attackBonus = () => {
    let bonus = c.might;
    if (!c.firstAttackUsed && hasRelic('storm-bottle')) bonus += 6;
    return bonus;
  };
  if (fxv.dmg && target) {
    const hits = fxv.hits || 1;
    for (let h = 0; h < hits && target.hp > 0; h++) {
      let raw = fxv.dmg + attackBonus();
      if (c.weak > 0) raw = Math.floor(raw * 0.75);
      damageEnemy(target, raw);
      c.firstAttackUsed = true;
      await sleep(240);
    }
  }
  if (fxv.allDmg) {
    for (const e of alive) {
      let raw = fxv.allDmg + attackBonus();
      if (c.weak > 0) raw = Math.floor(raw * 0.75);
      damageEnemy(e, raw);
    }
    c.firstAttackUsed = true;
    await sleep(280);
  }
  if (target && target.hp > 0) {
    if (fxv.soak) { target.soaked += fxv.soak; fx(target.uid, `Soaked ${fxv.soak}`, 'info'); }
    if (fxv.dim) { target.dimmed += fxv.dim; fx(target.uid, `Dimmed ${fxv.dim}`, 'info'); }
    if (fxv.burn) { target.burning += fxv.burn; fx(target.uid, `Burning ${fxv.burn}`, 'burn'); sfx('burn'); }
  }
  for (const e of alive) {
    if (e.hp <= 0) continue;
    if (fxv.soakAll) e.soaked += fxv.soakAll;
    if (fxv.dimAll) e.dimmed += fxv.dimAll;
    if (fxv.burnAll) e.burning += fxv.burnAll;
  }
  if (fxv.block) { c.block += fxv.block; fx('hero', `+${fxv.block} Block`, 'blocked'); sfx('block'); }
  if (fxv.might) { c.might += fxv.might; fx('hero', `+${fxv.might} Might`, 'info'); }
  if (fxv.power) {
    c.powers[fxv.power] = true;
    sfx('power');
    if (fxv.power === 'everlit') { c.energyMax += 1; c.energy += 1; fx('hero', '+1 Energy/turn', 'info'); }
    log(`${cardName(card)} burns on.`);
  }
  if (fxv.heal) healPlayer(fxv.heal);
  if (fxv.energy) { c.energy += fxv.energy; fx('hero', `+${fxv.energy} Energy`, 'info'); }
  if (fxv.draw) drawCards(fxv.draw);

  if (CARDS[card.id].type === 'power') { /* powers stay lit, out of the piles */ }
  else if (fxv.exhaust) c.exhausted.push(card);
  else c.discard.push(card);

  c.enemies = c.enemies.filter((e) => e.hp > 0);
  hooks.render();
  if (c.enemies.length === 0) { await winCombat(); return true; }
  hooks.render();
  return true;
}

export async function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selectedUid = null;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.weak > 0) c.weak--;
  sfx('turn');
  banner('ENEMY TURN');
  hooks.render();
  await sleep(620);

  for (const enemy of c.enemies.slice()) {
    if (enemy.hp <= 0) continue;
    if (enemy.burning > 0) {
      damageEnemy(enemy, enemy.burning, { fromAttack: false });
      fx(enemy.uid, 'burning', 'burn');
      enemy.burning = Math.max(0, enemy.burning - 1);
      await sleep(420);
      if (enemy.hp <= 0) { c.enemies = c.enemies.filter((e) => e.hp > 0); hooks.render(); continue; }
    }
    const move = intentOf(enemy);
    enemy.anim = 'lunge';
    hooks.render();
    await sleep(300);
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        damagePlayer(intentDamage(enemy));
        await sleep(330);
        if (checkDefeat()) return;
      }
      log(`${enemy.name} uses ${move.label}.`);
    } else if (move.kind === 'block') {
      enemy.block += move.block;
      fx(enemy.uid, `+${move.block} Block`, 'blocked'); sfx('block');
      log(`${enemy.name} uses ${move.label}.`);
    } else if (move.kind === 'buff') {
      enemy.might += move.might;
      fx(enemy.uid, `+${move.might} Might`, 'info'); sfx('power');
      log(`${enemy.name} uses ${move.label}.`);
    } else if (move.weak) {
      c.weak += move.weak;
      fx('hero', `Weak ${move.weak}`, 'info');
      log(`${enemy.name} uses ${move.label}. Your flame gutters.`);
    } else if (move.burn) {
      c.burning += move.burn;
      fx('hero', `Burning ${move.burn}`, 'burn'); sfx('burn');
      log(`${enemy.name} uses ${move.label}.`);
    }
    enemy.moveIdx++;
    if (enemy.soaked > 0) enemy.soaked--;
    if (enemy.dimmed > 0) enemy.dimmed--;
    enemy.anim = '';
    hooks.render();
    await sleep(300);
    // The Bellkeeper calls a moth to its side once, when first bloodied.
    if (enemy.boss && !enemy.summoned && enemy.hp <= enemy.maxHp / 2) {
      enemy.summoned = true;
      c.enemies.push(spawnEnemy('lantern-moth'));
      banner('IT CALLS THE MOTHS');
      sfx('bell');
      log('A Lantern Moth answers the bell.');
      hooks.render();
      await sleep(700);
    }
  }
  if (c.enemies.length === 0) { await winCombat(); return; }
  banner(`TURN ${c.turn + 1}`);
  startPlayerTurn();
}

function checkDefeat() {
  if (G.player.hp > 0) return false;
  G.player.hp = 0;
  if (G.combat) { G.combat.over = true; G.combat.busy = true; }
  sfx('defeat');
  setTimeout(() => { G.screen = 'defeat'; hooks.render(); }, 900 * G.animScale + 60);
  hooks.render();
  return true;
}

async function winCombat() {
  const c = G.combat;
  c.over = true;
  c.busy = true;
  hooks.render();
  await sleep(650);
  if (hasRelic('salt-amulet')) healPlayer(3, true);
  if (c.nodeType === 'boss') {
    sfx('victory');
    G.screen = 'victory';
    hooks.render();
    return;
  }
  let gold = c.nodeType === 'elite' ? G.rng.int(35, 55) : G.rng.int(18, 32);
  if (hasRelic('tide-pearl')) gold = Math.round(gold * 1.5);
  gainGold(gold);
  sfx('coin');
  let relic = null;
  if (c.nodeType === 'elite') {
    const unowned = Object.keys(RELICS).filter((r) => !hasRelic(r));
    if (unowned.length) { relic = G.rng.pick(unowned); addRelic(relic); }
  }
  G.reward = { gold, cards: rollDraft(c.nodeType === 'elite'), relic, nodeType: c.nodeType };
  G.screen = 'reward';
  hooks.render();
}

function rollDraft(elite) {
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 60) {
    const roll = G.rng.next();
    const rarity = roll < (elite ? 0.2 : 0.08) ? 'rare' : roll < 0.4 ? 'uncommon' : 'common';
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(G.rng.pick(pool));
  }
  return picks;
}

export function draftPick(cardId) {
  if (cardId) {
    G.player.deck.push(inst(cardId));
    toast(`${CARDS[cardId].name} joins your deck.`);
    sfx('power');
  }
  G.reward = null;
  completeNode();
}

// ---------------------------------------------------------------- relics, shop, rest
export function addRelic(id) {
  if (hasRelic(id)) return;
  G.player.relics.push(id);
  if (id === 'wax-seal') { G.player.maxHp += 12; healPlayer(12, true); }
}

const price = (base) => Math.round(base * (hasRelic('gull-feather') ? 0.75 : 1));

function openShop() {
  const cards = rollDraft(false).map((id) => ({ id, price: price(CARD_PRICE[CARDS[id].rarity] + G.rng.int(-6, 8)), sold: false }));
  const unowned = Object.keys(RELICS).filter((r) => !hasRelic(r));
  G.shop = {
    cards,
    relic: unowned.length ? { id: G.rng.pick(unowned), price: price(150), sold: false } : null,
    healPrice: price(40), healAmount: 25, healed: false,
    removePrice: price(60), removed: false,
  };
  G.screen = 'shop';
}

export function shopBuyCard(i) {
  const item = G.shop.cards[i];
  if (!item || item.sold || G.player.gold < item.price) return;
  G.player.gold -= item.price;
  item.sold = true;
  G.player.deck.push(inst(item.id));
  sfx('coin');
  toast(`${CARDS[item.id].name} joins your deck.`);
  hooks.render();
}
export function shopBuyRelic() {
  const item = G.shop.relic;
  if (!item || item.sold || G.player.gold < item.price) return;
  G.player.gold -= item.price;
  item.sold = true;
  addRelic(item.id);
  sfx('coin');
  toast(`${RELICS[item.id].name} is yours.`);
  hooks.render();
}
export function shopHeal() {
  if (G.shop.healed || G.player.gold < G.shop.healPrice) return;
  G.player.gold -= G.shop.healPrice;
  G.shop.healed = true;
  healPlayer(G.shop.healAmount, true);
  sfx('heal');
  toast(`Healed ${G.shop.healAmount} HP.`);
  hooks.render();
}
export function shopRemoveCard(uid) {
  const idx = G.player.deck.findIndex((c) => c.uid === uid);
  if (idx < 0 || G.shop.removed || G.player.gold < G.shop.removePrice) return;
  G.player.gold -= G.shop.removePrice;
  G.shop.removed = true;
  const [gone] = G.player.deck.splice(idx, 1);
  sfx('coin');
  toast(`${cardName(gone)} is left behind.`);
  G.modal = null;
  hooks.render();
}
export function leaveShop() { G.shop = null; completeNode(); }

export function restHealAmount() {
  return Math.round(G.player.maxHp * 0.3 * (hasRelic('quiet-choir') ? 1.5 : 1));
}
export function restHeal() {
  if (G.restDone) return;
  G.restDone = true;
  healPlayer(restHealAmount(), true);
  sfx('heal');
  toast('You rest. The flame steadies.');
  hooks.render();
}
export function restUpgrade(uid) {
  const card = G.player.deck.find((c) => c.uid === uid);
  if (!card || card.up || G.restDone) return;
  card.up = true;
  G.restDone = true;
  G.modal = null;
  sfx('power');
  toast(`${cardName(card)} — upgraded.`);
  hooks.render();
}
export function leaveRest() { completeNode(); }
