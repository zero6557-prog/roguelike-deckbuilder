// combat.js — turn-based card combat: energy, piles, Block, Burn stacks,
// telegraphed enemy intents and powers. Pure logic, no DOM, so the
// autopilot can play whole runs headlessly.

import { cardView } from './cards.js';
import { ENEMIES, chooseIntent, attackDamage } from './enemies.js';

let nextUid = 1;

export function makeEnemy(run, id) {
  const def = ENEMIES[id];
  const scale = run.difficulty.enemyHp;
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    uid: nextUid++, id, name: def.name, art: def.art, hue: def.hue,
    hp, maxHp: hp, block: 0, str: 0, burn: 0, vuln: 0, weak: 0,
    intent: null, lastKind: null, elite: !!def.elite, boss: !!def.boss,
    enrageStage: 0,
  };
}

export function startCombat(run, enemyIds, kind) {
  const combat = {
    kind, turn: 1, over: null, fx: [], log: [],
    player: {
      block: 0, str: 0, dex: 0, burn: 0, vuln: 0, weak: 0,
      energy: 3, maxEnergy: 3,
      hand: [], drawPile: run.rng.shuffle(run.deck.map((c) => ({ id: c.id, up: c.up }))),
      discard: [], exhaust: [], powers: {},
    },
    enemies: enemyIds.map((id) => makeEnemy(run, id)),
  };
  const p = combat.player;
  if (run.relics.includes('iron-bell')) p.block += 8;
  if (run.relics.includes('ashen-crown')) p.str += 1;
  if (run.relics.includes('stone-skin-idol')) p.dex += 1;
  if (run.relics.includes('ember-charm')) p.energy += 1;
  drawCards(run, combat, 5 + (run.relics.includes('silk-boots') ? 2 : 0));
  for (const e of combat.enemies) e.intent = chooseIntent(e, run.rng, combat.enemies.length);
  combat.log.push(kind === 'boss' ? 'The Cinder Sovereign rises from the throne of ash.' : 'Enemies approach!');
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(run, combat, count) {
  const p = combat.player;
  for (let i = 0; i < count; i++) {
    if (p.hand.length >= 10) return;
    if (!p.drawPile.length) {
      if (!p.discard.length) return;
      p.drawPile = run.rng.shuffle(p.discard);
      p.discard = [];
    }
    p.hand.push(p.drawPile.pop());
  }
}

function pushFx(combat, kind, who, amount, label) {
  combat.fx.push({ kind, who, amount, label: label || '' });
}

export function damageEnemy(run, combat, enemy, amount, ignoreBlock) {
  if (enemy.hp <= 0 || amount <= 0) return;
  let left = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, left);
    enemy.block -= absorbed;
    left -= absorbed;
    if (absorbed > 0) pushFx(combat, 'block', enemy.uid, absorbed);
  }
  if (left > 0) {
    enemy.hp -= left;
    run.stats.damageDealt += left;
    pushFx(combat, 'dmg', enemy.uid, left);
  }
  if (enemy.boss && enemy.hp > 0) {
    const frac = enemy.hp / enemy.maxHp;
    const stage = frac <= 0.33 ? 2 : frac <= 0.66 ? 1 : 0;
    if (stage > enemy.enrageStage) {
      enemy.enrageStage = stage;
      enemy.str += 2;
      combat.log.push('The Sovereign ENRAGES! Strength +2.');
      pushFx(combat, 'text', enemy.uid, 0, 'ENRAGED!');
    }
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills++;
    combat.log.push(enemy.name + ' crumbles to ash.');
    pushFx(combat, 'death', enemy.uid, 0, '☠');
  }
  checkCombatEnd(run, combat);
}

