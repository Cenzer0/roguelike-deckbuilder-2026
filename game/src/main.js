// Lanternfall entry point: boot, input (mouse + keyboard), stage scaling,
// and deterministic ?shot= staging so screenshots show the real game mid-run.

import * as engine from './engine.js';
import { render } from './render.js';
import { seedFromQuery } from './rng.js';
import { sfx, startAmbience, setMuted, isMuted } from './audio.js';

const G = () => engine.getG();
engine.hooks.render = () => render(G());

function fitStage() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `translate(-50%, -50%) scale(${s})`;
}
window.addEventListener('resize', fitStage);

function startRun(seed) {
  engine.newRun(seed);
  render(G());
}

function sortedDeck() {
  return G().player.deck.slice().sort((a, b) => a.id.localeCompare(b.id));
}

const actions = {
  'new-run': () => { sfx('bell'); G().screen = 'map'; render(G()); },
  'again': () => { sfx('bell'); startRun((Math.random() * 0xffffffff) >>> 0); G().screen = 'map'; render(G()); },
  'help': () => { G().modal = { kind: 'help' }; render(G()); },
  'close-modal': () => { G().modal = null; render(G()); },
  'mute': () => { setMuted(!isMuted()); render(G()); },
  'deck': () => { G().modal = { kind: 'deck', cards: sortedDeck() }; render(G()); },
  'map-view': () => { if (G().screen !== 'title') { G().modal = { kind: 'map' }; render(G()); } },
  'draw-pile': () => { G().modal = { kind: 'draw', cards: G().combat.drawPile.slice().sort((a, b) => a.id.localeCompare(b.id)) }; render(G()); },
  'discard-pile': () => { G().modal = { kind: 'discard', cards: G().combat.discard.slice() }; render(G()); },
  'node': (el) => { sfx('click'); engine.enterNode(Number(el.dataset.id)); },
  'play-card': (el) => { engine.playCard(Number(el.dataset.uid)); },
  'enemy': (el) => {
    const c = G().combat;
    if (c && c.selectedUid !== null) engine.playCard(c.selectedUid, Number(el.dataset.idx));
  },
  'end-turn': () => { engine.endTurn(); },
  'draft': (el) => { engine.draftPick(el.dataset.id); },
  'skip-draft': () => { engine.draftPick(null); },
  'buy-card': (el) => { engine.shopBuyCard(Number(el.dataset.idx)); },
  'buy-relic': () => { engine.shopBuyRelic(); },
  'shop-heal': () => { engine.shopHeal(); },
  'shop-remove-open': () => { G().modal = { kind: 'remove', cards: sortedDeck() }; render(G()); },
  'pick-remove': (el) => { engine.shopRemoveCard(Number(el.dataset.uid)); },
  'leave-shop': () => { sfx('click'); engine.leaveShop(); },
  'rest-heal': () => { engine.restHeal(); },
  'rest-upgrade-open': () => { G().modal = { kind: 'upgrade', cards: sortedDeck() }; render(G()); },
  'pick-upgrade': (el) => { engine.restUpgrade(Number(el.dataset.uid)); },
  'leave-rest': () => { sfx('click'); engine.leaveRest(); },
};

document.getElementById('stage').addEventListener('click', (ev) => {
  startAmbience();
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) { ev.preventDefault(); fn(el, ev); }
});
document.getElementById('stage').addEventListener('contextmenu', (ev) => {
  const c = G().combat;
  if (c && c.selectedUid !== null) { ev.preventDefault(); c.selectedUid = null; render(G()); }
});

document.addEventListener('keydown', (ev) => {
  startAmbience();
  const g = G();
  const key = ev.key.toLowerCase();
  if (key === 'escape') {
    if (g.modal) { g.modal = null; render(g); }
    else if (g.combat && g.combat.selectedUid !== null) { g.combat.selectedUid = null; render(g); }
    return;
  }
  if (g.modal) return;
  if (g.screen === 'title' && (key === 'enter' || key === ' ')) { actions['new-run'](); return; }
  if ((g.screen === 'victory' || g.screen === 'defeat') && key === 'enter') { actions.again(); return; }
  if (key === 'd') return actions.deck();
  if (key === 'm') return actions['map-view']();
  if (key === 'h') return actions.help();
  if (key === 'n') return actions.mute();
  if (g.screen === 'map' && ['1', '2', '3'].includes(key)) {
    const id = g.available[Number(key) - 1];
    if (id !== undefined) engine.enterNode(id);
    return;
  }
  if (g.screen !== 'combat' || !g.combat) return;
  const c = g.combat;
  if (key === 'e' || key === ' ') { ev.preventDefault(); engine.endTurn(); return; }
  if (c.selectedUid !== null && (key === 'arrowleft' || key === 'arrowright')) {
    ev.preventDefault();
    const alive = c.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const at = alive.indexOf(c.aimIdx);
    const next = key === 'arrowright' ? alive[(at + 1) % alive.length] : alive[(at - 1 + alive.length) % alive.length];
    c.aimIdx = next;
    render(g);
    return;
  }
  if (c.selectedUid !== null && key === 'enter') { engine.playCard(c.selectedUid, c.aimIdx); return; }
  if (/^[1-9]$/.test(key)) {
    const card = c.hand[Number(key) - 1];
    if (card) engine.playCard(card.uid);
  }
});

