// Lanternfall rendering: every screen as HTML over the painted backdrop.
// Cards are real DOM, so text stays crisp and legible at any size; the engine
// owns state, this file only paints it. Clicks are handled by delegation in main.js.

import { CARDS, RELICS, NODE_INFO, STATUS_HELP, cardName, describeCard, cardCost } from './data.js';
import { icon, keeperSvg, creatureSvg, backdropSvg } from './art.js';
import { intentText, restHealAmount } from './engine.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function enemyCenterX(i, count) {
  if (count === 1) return 836;
  if (count === 2) return [700, 972][i];
  return [596, 826, 1056][i] ?? 826;
}
const HERO_X = 234;

function embers() {
  let out = '';
  for (let i = 0; i < 22; i++) {
    const left = (i * 173) % 1240 + 14;
    const size = 4 + (i % 4) * 2.4;
    const dur = 7 + (i % 6) * 1.7;
    const delay = -(i * 1.31) % 11;
    out += `<span class="ember" style="left:${left}px;bottom:${18 + (i % 5) * 26}px;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
  }
  return out;
}

export function cardHtml(inst, { action = '', extra = '', style = '', keyHint = null, unplayable = false, selected = false } = {}) {
  const c = CARDS[inst.id];
  return `<div class="card ${c.type}${unplayable ? ' unplayable' : ''}${selected ? ' selected' : ''} ${extra}"
    ${action ? `data-action="${action}" data-uid="${inst.uid}" data-id="${inst.id}" role="button" tabindex="0"` : ''}
    style="${style}" title="${esc(cardName(inst))} — ${esc(describeCard(inst))}">
    <div class="cost">${cardCost(inst)}</div>
    ${keyHint !== null ? `<div class="key-hint">${keyHint}</div>` : ''}
    <div class="card-name">${esc(cardName(inst))}</div>
    <div class="card-art">${icon(c.icon)}</div>
    <div class="card-type">${c.type}</div>
    <div class="card-text">${esc(describeCard(inst))}</div>
    <div class="rarity-gem rarity-${c.rarity}"></div>
  </div>`;
}

function topbar(G) {
  const p = G.player;
  const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
  const relics = p.relics.map((id) =>
    `<div class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${icon(RELICS[id].icon)}</div>`).join('');
  return `<div class="topbar">
    <div class="brand">LANTERNFALL</div>
    <div class="pill" title="Health">♥ <span class="hpbar"><span class="hpfill" style="width:${hpPct}%"></span></span> ${p.hp}/${p.maxHp}</div>
    <div class="pill gold" title="Gold">◉ ${p.gold} gold</div>
    <div class="pill floor" title="Tower floor">Floor ${Math.max(1, G.floor)} / 10</div>
    <div class="relic-row">${relics}</div>
    <div class="spacer"></div>
    <button class="pill" data-action="deck" title="View your deck (D)">▦ Deck · ${p.deck.length} cards</button>
    <button class="icon-btn" data-action="map-view" title="View the tower map (M)">♜</button>
    <button class="icon-btn" data-action="help" title="How to play (H)">?</button>
    <button class="icon-btn" data-action="mute" title="Sound on/off (N)">${isMuted() ? '♪̸' : '♪'}</button>
  </div>`;
}

function statusChips(list) {
  const chips = list.filter(([, v]) => v > 0).map(([name, v]) =>
    `<span class="status-chip ${name.toLowerCase()}" title="${esc(STATUS_HELP[name] || name)}">${name} ${v}</span>`).join('');
  return `<div class="status-row">${chips}</div>`;
}

function renderTitle(G) {
  return `<div class="screen">
    <div class="title-keeper">${keeperSvg()}</div>
    <div class="title-wrap">
      <div class="title-kicker">A roguelike deckbuilder</div>
      <h1 class="title-name display">LANTERNFALL</h1>
      <div class="title-sub">Salt, glass &amp; flame — climb the drowned lighthouse. Ring the last bell, or go dark.</div>
      <div class="title-card">
        <p>You are <b>Wren, keeper of the last lit lantern</b>. Draft a deck of ember and tide,
        read each enemy's intent, and choose your road up ten flooded floors to the
        <b>Drowned Bellkeeper</b>. Every run shuffles the tower anew.</p>
        <button class="big-btn" data-action="new-run">▶ &nbsp;Begin the Climb</button>
        <div class="keys">Click cards to play them · <b>1–9</b> play from hand · <b>←/→ + Enter</b> aim ·
        <b>E</b> end turn · <b>D</b> deck · <b>M</b> map · <b>H</b> help</div>
        <div class="seed-line">Seed ${G.seed} — the same seed always builds the same tower.</div>
      </div>
    </div>
  </div>`;
}

function mapInner(G, interactive) {
  const W = 1120, H = 528;
  const pos = (n) => {
    const frac = n.cols === 1 ? 0.5 : 0.10 + (0.80 * n.col) / (n.cols - 1);
    return { x: 60 + frac * (W - 120), y: H - 40 - (n.floor - 1) * ((H - 86) / 9) };
  };
  let edges = '';
  for (const row of G.map.floors) for (const n of row) for (const childId of n.children) {
    const a = pos(n), b = pos(G.map.byId[childId]);
    const isPath = G.visited.includes(n.id) && (G.visited.includes(childId) || G.available.includes(childId));
    const isNext = n.id === G.currentNodeId && G.available.includes(childId);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${isNext ? '#ffd97a' : isPath ? 'rgba(255,217,122,.55)' : 'rgba(159,216,232,.28)'}"
      stroke-width="${isNext ? 4 : 2.5}" stroke-dasharray="${isPath || isNext ? '0' : '7 7'}" stroke-linecap="round"/>`;
  }
  let nodes = '';
  for (const row of G.map.floors) for (const n of row) {
    const { x, y } = pos(n);
    const info = NODE_INFO[n.type];
    const cls = ['map-node', n.type,
      G.visited.includes(n.id) && n.id !== G.currentNodeId ? 'done' : '',
      n.id === G.currentNodeId ? 'current' : '',
      interactive && G.available.includes(n.id) ? 'available' : ''].join(' ');
    nodes += `<div class="${cls}" style="left:${x}px;top:${y}px"
      ${interactive && G.available.includes(n.id) ? `data-action="node" data-id="${n.id}" role="button" tabindex="0"` : ''}
      title="Floor ${n.floor} — ${info.label}: ${info.hint}">
      <div class="node-icon">${info.icon}</div><div class="node-label">${n.type === 'boss' ? 'Bellkeeper' : info.label}</div>
    </div>`;
  }
  return `<div class="map-wrap"><svg class="edges" viewBox="0 0 ${W} ${H}">${edges}</svg>${nodes}</div>`;
}