export function damagePlayer(run, combat, amount, ignoreBlock) {
  if (amount <= 0 || combat.over) return;
  const p = combat.player;
  let left = amount;
  if (!ignoreBlock && p.block > 0) {
    const absorbed = Math.min(p.block, left);
    p.block -= absorbed;
    left -= absorbed;
    if (absorbed > 0) pushFx(combat, 'block', 'player', absorbed);
  }
  if (left > 0) {
    run.hp -= left;
    run.stats.damageTaken += left;
    pushFx(combat, 'dmg', 'player', left);
  }
  if (run.hp <= 0) {
    if (p.powers.phoenix && !p.phoenixUsed) {
      p.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * p.powers.phoenix / 100));
      combat.log.push('Phoenix Feather! You rise from the ashes.');
      pushFx(combat, 'heal', 'player', run.hp, 'REBORN');
      return;
    }
    if (run.relics.includes('phoenix-egg') && !run.phoenixEggUsed) {
      run.phoenixEggUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.5));
      combat.log.push('The Phoenix Egg hatches! You live again.');
      pushFx(combat, 'heal', 'player', run.hp, 'REBORN');
      return;
    }
    run.hp = 0;
    combat.over = 'lost';
  }
}

function checkCombatEnd(run, combat) {
  if (!combat.over && livingEnemies(combat).length === 0) combat.over = 'won';
}

export function healPlayer(run, combat, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) pushFx(combat, 'heal', 'player', run.hp - before);
}

function applyBurn(combat, enemy, stacks) {
  enemy.burn += stacks;
  pushFx(combat, 'burn', enemy.uid, stacks, '🔥' + enemy.burn);
}

export function canPlay(combat, handIndex) {
  const inst = combat.player.hand[handIndex];
  if (!inst) return false;
  const view = cardView(inst);
  return view.playable && view.cost <= combat.player.energy && !combat.over;
}

export function playCard(run, combat, handIndex, targetUid) {
  const p = combat.player;
  const inst = p.hand[handIndex];
  if (!inst || combat.over) return { ok: false };
  const view = cardView(inst);
  if (!view.playable) return { ok: false, error: 'That card cannot be played.' };
  if (view.cost > p.energy) return { ok: false, error: 'Not enough Energy.' };
  const living = livingEnemies(combat);
  let targets = [];
  if (view.target === 'enemy') {
    const chosen = living.find((e) => e.uid === targetUid) || living[0];
    if (!chosen) return { ok: false };
    targets = [chosen];
  } else if (view.target === 'all') {
    targets = living;
  }
  p.energy -= view.cost;
  p.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  const f = view.fx;
  combat.log.push('You play ' + view.name + '.');

  if (f.selfDmg) damagePlayer(run, combat, f.selfDmg, true);
  if (f.selfWeak) p.weak += f.selfWeak;
  if (f.str) { p.str += f.str; pushFx(combat, 'text', 'player', 0, '💪+' + f.str); }
  if (f.dex) { p.dex += f.dex; pushFx(combat, 'text', 'player', 0, 'Dex +' + f.dex); }
  if (f.power) {
    p.powers[f.power] = (p.powers[f.power] || 0) + f.powerAmt;
    pushFx(combat, 'text', 'player', 0, '✦ ' + view.name);
  }
  if (f.block) {
    const gained = f.block + p.dex;
    p.block += gained;
    pushFx(combat, 'block', 'player', gained, '🛡+' + gained);
  }
  if (f.energy) { p.energy += f.energy; pushFx(combat, 'text', 'player', 0, '⚡+' + f.energy); }
  if (f.heal) healPlayer(run, combat, f.heal);

  for (const enemy of targets) {
    if (f.doubleBurn && enemy.burn > 0) applyBurn(combat, enemy, enemy.burn);
    if (f.burn) applyBurn(combat, enemy, f.burn);
    if (f.vuln) { enemy.vuln += f.vuln; pushFx(combat, 'text', enemy.uid, 0, 'Vulnerable'); }
    if (f.weak) { enemy.weak += f.weak; pushFx(combat, 'text', enemy.uid, 0, 'Weak'); }
    if (f.detonate && enemy.burn > 0) {
      const boom = enemy.burn * f.detonate;
      enemy.burn = 0;
      damageEnemy(run, combat, enemy, withVuln(boom, enemy));
    }
    if (f.dmg || f.blockDmg !== undefined || f.dmgPerBurn) {
      let base = (f.dmg || 0) + (f.blockDmg !== undefined ? p.block + f.blockDmg : 0);
      if (f.dmgPerBurn) base += f.dmgPerBurn * enemy.burn;
      const hits = f.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let dmg = base + (f.blockDmg !== undefined ? 0 : p.str + (run.relics.includes('whetstone') ? 1 : 0));
        if (p.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(run, combat, enemy, withVuln(Math.max(0, dmg), enemy));
      }
    }
  }
  if (f.burnAll) for (const e of livingEnemies(combat)) applyBurn(combat, e, f.burnAll);
  if (f.addSpark) {
    for (let i = 0; i < f.addSpark && p.hand.length < 10; i++) p.hand.push({ id: 'spark', up: false });
  }
  if (f.discardDraw) {
    const count = p.hand.length;
    p.discard.push(...p.hand);
    p.hand = [];
    drawCards(run, combat, count);
  }
  if (f.drawPerBurning) drawCards(run, combat, livingEnemies(combat).filter((e) => e.burn > 0).length);
  if (f.draw) drawCards(run, combat, f.draw);

  if (view.type === 'power' || view.exhaust) p.exhaust.push(inst);
  else p.discard.push(inst);
  checkCombatEnd(run, combat);
  return { ok: true };
}

