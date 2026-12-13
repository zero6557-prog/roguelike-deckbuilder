// enemies.js — the Cinder Court's creatures and how they telegraph intent.
// Every move is announced a full turn ahead so the player can plan around it.

export const ENEMIES = {
  'cinder-imp': {
    name: 'Cinder Imp', art: 'imp', tier: 1, hp: [27, 33], hue: 18,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 6 } },
      { w: 2, move: { kind: 'soot', count: 1 } },
      { w: 1, move: { kind: 'block', amt: 6 } },
    ],
  },
  'ash-hound': {
    name: 'Ash Hound', art: 'hound', tier: 1, hp: [24, 30], hue: 28,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 3, hits: 2 } },
      { w: 2, move: { kind: 'buff', str: 2 } },
      { w: 2, move: { kind: 'attack', dmg: 8 } },
    ],
  },
  'soot-sprite': {
    name: 'Soot Sprite', art: 'sprite', tier: 1, hp: [19, 24], hue: 265,
    moves: [
      { w: 2, move: { kind: 'debuff', weak: 1, vuln: 1 } },
      { w: 3, move: { kind: 'attack', dmg: 5 } },
      { w: 1, move: { kind: 'buff', str: 1 } },
    ],
  },
  'coal-golem': {
    name: 'Coal Golem', art: 'golem', tier: 1, hp: [42, 50], hue: 220,
    moves: [
      { w: 2, move: { kind: 'block', amt: 10 } },
      { w: 3, move: { kind: 'attack', dmg: 10 } },
      { w: 1, move: { kind: 'attack', dmg: 14 } },
    ],
  },
  'bell-wraith': {
    name: 'Bell Wraith', art: 'wraith', tier: 1, hp: [31, 37], hue: 190,
    moves: [
      { w: 2, move: { kind: 'debuff', vuln: 2 } },
      { w: 3, move: { kind: 'attack', dmg: 7 } },
      { w: 1, move: { kind: 'attack', dmg: 4, hits: 2 } },
    ],
  },
  'ember-serpent': {
    name: 'Ember Serpent', art: 'serpent', tier: 1, hp: [29, 35], hue: 8,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 6, burnPlayer: 1 } },
      { w: 2, move: { kind: 'burnPlayer', amt: 3 } },
      { w: 1, move: { kind: 'block', amt: 7 } },
    ],
  },
  'furnace-knight': {
    name: 'Furnace Knight', art: 'knight', tier: 2, hp: [52, 60], hue: 35,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 11 } },
      { w: 2, move: { kind: 'blockBuff', amt: 8, str: 1 } },
      { w: 2, move: { kind: 'attack', dmg: 6, hits: 2 } },
    ],
  },
  'smoke-assassin': {
    name: 'Smoke Assassin', art: 'assassin', tier: 2, hp: [38, 45], hue: 280,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 4, hits: 3 } },
      { w: 2, move: { kind: 'debuff', weak: 2 } },
      { w: 2, move: { kind: 'attack', dmg: 13 } },
    ],
  },
  'pyre-witch': {
    name: 'Pyre Witch', art: 'witch', tier: 2, hp: [40, 47], hue: 320,
    moves: [
      { w: 2, move: { kind: 'soot', count: 2 } },
      { w: 2, move: { kind: 'buffAll', str: 1 } },
      { w: 3, move: { kind: 'attack', dmg: 9, burnPlayer: 1 } },
    ],
  },
  'obsidian-brute': {
    name: 'Obsidian Brute', art: 'brute', tier: 2, hp: [68, 78], hue: 240,
    moves: [
      { w: 2, move: { kind: 'attack', dmg: 16 } },
      { w: 2, move: { kind: 'block', amt: 14 } },
      { w: 1, move: { kind: 'buff', str: 3 } },
    ],
  },
  'mirror-shade': {
    name: 'Mirror Shade', art: 'shade', tier: 2, hp: [44, 52], hue: 200,
    moves: [
      { w: 2, move: { kind: 'block', amt: 12 } },
      { w: 3, move: { kind: 'attack', dmg: 9 } },
      { w: 2, move: { kind: 'debuff', vuln: 2, weak: 1 } },
    ],
  },
  'magma-hound': {
    name: 'Twin-Headed Magma Hound', art: 'magmahound', tier: 3, elite: true, hp: [86, 96], hue: 12,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 5, hits: 3 } },
      { w: 2, move: { kind: 'buff', str: 2 } },
      { w: 2, move: { kind: 'attack', dmg: 15 } },
    ],
  },
  'bellkeeper': {
    name: 'The Bellkeeper', art: 'bellkeeper', tier: 3, elite: true, hp: [78, 88], hue: 175,
    moves: [
      { w: 2, move: { kind: 'summon', id: 'soot-sprite' } },
      { w: 3, move: { kind: 'attack', dmg: 10 } },
      { w: 2, move: { kind: 'debuff', vuln: 2, weak: 1 } },
      { w: 1, move: { kind: 'buffAll', str: 1 } },
    ],
  },
  'ashen-duelist': {
    name: 'Ashen Duelist', art: 'duelist', tier: 3, elite: true, hp: [82, 92], hue: 45,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 8, hits: 2 } },
      { w: 2, move: { kind: 'blockBuff', amt: 10, str: 2 } },
      { w: 2, move: { kind: 'attack', dmg: 18 } },
    ],
  },
  'cinder-sovereign': {
    name: 'The Cinder Sovereign', art: 'sovereign', tier: 4, boss: true, hp: [185, 185], hue: 0,
    moves: [
      { w: 3, move: { kind: 'attack', dmg: 14 } },
      { w: 2, move: { kind: 'attack', dmg: 6, hits: 3 } },
      { w: 2, move: { kind: 'summon', id: 'cinder-imp' } },
      { w: 2, move: { kind: 'debuff', vuln: 2, weak: 1 } },
      { w: 1, move: { kind: 'blockBuff', amt: 16, str: 2 } },
    ],
  },
};

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['cinder-sovereign'];
  if (kind === 'elite') return [rng.pick(['magma-hound', 'bellkeeper', 'ashen-duelist'])];
  const tier1 = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 1);
  const tier2 = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 2);
  if (floor <= 2) return rng.chance(0.45) ? [rng.pick(tier1), rng.pick(tier1)] : [rng.pick(tier1)];
  if (floor <= 5) {
    const roll = rng.next();
    if (roll < 0.35) return [rng.pick(tier1), rng.pick(tier1)];
    if (roll < 0.7) return [rng.pick(tier2)];
    return [rng.pick(tier2), rng.pick(tier1)];
  }
  const roll = rng.next();
  if (roll < 0.4) return [rng.pick(tier2), rng.pick(tier1)];
  if (roll < 0.75) return [rng.pick(tier2)];
  return [rng.pick(tier2), rng.pick(tier2)];
}