function renderMap(G) {
  const started = G.visited.length > 0;
  return `<div class="screen panel-screen">
    <h2 class="screen-title display">The Drowned Lighthouse</h2>
    <div class="screen-sub">${started ? 'Choose your next room — the road only goes up.' : 'Choose a door on the first floor to begin the climb.'}</div>
    ${mapInner(G, true)}
    <div class="map-legend">
      <span><b>⚔</b> Battle</span><span><b>♛</b> Elite — win a relic</span>
      <span><b>◉</b> Shop</span><span><b>☾</b> Rest</span>
      <span><b>♜</b> Floor 10 — the final room ends the run</span>
    </div>
  </div>`;
}

function renderCombat(G) {
  const c = G.combat;
  const p = G.player;
  const enemies = c.enemies.map((e, i) => {
    const intent = intentText(e);
    const hpPct = Math.max(0, (e.hp / e.maxHp) * 100);
    const targetable = c.selectedUid !== null;
    return `<div class="fighter enemy ${e.anim} ${targetable ? 'targetable' : ''} ${targetable && c.aimIdx === i ? 'aimed' : ''}"
        style="left:${enemyCenterX(i, c.enemies.length) - 116}px" data-action="enemy" data-idx="${i}"
        title="${esc(e.name)} — intent: ${esc(intent.label)}">
      <div class="intent ${intent.danger ? '' : 'calm'}"><span class="intent-icon">${intent.icon}</span>${esc(intent.main)}<span class="intent-label">${esc(intent.label)}</span></div>
      ${creatureSvg(e.art)}
      <div class="shadow"></div>
      <div class="fighter-name">${esc(e.name)}${e.elite ? ' ♛' : ''}${e.boss ? ' ♜' : ''}</div>
      <div class="hpwrap"><div class="hpbar-big"><div class="fill" style="width:${hpPct}%"></div>
        <div class="hptext">♥ ${Math.max(0, e.hp)} / ${e.maxHp}</div></div></div>
      ${e.block > 0 ? `<div class="block-badge" title="${esc(STATUS_HELP.Block)}">🛡 ${e.block}</div>` : ''}
      ${statusChips([['Soaked', e.soaked], ['Dimmed', e.dimmed], ['Burning', e.burning], ['Might', e.might]])}
    </div>`;
  }).join('');

  const heroPowers = Object.keys(c.powers).length
    ? `<div class="status-row">${Object.keys(c.powers).map((k) =>
        `<span class="status-chip might" title="Active power">✦ ${{ stance: "Keeper's Stance", everlit: 'Everlit Heart', phoenix: 'Phoenix Wick', bright: 'Brightening Oil' }[k] || k}</span>`).join('')}</div>` : '';
  const hero = `<div class="fighter hero ${c.heroAnim}" style="left:${HERO_X - 116}px">
    ${keeperSvg()}
    <div class="shadow"></div>
    <div class="fighter-name">Wren, Lantern Keeper</div>
    <div class="hpwrap"><div class="hpbar-big"><div class="fill hero-fill" style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%"></div>
      <div class="hptext">♥ ${Math.max(0, p.hp)} / ${p.maxHp}</div></div></div>
    ${c.block > 0 ? `<div class="block-badge" title="${esc(STATUS_HELP.Block)}">🛡 ${c.block}</div>` : ''}
    ${statusChips([['Might', c.might], ['Weak', c.weak], ['Burning', c.burning]])}
    ${heroPowers}
  </div>`;

  const fxHtml = G.fx.map((f) => {
    let x = HERO_X, y = 168;
    if (f.anchor !== 'hero') {
      const idx = c.enemies.findIndex((e) => e.uid === f.anchor);
      if (idx >= 0) { x = enemyCenterX(idx, c.enemies.length); y = 150; }
    }
    return `<div class="fx-num ${f.cls}" style="left:${x + f.dx}px;top:${y}px">${esc(f.text)}</div>`;
  }).join('');

  const n = c.hand.length;
  const hand = c.hand.map((card, i) => {
    const rot = (i - (n - 1) / 2) * 3.6;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHtml(card, {
      action: 'play-card', keyHint: i + 1,
      unplayable: cardCost(card) > c.energy,
      selected: c.selectedUid === card.uid,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}`,
    });
  }).join('');

  return `<div class="screen">
    <div class="combat-log">${G.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="battlefield">
      <div class="ground"></div>
      ${hero}${enemies}
      <div class="fx-layer">${fxHtml}</div>
    </div>
    ${c.selectedUid !== null ? '<div class="target-hint">Choose a target — click an enemy, or ←/→ then Enter · Esc cancels</div>' : ''}
    <div class="hand-zone">
      <div class="energy-orb" title="Energy: spend it to play cards; it refills each turn">
        <div class="energy-num">${c.energy}<span style="font-size:24px;opacity:.65">/${c.energyMax}</span></div>
        <div class="energy-label">ENERGY</div>
      </div>
      <button class="pile draw-pile" data-action="draw-pile" title="Cards left to draw — click to peek">
        <span class="pile-count">${c.drawPile.length}</span><span class="pile-label">Draw pile</span></button>
      <div class="hand">${hand || '<div style="color:#9fd8e8;font-style:italic;padding-bottom:80px">Your hand is empty — end the turn.</div>'}</div>
      <button class="pile discard-pile" data-action="discard-pile" title="Played and discarded cards — click to peek">
        <span class="pile-count">${c.discard.length}</span><span class="pile-label">Discard</span></button>
      <button class="end-turn" data-action="end-turn" ${c.busy || c.over ? 'disabled' : ''}>
        End Turn<span class="key">TURN ${c.turn} · PRESS E</span></button>
    </div>
  </div>`;
}

function renderReward(G) {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    cardHtml({ uid: -1 - i, id, up: false }, { action: 'draft' })).join('');
  return `<div class="screen panel-screen">
    <h2 class="screen-title display">${r.nodeType === 'elite' ? 'Elite Extinguished!' : 'Victory!'}</h2>
    <div class="screen-sub">The room goes quiet. Choose one card to add to your deck.</div>
    <div class="gold-banner">◉ +${r.gold} gold &nbsp;·&nbsp; ♥ ${G.player.hp}/${G.player.maxHp} &nbsp;·&nbsp; ▦ deck of ${G.player.deck.length}</div>
    ${r.relic ? `<div class="relic-banner">${icon(RELICS[r.relic].icon)}<div>Relic claimed — <b>${esc(RELICS[r.relic].name)}</b><br>${esc(RELICS[r.relic].text)}</div></div>` : ''}
    <div class="draft-row">${cards}</div>
    <button class="ghost-btn" data-action="skip-draft">Skip — keep the deck lean</button>
  </div>`;
}

function renderShop(G) {
  const s = G.shop;
  const items = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml({ uid: -10 - i, id: item.id, up: false }, { unplayable: item.sold })}
      <br><button class="price-btn" data-action="buy-card" data-idx="${i}"
        ${item.sold || G.player.gold < item.price ? 'disabled' : ''}>${item.sold ? 'Sold' : `◉ ${item.price} gold`}</button>
    </div>`).join('');
  const relicOffer = s.relic ? `<div class="shop-offer">
      <b>${icon(RELICS[s.relic.id].icon)} ${esc(RELICS[s.relic.id].name)}</b>
      <p>${esc(RELICS[s.relic.id].text)}</p>
      <button class="price-btn" data-action="buy-relic" ${s.relic.sold || G.player.gold < s.relic.price ? 'disabled' : ''}>
        ${s.relic.sold ? 'Sold' : `◉ ${s.relic.price} gold`}</button></div>` : '';
  return `<div class="screen panel-screen">
    <h2 class="screen-title display">The Tidepool Market</h2>
    <div class="screen-sub">“Everything the sea gave back, keeper. ◉ ${G.player.gold} gold in your purse.”</div>
    <div class="shop-grid">
      ${items}
      <div class="shop-side">
        ${relicOffer}
        <div class="shop-offer"><b>♥ Hot Broth</b><p>Heal ${s.healAmount} HP, right now.</p>
          <button class="price-btn" data-action="shop-heal" ${s.healed || G.player.gold < s.healPrice ? 'disabled' : ''}>
            ${s.healed ? 'Drunk' : `◉ ${s.healPrice} gold`}</button></div>
        <div class="shop-offer"><b>✂ Forget a Card</b><p>Remove one card from your deck for good.</p>
          <button class="price-btn" data-action="shop-remove-open" ${s.removed || G.player.gold < s.removePrice ? 'disabled' : ''}>
            ${s.removed ? 'Done' : `◉ ${s.removePrice} gold`}</button></div>
      </div>
    </div>
    <button class="ghost-btn" data-action="leave-shop">Leave the market ↑</button>
  </div>`;
}

function renderRest(G) {
  if (G.restDone) {
    return `<div class="screen panel-screen">
      <h2 class="screen-title display">A Quiet Landing</h2>
      <div class="screen-sub">♥ ${G.player.hp}/${G.player.maxHp} — the flame burns steadier. The stairs wait.</div>
      <div style="width:240px;margin-top:26px">${keeperSvg()}</div>
      <button class="big-btn" data-action="leave-rest">Climb On ↑</button>
    </div>`;
  }
  return `<div class="screen panel-screen">
    <h2 class="screen-title display">A Quiet Landing</h2>
    <div class="screen-sub">Rain on glass, a dry corner, one small hour. Choose how to spend it.</div>
    <div class="rest-choices">
      <button class="rest-choice" data-action="rest-heal">
        <div class="rest-icon">☾</div><h3>Rest</h3>
        <p>Sleep beside the lantern and heal <b>${restHealAmount()} HP</b> (30% of your max).</p>
      </button>
      <button class="rest-choice" data-action="rest-upgrade-open">
        <div class="rest-icon">⚒</div><h3>Tend the Flame</h3>
        <p>Upgrade one card in your deck — bigger numbers, same cost, forever.</p>
      </button>
    </div>
  </div>`;
}

function renderEnd(G, won) {
  const s = G.stats;
  return `<div class="screen">
    <div class="end-wrap">
      <h2 class="end-title display ${won ? '' : 'lost'}">${won ? 'THE BELL RINGS TRUE' : 'THE LIGHT GOES OUT'}</h2>
      <div class="end-sub">${won
        ? 'Dawn over a quiet sea. The tower is lit, keeper — every floor of it.'
        : `The tide takes floor ${G.floor}. Somewhere below, a lantern is waiting for the next keeper.`}</div>
      <div class="stats-row">
        <div class="stat-box"><div class="stat-num">${G.floor}/10</div><div class="stat-label">Floors climbed</div></div>
        <div class="stat-box"><div class="stat-num">${s.fights}</div><div class="stat-label">Fights fought</div></div>
        <div class="stat-box"><div class="stat-num">${s.cardsPlayed}</div><div class="stat-label">Cards played</div></div>
        <div class="stat-box"><div class="stat-num">${G.player.deck.length}</div><div class="stat-label">Cards in deck</div></div>
        <div class="stat-box"><div class="stat-num">${G.player.relics.length}</div><div class="stat-label">Relics held</div></div>
      </div>
      <button class="big-btn" data-action="again">↻ &nbsp;New Run — reshuffle the tower</button>
      <div class="seed-line">Seed ${G.seed} · every run is a new map, new drafts, new dangers.</div>
    </div>
  </div>`;
}

function renderModal(G) {
  const m = G.modal;
  if (!m) return '';
  if (m.kind === 'help') {
    return `<div class="modal-backdrop" data-action="close-modal">
      <div class="modal-title">How to Play</div>
      <div class="help-panel"><ul>
        <li><b>Goal:</b> climb 10 floors of the drowned lighthouse and defeat the Drowned Bellkeeper in the final room.</li>
        <li><b>Each turn</b> you draw 5 cards and gain 3 Energy. Click a card (or press its number) to play it; attacks ask you to pick a target when several enemies stand.</li>
        <li><b>Intents</b> above each enemy show exactly what it will do next — plan your Block around the big numbers.</li>
        <li><b>Soaked</b> enemies take 50% more attack damage. <b>Dimmed</b> enemies hit softer. <b>Burning</b> ticks every turn. <b>Might</b> makes every hit heavier. Combos win runs.</li>
        <li>After each fight, <b>draft 1 of 3 cards</b> (or skip). Elites guard <b>relics</b>. Shops sell cards and forgetting; rests heal or upgrade.</li>
        <li>Keys: <b>1–9</b> play · <b>←/→ + Enter</b> aim · <b>E</b> end turn · <b>D</b> deck · <b>M</b> map · <b>N</b> sound · <b>Esc</b> close.</li>
      </ul></div>
      <button class="ghost-btn" data-action="close-modal">Back to the climb</button>
    </div>`;
  }
  if (m.kind === 'map') {
    return `<div class="modal-backdrop">
      <div class="modal-title">The Drowned Lighthouse</div>
      <div class="modal-sub">You are on floor ${Math.max(1, G.floor)}. The Bellkeeper waits at the top.</div>
      <div style="transform:scale(.86);transform-origin:top center;margin-top:-16px">${mapInner(G, false)}</div>
      <button class="ghost-btn" data-action="close-modal" style="margin-top:-58px">Close (Esc)</button>
    </div>`;
  }
  const titles = {
    deck: [`Your Deck — ${G.player.deck.length} cards`, 'Everything you have drafted this run.'],
    draw: ['Draw Pile', 'What is still coming. Order unknown, keeper.'],
    discard: ['Discard Pile', 'Played and spent — shuffled back when the draw pile empties.'],
    upgrade: ['Tend the Flame', 'Choose one card to upgrade forever.'],
    remove: ['Forget a Card', 'Choose one card to remove from your deck for good.'],
  };
  const [title, sub] = titles[m.kind] || titles.deck;
  const action = m.kind === 'upgrade' ? 'pick-upgrade' : m.kind === 'remove' ? 'pick-remove' : '';
  const cards = m.cards.map((card) =>
    cardHtml(card, { action, extra: action ? 'pickable' : '', unplayable: m.kind === 'upgrade' && card.up })).join('');
  return `<div class="modal-backdrop">
    <div class="modal-title">${title}</div>
    <div class="modal-sub">${sub}</div>
    <div class="deck-grid">${cards || '<div style="color:#c7dde8">Nothing here yet.</div>'}</div>
    <button class="ghost-btn" data-action="close-modal">Close (Esc)</button>
  </div>`;
}

export function render(G) {
  const stage = document.getElementById('stage');
  let screen = '';
  if (G.screen === 'title') screen = renderTitle(G);
  else if (G.screen === 'map') screen = renderMap(G);
  else if (G.screen === 'combat') screen = renderCombat(G);
  else if (G.screen === 'reward') screen = renderReward(G);
  else if (G.screen === 'shop') screen = renderShop(G);
  else if (G.screen === 'rest') screen = renderRest(G);
  else if (G.screen === 'victory') screen = renderEnd(G, true);
  else if (G.screen === 'defeat') screen = renderEnd(G, false);
  stage.innerHTML = backdropSvg() + embers() + screen
    + (G.screen !== 'title' ? topbar(G) : '')
    + (G.banner ? `<div class="turn-banner" key="${G.banner.id}">${esc(G.banner.text)}</div>` : '')
    + (G.toast ? `<div class="toast">${esc(G.toast.text)}</div>` : '')
    + renderModal(G);
  const status = document.getElementById('status');
  if (status) {
    status.textContent = G.screen === 'combat' && G.combat
      ? `Combat, turn ${G.combat.turn}. Energy ${G.combat.energy} of ${G.combat.energyMax}. Hand: ${G.combat.hand.map(cardName).join(', ')}. Enemies: ${G.combat.enemies.map((e) => `${e.name} ${e.hp} HP`).join(', ')}.`
      : `Lanternfall, ${G.screen} screen. Floor ${G.floor} of 10. Health ${G.player.hp} of ${G.player.maxHp}.`;
  }
}
