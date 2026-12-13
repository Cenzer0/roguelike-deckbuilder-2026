// All of Lanternfall's content: cards, enemies, relics. Every name is original to this game.
// Card effects are declarative; describeCard() turns them into the text printed on the card,
// so the printed numbers can never drift from what the engine actually does.

export const CARD_TYPES = { attack: 'Attack', block: 'Guard', skill: 'Skill', power: 'Power' };

// fx keys: dmg, hits, allDmg, block, draw, energy, heal, soak, dim, burn, might,
//          weakSelf, exhaust, power (id), gold
export const CARDS = {
  'ember-jab':      { name: 'Ember Jab', type: 'attack', cost: 1, rarity: 'starter', icon: 'flame', fx: { dmg: 6 }, up: { dmg: 9 } },
  'canvas-guard':   { name: 'Canvas Guard', type: 'block', cost: 1, rarity: 'starter', icon: 'shield', fx: { block: 7 }, up: { block: 10 } },
  'salt-hook':      { name: 'Salt Hook', type: 'attack', cost: 1, rarity: 'starter', icon: 'hook', fx: { dmg: 4, soak: 2 }, up: { dmg: 6, soak: 3 } },
  'kindling':       { name: 'Kindling', type: 'skill', cost: 0, rarity: 'starter', icon: 'spark', fx: { energy: 1, exhaust: true }, up: { energy: 2, exhaust: true } },

  'twin-wick':      { name: 'Twin Wick', type: 'attack', cost: 1, rarity: 'common', icon: 'flame', fx: { dmg: 3, hits: 2 }, up: { dmg: 4, hits: 2 } },
  'glass-shard':    { name: 'Glass Shard', type: 'attack', cost: 0, rarity: 'common', icon: 'shard', fx: { dmg: 3, exhaust: true }, up: { dmg: 5, exhaust: true } },
  'rope-lash':      { name: 'Rope Lash', type: 'attack', cost: 1, rarity: 'common', icon: 'rope', fx: { dmg: 5, dim: 1 }, up: { dmg: 7, dim: 2 } },
  'oil-flask':      { name: 'Oil Flask', type: 'skill', cost: 1, rarity: 'common', icon: 'flask', fx: { burn: 3 }, up: { burn: 5 } },
  'brine-buckle':   { name: 'Brine Buckle', type: 'block', cost: 1, rarity: 'common', icon: 'wave', fx: { block: 5, draw: 1 }, up: { block: 8, draw: 1 } },
  'padded-coat':    { name: 'Padded Coat', type: 'block', cost: 1, rarity: 'common', icon: 'coat', fx: { block: 9 }, up: { block: 13 } },
  'dampen':         { name: 'Dampen', type: 'skill', cost: 1, rarity: 'common', icon: 'drop', fx: { dim: 2 }, up: { dim: 3 } },
  'chart-shoals':   { name: 'Chart the Shoals', type: 'skill', cost: 1, rarity: 'common', icon: 'chart', fx: { draw: 2 }, up: { draw: 3 } },
  'gull-feint':     { name: 'Gull Feint', type: 'attack', cost: 1, rarity: 'common', icon: 'feather', fx: { dmg: 4, block: 4 }, up: { dmg: 6, block: 6 } },
  'bellows-breath': { name: 'Bellows Breath', type: 'skill', cost: 0, rarity: 'common', icon: 'bellows', fx: { energy: 1, draw: 1, exhaust: true }, up: { energy: 1, draw: 2, exhaust: true } },
  'soak-the-deck':  { name: 'Soak the Deck', type: 'skill', cost: 1, rarity: 'common', icon: 'wave', fx: { soakAll: 2 }, up: { soakAll: 3 } },

  'harpoon-arc':    { name: 'Harpoon Arc', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'harpoon', fx: { dmg: 14 }, up: { dmg: 19 } },
  'tidewall':       { name: 'Tidewall', type: 'block', cost: 2, rarity: 'uncommon', icon: 'wave', fx: { block: 16 }, up: { block: 22 } },
  'furnace-slam':   { name: 'Furnace Slam', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'flame', fx: { dmg: 10, burn: 2 }, up: { dmg: 14, burn: 3 } },
  'siphon-flame':   { name: 'Siphon Flame', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'flask', fx: { dmg: 7, heal: 3 }, up: { dmg: 9, heal: 5 } },
  'storm-net':      { name: 'Storm Net', type: 'attack', cost: 1, rarity: 'uncommon', icon: 'net', fx: { allDmg: 5, dimAll: 1 }, up: { allDmg: 8, dimAll: 1 } },
  'anchor-drop':    { name: 'Anchor Drop', type: 'attack', cost: 2, rarity: 'uncommon', icon: 'anchor', fx: { dmg: 9, soak: 2, dim: 1 }, up: { dmg: 13, soak: 3, dim: 1 } },
  'mending-light':  { name: 'Mending Light', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'lantern', fx: { heal: 7, exhaust: true }, up: { heal: 11, exhaust: true } },
  'second-bell':    { name: 'Second Bell', type: 'skill', cost: 1, rarity: 'uncommon', icon: 'bell', fx: { draw: 2, energy: 1 }, up: { draw: 3, energy: 1 } },
  'brightening-oil':{ name: 'Brightening Oil', type: 'power', cost: 1, rarity: 'uncommon', icon: 'flask', fx: { might: 2, power: 'bright' }, up: { might: 3, power: 'bright' } },
  'keepers-stance': { name: "Keeper's Stance", type: 'power', cost: 1, rarity: 'uncommon', icon: 'shield', fx: { power: 'stance', block: 4 }, up: { power: 'stance', block: 7 } },
  'prism-guard':    { name: 'Prism Guard', type: 'block', cost: 1, rarity: 'uncommon', icon: 'shard', fx: { block: 6, draw: 1, energy: 1 }, up: { block: 9, draw: 1, energy: 1 } },

  'sun-in-a-jar':   { name: 'Sun in a Jar', type: 'attack', cost: 2, rarity: 'rare', icon: 'jar', fx: { allDmg: 12, burnAll: 3, exhaust: true }, up: { allDmg: 16, burnAll: 4, exhaust: true } },
  'leviathan-hook': { name: 'Leviathan Hook', type: 'attack', cost: 3, rarity: 'rare', icon: 'hook', fx: { dmg: 27 }, up: { dmg: 36 } },
  'everlit-heart':  { name: 'Everlit Heart', type: 'power', cost: 2, rarity: 'rare', icon: 'lantern', fx: { power: 'everlit' }, up: { power: 'everlit', block: 6 }, costUp: 1 },
  'phoenix-wick':   { name: 'Phoenix Wick', type: 'power', cost: 2, rarity: 'rare', icon: 'flame', fx: { power: 'phoenix' }, up: { power: 'phoenix', heal: 4 } },
  'final-bell':     { name: 'The Final Bell', type: 'attack', cost: 2, rarity: 'rare', icon: 'bell', fx: { dmg: 8, hits: 2 }, up: { dmg: 11, hits: 2 } },
  'perfect-tide':   { name: 'Perfect Tide', type: 'block', cost: 1, rarity: 'rare', icon: 'wave', fx: { block: 12, draw: 1 }, up: { block: 17, draw: 2 } },
};