function withVuln(dmg, enemy) {
  return enemy.vuln > 0 ? Math.floor(dmg * 1.5) : dmg;
}

export function usePotion(run, combat, potionIndex) {
  const id = run.potions[potionIndex];
  if (!id || combat.over) return { ok: false };
  run.potions.splice(potionIndex, 1);
  const p = combat.player;
  if (id === 'healing-draught') healPlayer(run, combat, 18);
  if (id === 'energy-tonic') { p.energy += 2; pushFx(combat, 'text', 'player', 0, '⚡+2'); }
  if (id === 'iron-elixir') { p.block += 14; pushFx(combat, 'block', 'player', 14, '🛡+14'); }
  if (id === 'fury-draught') { p.str += 2; pushFx(combat, 'text', 'player', 0, '💪+2'); }
  if (id === 'firebomb') for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, 14);
  combat.log.push('You use a potion.');
  checkCombatEnd(run, combat);
  return { ok: true };
}

export function incomingDamage(combat) {
  let total = 0;
  for (const e of livingEnemies(combat)) {
    if (e.intent && e.intent.kind === 'attack') {
      total += attackDamage(e.intent.dmg, e, combat.player) * (e.intent.hits || 1);
    }
  }
  return total;
}

function tickBurnOnEnemy(run, combat, enemy) {
  if (enemy.burn <= 0 || enemy.hp <= 0) return;
  const bonus = combat.player.powers.emberHeart || 0;
  const dmg = enemy.burn + bonus;
  enemy.burn = Math.max(0, enemy.burn - 1);
  pushFx(combat, 'burn', enemy.uid, dmg, '🔥-' + dmg);
  damageEnemy(run, combat, enemy, dmg, true);
}

