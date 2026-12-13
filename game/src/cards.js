// cards.js — the EMBERDECK card pool: attacks, skills and powers built
// around Burn stacks, Block-as-damage and draw/discard engines.

export const CARDS = {
  // ---- starter deck ----
  'ember-jab': { name: 'Ember Jab', type: 'attack', cost: 1, rarity: 'starter', target: 'enemy', icon: '⚔', fx: { dmg: 6 }, up: { fx: { dmg: 9 } } },
  'ash-guard': { name: 'Ash Guard', type: 'skill', cost: 1, rarity: 'starter', target: 'self', icon: '🛡', fx: { block: 5 }, up: { fx: { block: 8 } } },
  'cinder-slam': { name: 'Cinder Slam', type: 'attack', cost: 2, rarity: 'starter', target: 'enemy', icon: '🔨', fx: { dmg: 9, vuln: 2 }, up: { fx: { dmg: 12, vuln: 3 } } },

  // ---- common attacks ----
  'twin-sparks': { name: 'Twin Sparks', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: '✦', fx: { dmg: 3, hits: 2 }, up: { fx: { dmg: 4 } } },
  'spark-dart': { name: 'Spark Dart', type: 'attack', cost: 0, rarity: 'common', target: 'enemy', icon: '➶', fx: { dmg: 4 }, up: { fx: { dmg: 6 } } },
  'flame-lash': { name: 'Flame Lash', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: '♨', fx: { dmg: 4, burn: 2 }, up: { fx: { dmg: 6, burn: 3 } } },
  'ashen-cut': { name: 'Ashen Cut', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: '🗡', fx: { dmg: 7, burn: 1 }, up: { fx: { dmg: 10, burn: 2 } } },
  'sweeping-flame': { name: 'Sweeping Flame', type: 'attack', cost: 1, rarity: 'common', target: 'all', icon: '🌊', fx: { dmg: 5 }, up: { fx: { dmg: 8 } } },
  'heavy-coal': { name: 'Heavy Coal', type: 'attack', cost: 2, rarity: 'common', target: 'enemy', icon: '●', fx: { dmg: 14 }, up: { fx: { dmg: 19 } } },
  'reckless-blaze': { name: 'Reckless Blaze', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: '💥', fx: { dmg: 12, selfDmg: 2 }, up: { fx: { dmg: 16 } } },
  'kindling-toss': { name: 'Kindling Toss', type: 'attack', cost: 1, rarity: 'common', target: 'enemy', icon: '🪵', fx: { dmg: 5, addSpark: 2 }, up: { fx: { dmg: 8, addSpark: 3 } } },
  'spark': { name: 'Spark', type: 'attack', cost: 0, rarity: 'token', target: 'enemy', icon: '✧', fx: { dmg: 3, burn: 1 }, exhaust: true, up: { fx: { dmg: 5 } } },

  // ---- common skills ----
  'brace': { name: 'Brace', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: '🧱', fx: { block: 8 }, up: { fx: { block: 11 } } },
  'sidestep': { name: 'Sidestep', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: '💨', fx: { block: 5, draw: 1 }, up: { fx: { block: 7, draw: 2 } } },
  'stoke': { name: 'Stoke the Fire', type: 'skill', cost: 0, rarity: 'common', target: 'self', icon: '🔥', fx: { energy: 1 }, exhaust: true, up: { fx: { energy: 2 } } },
  'deep-breath': { name: 'Deep Breath', type: 'skill', cost: 1, rarity: 'common', target: 'self', icon: '🌬', fx: { draw: 2 }, up: { fx: { draw: 3 } } },
  'cinder-veil': { name: 'Cinder Veil', type: 'skill', cost: 2, rarity: 'common', target: 'self', icon: '🌫', fx: { block: 13 }, up: { fx: { block: 17 } } },
  'brand': { name: 'Brand', type: 'skill', cost: 1, rarity: 'common', target: 'enemy', icon: '◉', fx: { vuln: 2, burn: 1 }, up: { fx: { vuln: 3, burn: 2 } } },
  'sap-strength': { name: 'Sap Strength', type: 'skill', cost: 1, rarity: 'common', target: 'enemy', icon: '🕸', fx: { weak: 2 }, up: { fx: { weak: 3 } } },
  'fan-flames': { name: 'Fan the Flames', type: 'skill', cost: 1, rarity: 'common', target: 'enemy', icon: '🪭', fx: { doubleBurn: true, draw: 1 }, up: { cost: 0 } },
  'ashfall': { name: 'Ashfall', type: 'skill', cost: 1, rarity: 'common', target: 'all', icon: '☁', fx: { weak: 1, burn: 1, block: 4 }, up: { fx: { weak: 2, burn: 2, block: 6 } } },
  'second-wind': { name: 'Second Wind', type: 'skill', cost: 2, rarity: 'common', target: 'self', icon: '🍃', fx: { heal: 7 }, exhaust: true, up: { fx: { heal: 11 } } },

  // ---- uncommon ----
  'detonate': { name: 'Detonate', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', icon: '🧨', fx: { detonate: 4 }, up: { fx: { detonate: 6 } } },
  'pyre': { name: 'Pyre', type: 'attack', cost: 2, rarity: 'uncommon', target: 'all', icon: '🔥', fx: { dmg: 7, burn: 2 }, up: { fx: { dmg: 10, burn: 3 } } },
  'bulwark-slam': { name: 'Bulwark Slam', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', icon: '🏰', fx: { blockDmg: 4 }, up: { fx: { blockDmg: 9 } } },
  'ember-feast': { name: 'Ember Feast', type: 'attack', cost: 1, rarity: 'uncommon', target: 'enemy', icon: '🍖', fx: { dmg: 5, dmgPerBurn: 2 }, up: { fx: { dmg: 7, dmgPerBurn: 3 } } },
  'glass-cannon': { name: 'Glass Cannon', type: 'attack', cost: 2, rarity: 'uncommon', target: 'enemy', icon: '🔮', fx: { dmg: 21, selfWeak: 1 }, up: { fx: { dmg: 27 } } },
  'offering': { name: 'Offering', type: 'skill', cost: 0, rarity: 'uncommon', target: 'self', icon: '🩸', fx: { selfDmg: 3, energy: 2, draw: 2 }, exhaust: true, up: { fx: { draw: 3 } } },
  'reshuffle': { name: 'Reshuffle', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', icon: '🔀', fx: { discardDraw: true, block: 3 }, up: { cost: 0, fx: { block: 5 } } },
  'mirror-guard': { name: 'Mirror Guard', type: 'skill', cost: 1, rarity: 'uncommon', target: 'self', icon: '🪞', fx: { block: 6, drawPerBurning: 1 }, up: { fx: { block: 9 } } },
  'battle-fury': { name: 'Battle Fury', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: '😤', fx: { str: 2 }, up: { fx: { str: 3 } } },
  'iron-stance': { name: 'Iron Stance', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: '🗿', fx: { dex: 2 }, up: { fx: { dex: 3 } } },
  'ember-heart': { name: 'Ember Heart', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: '❤', fx: { power: 'emberHeart', powerAmt: 2 }, up: { fx: { powerAmt: 3 } } },
  'ashen-skin': { name: 'Ashen Skin', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: '🛡', fx: { power: 'ashenSkin', powerAmt: 3 }, up: { fx: { powerAmt: 5 } } },
  'furnace': { name: 'Living Furnace', type: 'power', cost: 2, rarity: 'uncommon', target: 'self', icon: '♨', fx: { power: 'furnace', powerAmt: 1 }, up: { cost: 1 } },
  'momentum': { name: 'Momentum', type: 'power', cost: 1, rarity: 'uncommon', target: 'self', icon: '🌀', fx: { power: 'momentum', powerAmt: 1 }, up: { cost: 0 } },

  // ---- rare ----
  'inferno': { name: 'Inferno', type: 'attack', cost: 3, rarity: 'rare', target: 'all', icon: '☄', fx: { dmg: 15, burn: 3 }, up: { fx: { dmg: 20, burn: 4 } } },
  'meteor': { name: 'Meteor Call', type: 'attack', cost: 3, rarity: 'rare', target: 'enemy', icon: '🌠', fx: { dmg: 30, vuln: 2 }, up: { fx: { dmg: 40, vuln: 3 } } },
  'phoenix-feather': { name: 'Phoenix Feather', type: 'power', cost: 2, rarity: 'rare', target: 'self', icon: '🪶', fx: { power: 'phoenix', powerAmt: 30 }, up: { cost: 1 } },
  'avatar-of-ash': { name: 'Avatar of Ash', type: 'power', cost: 3, rarity: 'rare', target: 'self', icon: '👑', fx: { str: 3, dex: 2 }, up: { cost: 2 } },
  'kindle-soul': { name: 'Kindled Soul', type: 'power', cost: 2, rarity: 'rare', target: 'self', icon: '🕯', fx: { power: 'kindle', powerAmt: 1 }, up: { cost: 1 } },
  'wall-of-embers': { name: 'Wall of Embers', type: 'skill', cost: 2, rarity: 'rare', target: 'self', icon: '🧱', fx: { block: 16, burnAll: 2 }, up: { fx: { block: 22, burnAll: 3 } } },
  'heart-of-spire': { name: 'Heart of the Spire', type: 'skill', cost: 2, rarity: 'rare', target: 'self', icon: '💎', fx: { heal: 14, draw: 1 }, exhaust: true, up: { fx: { heal: 20, draw: 2 } } },

  // ---- status / curse (clog the deck) ----
  'soot': { name: 'Soot', type: 'status', cost: null, rarity: 'status', target: 'none', icon: '🌑', fx: {}, exhaust: true, up: {} },
  'cracked-idol': { name: 'Cracked Idol', type: 'curse', cost: null, rarity: 'curse', target: 'none', icon: '🗿', fx: {}, up: {} },
};

export const POWER_NAMES = {
  emberHeart: 'Ember Heart',
  ashenSkin: 'Ashen Skin',
  furnace: 'Living Furnace',
  momentum: 'Momentum',
  phoenix: 'Phoenix Feather',
  kindle: 'Kindled Soul',
};

export function cardView(inst) {
  const base = CARDS[inst.id];
  const fx = Object.assign({}, base.fx);
  let cost = base.cost;
  if (inst.up && base.up) {
    if (base.up.fx) Object.assign(fx, base.up.fx);
    if (base.up.cost !== undefined) cost = base.up.cost;
  }
  return {
    id: inst.id,
    name: base.name + (inst.up ? '+' : ''),
    type: base.type,
    rarity: base.rarity,
    target: base.target,
    icon: base.icon,
    cost,
    fx,
    exhaust: !!base.exhaust,
    up: !!inst.up,
    playable: base.cost !== null,
  };
}

export function describeCard(view) {
  const f = view.fx;
  const lines = [];
  if (view.type === 'status') lines.push('Unplayable. Exhausts at end of turn.');
  if (view.type === 'curse') lines.push('Unplayable. A weight in your deck.');
  if (f.dmg) lines.push('Deal ' + f.dmg + (f.hits > 1 ? ' damage ' + f.hits + ' times.' : ' damage.'));
  if (f.blockDmg !== undefined) lines.push('Deal damage equal to your Block +' + f.blockDmg + '.');
  if (f.dmgPerBurn) lines.push('Deal +' + f.dmgPerBurn + ' damage per Burn on the target.');
  if (f.detonate) lines.push('Consume all Burn on the target: deal ' + f.detonate + ' damage per stack.');
  if (f.doubleBurn) lines.push('Double the Burn on the target.');
  if (f.burn) lines.push('Apply ' + f.burn + ' Burn' + (view.target === 'all' ? ' to ALL enemies.' : '.'));
  if (f.burnAll) lines.push('Apply ' + f.burnAll + ' Burn to ALL enemies.');
  if (f.vuln) lines.push('Apply ' + f.vuln + ' Vulnerable.');
  if (f.weak) lines.push('Apply ' + f.weak + ' Weak' + (view.target === 'all' ? ' to ALL enemies.' : '.'));
  if (f.block) lines.push('Gain ' + f.block + ' Block.');
  if (f.draw) lines.push('Draw ' + f.draw + ' card' + (f.draw > 1 ? 's.' : '.'));
  if (f.drawPerBurning) lines.push('Draw 1 card per burning enemy.');
  if (f.discardDraw) lines.push('Discard your hand, draw that many cards.');
  if (f.energy) lines.push('Gain ' + f.energy + ' Energy.');
  if (f.str) lines.push('Gain ' + f.str + ' Strength.');
  if (f.dex) lines.push('Gain ' + f.dex + ' Dexterity.');
  if (f.heal) lines.push('Heal ' + f.heal + ' HP.');
  if (f.addSpark) lines.push('Add ' + f.addSpark + ' Sparks to your hand.');
  if (f.selfDmg) lines.push('Lose ' + f.selfDmg + ' HP.');
  if (f.selfWeak) lines.push('Gain ' + f.selfWeak + ' Weak.');
  if (f.power === 'emberHeart') lines.push('Burn ticks deal +' + f.powerAmt + ' damage.');
  if (f.power === 'ashenSkin') lines.push('Gain ' + f.powerAmt + ' Block at the start of your turn.');
  if (f.power === 'furnace') lines.push('At end of turn, apply ' + f.powerAmt + ' Burn to ALL enemies.');
  if (f.power === 'momentum') lines.push('Draw +' + f.powerAmt + ' card each turn.');
  if (f.power === 'phoenix') lines.push('The first time you would die, revive at ' + f.powerAmt + '% HP.');
  if (f.power === 'kindle') lines.push('Gain +' + f.powerAmt + ' Energy each turn.');
  if (view.exhaust && view.playable) lines.push('Exhaust.');
  return lines;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'ember-jab', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'ash-guard', up: false });
  deck.push({ id: 'cinder-slam', up: false });
  return deck;
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => {
    const r = CARDS[id].rarity;
    return r === 'common' || r === 'uncommon' || r === 'rare';
  });
}

export function rollCardRewards(rng, count, rareBoost) {
  const pool = rewardPool();
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng.next();
    const want = roll < 0.08 + (rareBoost || 0) ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const options = pool.filter((id) => CARDS[id].rarity === want && !picks.includes(id));
    if (options.length) picks.push(rng.pick(options));
  }
  return picks.map((id) => ({ id, up: false }));
}