// ---------------------------------------------------------- screenshot staging
// ?shot=cover|map|draft|boss builds a real mid-run state through the engine,
// so every screenshot is the game itself, never a mock-up.
let shotUid = 900000;
const shotCard = (id, up = false) => ({ uid: shotUid++, id, up });

function stageMidRun(seed) {
  const g = engine.newRun(seed);
  g.player.maxHp = 84;
  g.player.hp = 58;
  g.player.gold = 137;
  for (const id of ['harpoon-arc', 'tidewall', 'oil-flask', 'chart-shoals', 'twin-wick', 'sun-in-a-jar']) {
    g.player.deck.push(shotCard(id));
  }
  g.player.deck[0].up = true;
  for (const r of ['ember-pouch', 'iron-bell', 'cracked-lens']) engine.addRelic(r);
  // Walk a real path up to floor 5 so the map shows a road travelled.
  let node = g.map.floors[0][0];
  g.visited = [node.id];
  for (let f = 1; f < 5; f++) {
    node = g.map.byId[node.children[0]];
    g.visited.push(node.id);
  }
  g.currentNodeId = node.id;
  g.floor = 5;
  g.available = node.children.slice();
  g.stats = { fights: 6, elites: 1, cardsPlayed: 41, goldEarned: 212, damageDealt: 388 };
  return g;
}

function stageShot(kind, seed) {
  const g = stageMidRun(seed);
  if (kind === 'map') {
    g.screen = 'map';
  } else if (kind === 'draft') {
    g.floor = 6;
    g.reward = { gold: 48, cards: ['sun-in-a-jar', 'everlit-heart', 'perfect-tide'], relic: 'storm-bottle', nodeType: 'elite' };
    engine.addRelic('storm-bottle');
    g.screen = 'reward';
  } else if (kind === 'boss' || kind === 'cover') {
    const boss = kind === 'boss';
    g.floor = boss ? 10 : 5;
    engine.startCombat(boss ? 'boss' : 'battle');
    const c = g.combat;
    if (boss) {
      c.enemies[0].hp = 104;
      c.enemies[0].soaked = 2;
      c.enemies[0].burning = 3;
      c.enemies[0].moveIdx = 2; // Three Tolls: 7 x3 intent
      const moth = { ...c.enemies[0] };
      moth.uid = shotUid++; moth.id = 'lantern-moth'; moth.name = 'Lantern Moth'; moth.art = 'moth';
      moth.hp = 19; moth.maxHp = 26; moth.boss = false; moth.soaked = 0; moth.burning = 0; moth.moveIdx = 0;
      c.enemies.push(moth);
      g.player.hp = 41;
      c.energyMax = 4; c.energy = 4;
      c.powers = { everlit: true, stance: true };
      c.block = 9; c.might = 2; c.turn = 6;
      c.hand = [shotCard('final-bell'), shotCard('perfect-tide'), shotCard('salt-hook', true), shotCard('second-bell'), shotCard('ember-jab', true)];
      g.log = ['The Drowned Bellkeeper uses Three Tolls next.', 'A Lantern Moth answers the bell.', 'Your turn — 4 Energy.'];
    } else {
      // Two readable enemies with different intents, statuses already in play.
      const mk = (id, name, art, hp, maxHp, moveIdx, extra = {}) => ({
        uid: shotUid++, id, name, art, elite: false, boss: false, hp, maxHp,
        block: 0, might: 0, soaked: 0, dimmed: 0, burning: 0, moveIdx, anim: '', summoned: false, ...extra,
      });
      c.enemies = [
        mk('brine-revenant', 'Brine Revenant', 'revenant', 38, 52, 0, { soaked: 2, burning: 2 }),
        mk('lantern-moth', 'Lantern Moth', 'moth', 21, 26, 0, { might: 2 }),
      ];
      c.energy = 3; c.energyMax = 3; c.block = 7; c.might = 1; c.turn = 3;
      c.hand = [shotCard('twin-wick'), shotCard('canvas-guard', true), shotCard('harpoon-arc'), shotCard('chart-shoals'), shotCard('oil-flask')];
      g.log = ['Floor 5: Brine Revenant & Lantern Moth.', 'Salt Hook soaks the Revenant.', 'Your turn — 3 Energy, 5 cards.'];
    }
    c.drawPile = g.player.deck.slice(0, 8).map((card) => ({ ...card, uid: shotUid++ }));
    c.discard = g.player.deck.slice(8, 11).map((card) => ({ ...card, uid: shotUid++ }));
    c.busy = false; c.over = false;
    g.banner = null;
    g.screen = 'combat';
  }
  render(g);
}

// ---------------------------------------------------------------- boot
const params = new URLSearchParams(location.search);
const seed = seedFromQuery();
fitStage();
if (params.get('shot')) {
  stageShot(params.get('shot'), seed);
} else {
  startRun(seed);
  G().screen = 'title';
  render(G());
}

// Exposed for automated playtests: the same state and actions a player uses.
window.__lanternfall = {
  get state() { return G(); },
  engine,
  newRun: (s) => { startRun(s); G().screen = 'map'; render(G()); },
};