function executeIntent(run, combat, enemy) {
  const move = enemy.intent;
  const p = combat.player;
  if (!move) return;
  combat.log.push(enemy.name + ' acts.');
  switch (move.kind) {
    case 'attack': {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !combat.over; h++) {
        damagePlayer(run, combat, attackDamage(move.dmg, enemy, p) * run.difficulty.enemyDmg | 0, false);
      }
      if (move.burnPlayer && !combat.over) {
        p.burn += move.burnPlayer;
        pushFx(combat, 'burn', 'player', move.burnPlayer, '🔥' + p.burn);
      }
      break;
    }
    case 'block':
      enemy.block += move.amt;
      pushFx(combat, 'block', enemy.uid, move.amt, '🛡+' + move.amt);
      break;
    case 'blockBuff':
      enemy.block += move.amt;
      enemy.str += move.str;
      pushFx(combat, 'text', enemy.uid, 0, '🛡💪');
      break;
    case 'buff':
      enemy.str += move.str;
      pushFx(combat, 'text', enemy.uid, 0, '💪+' + move.str);
      break;
    case 'buffAll':
      for (const e of livingEnemies(combat)) e.str += move.str;
      pushFx(combat, 'text', enemy.uid, 0, '📣💪');
      break;
    case 'debuff':
      if (move.vuln) p.vuln += move.vuln;
      if (move.weak) p.weak += move.weak;
      pushFx(combat, 'text', 'player', 0, '☠');
      break;
    case 'soot':
      for (let i = 0; i < move.count; i++) p.discard.push({ id: 'soot', up: false });
      pushFx(combat, 'text', 'player', 0, '🌑 Soot');
      break;
    case 'burnPlayer':
      p.burn += move.amt;
      pushFx(combat, 'burn', 'player', move.amt, '🔥' + p.burn);
      break;
    case 'summon': {
      if (livingEnemies(combat).length < 3) {
        const minion = makeEnemy(run, move.id);
        minion.intent = chooseIntent(minion, run.rng, livingEnemies(combat).length + 1);
        combat.enemies.push(minion);
        pushFx(combat, 'text', minion.uid, 0, '✦');
        combat.log.push(enemy.name + ' summons a ' + minion.name + '!');
      } else {
        enemy.block += 10;
      }
      break;
    }
  }
}

export function endTurn(run, combat) {
  if (combat.over) return;
  const p = combat.player;
  run.stats.turns++;
  // Furnace power scorches everything as your turn ends.
  if (p.powers.furnace) {
    for (const e of livingEnemies(combat)) applyBurn(combat, e, p.powers.furnace);
  }
  // Hand: Soot exhausts, the rest is discarded.
  let sootDraws = 0;
  for (const inst of p.hand) {
    if (inst.id === 'soot') {
      p.exhaust.push(inst);
      if (run.relics.includes('soot-filter')) sootDraws++;
    } else {
      p.discard.push(inst);
    }
  }
  p.hand = [];
  if (p.weak > 0) p.weak--;

  // Enemy phase.
  for (const enemy of combat.enemies.slice()) {
    if (combat.over) break;
    if (enemy.hp <= 0) continue;
    tickBurnOnEnemy(run, combat, enemy);
    if (enemy.hp <= 0 || combat.over) continue;
    enemy.block = 0;
    executeIntent(run, combat, enemy);
  }
  checkCombatEnd(run, combat);
  if (combat.over) return;

  // Round-end debuff decay.
  for (const e of livingEnemies(combat)) {
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
  }
  if (p.vuln > 0) p.vuln--;

  // New player turn.
  combat.turn++;
  p.block = 0;
  if (p.burn > 0) {
    const dmg = p.burn;
    p.burn = Math.max(0, p.burn - 1);
    pushFx(combat, 'burn', 'player', dmg, '🔥-' + dmg);
    damagePlayer(run, combat, dmg, true);
    if (combat.over) return;
  }
  p.energy = p.maxEnergy + (p.powers.kindle || 0);
  if (p.powers.ashenSkin) {
    p.block += p.powers.ashenSkin + p.dex;
    pushFx(combat, 'block', 'player', p.powers.ashenSkin, '🛡');
  }
  drawCards(run, combat, 5 + (p.powers.momentum || 0) + sootDraws);
  for (const e of livingEnemies(combat)) {
    e.intent = chooseIntent(e, run.rng, livingEnemies(combat).length);
  }
}