export const STARTER_DECK = [
  'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab',
  'canvas-guard', 'canvas-guard', 'canvas-guard', 'canvas-guard',
  'salt-hook', 'kindling',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export const CARD_PRICE = { common: 45, uncommon: 75, rare: 130 };

const POWER_TEXT = {
  bright: 'Your attacks stay bright.',
  stance: 'Gain 3 Block at the start of each turn.',
  everlit: 'Gain 1 extra Energy each turn.',
  phoenix: 'Heal 2 and set all enemies Burning 1 each turn.',
};

export function cardFx(inst) {
  const c = CARDS[inst.id];
  return inst.up ? { ...c.fx, ...c.up } : c.fx;
}
export function cardCost(inst) {
  const c = CARDS[inst.id];
  return inst.up && c.costUp !== undefined ? c.costUp : c.cost;
}
export function cardName(inst) {
  return CARDS[inst.id].name + (inst.up ? '+' : '');
}

export function describeCard(inst) {
  const fx = cardFx(inst);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ` ${fx.hits} times` : ''}.`);
  if (fx.allDmg) parts.push(`Deal ${fx.allDmg} damage to ALL enemies.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.soak) parts.push(`Apply ${fx.soak} Soaked.`);
  if (fx.soakAll) parts.push(`Apply ${fx.soakAll} Soaked to ALL enemies.`);
  if (fx.dim) parts.push(`Apply ${fx.dim} Dimmed.`);
  if (fx.dimAll) parts.push(`Apply ${fx.dimAll} Dimmed to ALL enemies.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burning.`);
  if (fx.burnAll) parts.push(`Apply ${fx.burnAll} Burning to ALL enemies.`);
  if (fx.might) parts.push(`Gain ${fx.might} Might.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.power) parts.push(POWER_TEXT[fx.power]);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const STATUS_HELP = {
  Soaked: 'Soaked: takes 50% more attack damage.',
  Dimmed: 'Dimmed: deals 2 less damage per attack.',
  Burning: 'Burning: loses that much HP each turn, then fades by 1.',
  Might: 'Might: attacks deal that much more damage.',
  Weak: 'Weak: your attacks deal 25% less damage.',
  Block: 'Block: absorbs damage; fades at the start of your turn.',
};

// Enemy move kinds: attack {dmg,hits}, block {block}, buff {might}, debuff {weak|burn},
// soak {soak on player}. Patterns cycle; the next move is always shown as intent.
export const ENEMIES = {
  'cinder-crab': { name: 'Cinder Crab', hp: 30, art: 'crab', moves: [
    { kind: 'attack', dmg: 7, label: 'Claw Snap' },
    { kind: 'block', block: 8, label: 'Shell Up' },
    { kind: 'attack', dmg: 9, label: 'Ember Pinch' } ] },
  'gloom-gull': { name: 'Gloom Gull', hp: 24, art: 'gull', moves: [
    { kind: 'attack', dmg: 3, hits: 2, label: 'Peck Peck' },
    { kind: 'debuff', weak: 1, label: 'Mournful Screech' },
    { kind: 'attack', dmg: 8, label: 'Dive' } ] },
  'kelp-husk': { name: 'Kelp Husk', hp: 42, art: 'husk', moves: [
    { kind: 'attack', dmg: 6, label: 'Vine Lash' },
    { kind: 'debuff', weak: 2, label: 'Cold Spores' },
    { kind: 'attack', dmg: 11, label: 'Drowning Grip' } ] },
  'lantern-moth': { name: 'Lantern Moth', hp: 26, art: 'moth', moves: [
    { kind: 'buff', might: 2, label: 'Drink the Light' },
    { kind: 'attack', dmg: 5, label: 'Wing Buffet' },
    { kind: 'attack', dmg: 4, hits: 2, label: 'Frenzy' } ] },
  'glass-eel': { name: 'Glass Eel', hp: 34, art: 'eel', moves: [
    { kind: 'attack', dmg: 4, hits: 3, label: 'Shard Coils' },
    { kind: 'block', block: 7, label: 'Coil Guard' },
    { kind: 'attack', dmg: 10, label: 'Lunge' } ] },
  'brine-revenant': { name: 'Brine Revenant', hp: 48, art: 'revenant', moves: [
    { kind: 'attack', dmg: 9, label: 'Salt Blade' },
    { kind: 'debuff', burn: 2, label: 'Grave Lantern' },
    { kind: 'attack', dmg: 13, label: 'Tide Execution' },
    { kind: 'block', block: 10, label: 'Sunken Guard' } ] },
  'bell-wraith': { name: 'Bell Wraith', hp: 72, art: 'wraith', elite: true, moves: [
    { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Tolls' },
    { kind: 'debuff', weak: 2, label: 'Funeral Peal' },
    { kind: 'buff', might: 2, label: 'Gather Echoes' },
    { kind: 'attack', dmg: 16, label: 'Deafening Strike' } ] },
  'barnacle-crown': { name: 'Crown of Barnacles', hp: 84, art: 'crown', elite: true, moves: [
    { kind: 'block', block: 14, label: 'Living Rampart' },
    { kind: 'attack', dmg: 12, label: 'Reef Slam' },
    { kind: 'buff', might: 3, label: 'The Reef Grows' },
    { kind: 'attack', dmg: 6, hits: 3, label: 'Spike Volley' } ] },
  'bellkeeper': { name: 'The Drowned Bellkeeper', hp: 140, art: 'bellkeeper', boss: true, moves: [
    { kind: 'attack', dmg: 12, label: 'Bell Hammer' },
    { kind: 'debuff', weak: 2, label: 'Drowned Choir' },
    { kind: 'attack', dmg: 7, hits: 3, label: 'Three Tolls' },
    { kind: 'block', block: 16, label: 'Bronze Shroud' },
    { kind: 'buff', might: 2, label: 'The Tide Answers' },
    { kind: 'attack', dmg: 20, label: 'Final Toll' } ] },
};

export const RELICS = {
  'brass-compass': { name: 'Brass Compass', icon: 'chart', text: 'Draw 1 extra card on the first turn of each fight.' },
  'ember-pouch': { name: 'Ember Pouch', icon: 'flame', text: 'Gain 1 extra Energy on the first turn of each fight.' },
  'salt-amulet': { name: 'Salt Amulet', icon: 'drop', text: 'Heal 3 HP after each fight you win.' },
  'iron-bell': { name: 'Iron Bell', icon: 'bell', text: 'Start each fight with 5 Block.' },
  'gull-feather': { name: 'Gull Feather', icon: 'feather', text: 'Shop prices are 25% lower.' },
  'tide-pearl': { name: 'Tide Pearl', icon: 'jar', text: 'Gain 50% more gold from fights.' },
  'cracked-lens': { name: 'Cracked Lens', icon: 'shard', text: 'Start each fight with 1 Might.' },
  'wax-seal': { name: 'Wax Seal', icon: 'lantern', text: 'Raise max HP by 12 and heal 12.' },
  'storm-bottle': { name: 'Storm Bottle', icon: 'flask', text: 'Your first attack each fight deals 6 extra damage.' },
  'quiet-choir': { name: 'Quiet Choir', icon: 'bell', text: 'Resting heals 50% more.' },
  'anchor-charm': { name: 'Anchor Charm', icon: 'anchor', text: 'Half your Block carries into your next turn.' },
  'moth-jar': { name: 'Moth Jar', icon: 'jar', text: 'Enemies start each fight with 2 Burning.' },
};

export const NODE_INFO = {
  battle: { label: 'Battle', icon: '⚔', hint: 'Fight for gold and a new card.' },
  elite: { label: 'Elite', icon: '♛', hint: 'A hard fight. Win a relic.' },
  shop: { label: 'Shop', icon: '◉', hint: 'Spend gold on cards, a relic, healing.' },
  rest: { label: 'Rest', icon: '☾', hint: 'Heal, or upgrade a card.' },
  boss: { label: 'The Bellkeeper', icon: '♜', hint: 'The final room. End the run — or be ended.' },
};