export function chooseIntent(enemy, rng, livingCount) {
  const def = ENEMIES[enemy.id];
  let options = def.moves;
  // No summoning past a full stage, no buffing forever.
  options = options.filter((o) => {
    if (o.move.kind === 'summon' && livingCount >= 3) return false;
    if ((o.move.kind === 'buff' || o.move.kind === 'buffAll') && enemy.lastKind === o.move.kind) return false;
    if (o.move.kind === 'block' && enemy.lastKind === 'block') return false;
    return true;
  });
  if (!options.length) options = def.moves;
  const move = rng.weighted(options.map((o) => ({ weight: o.w, value: o.move })));
  enemy.lastKind = move.kind;
  return Object.assign({}, move);
}

export function intentLabel(move, enemy, player) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': {
      const per = attackDamage(move.dmg, enemy, player);
      return '⚔ ' + per + (move.hits > 1 ? '×' + move.hits : '');
    }
    case 'block': return '🛡 ' + move.amt;
    case 'blockBuff': return '🛡 ' + move.amt + ' · 💪+' + move.str;
    case 'buff': return '💪 +' + move.str;
    case 'buffAll': return '📣 All 💪+' + move.str;
    case 'debuff': {
      const bits = [];
      if (move.vuln) bits.push('Vulnerable ' + move.vuln);
      if (move.weak) bits.push('Weak ' + move.weak);
      return '☠ ' + bits.join(' · ');
    }
    case 'soot': return '🌑 Soot ×' + move.count;
    case 'burnPlayer': return '🔥 Burn ' + move.amt;
    case 'summon': return '✦ Summon';
    default: return move.kind;
  }
}

export function attackDamage(base, attacker, defender) {
  let dmg = base + (attacker.str || 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender && defender.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
