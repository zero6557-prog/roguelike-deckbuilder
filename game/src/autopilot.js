// autopilot.js — a greedy climber that plays full runs headlessly.
// It proves there are no soft-locks and gives balance numbers per seed.

import { cardView } from './cards.js';
import { livingEnemies, playCard, endTurn, incomingDamage, usePotion } from './combat.js';
import {
  createRun, availableNodes, enterNode, combatRewards, claimRewards,
  shopBuyCard, shopBuyRelic, shopBuyPotion, restHeal, gainRelic, runScore,
} from './run.js';

function cardPlayValue(run, combat, view, target) {
  const f = view.fx;
  const p = combat.player;
  const incoming = incomingDamage(combat);
  let value = 0;
  if (f.dmg || f.blockDmg !== undefined || f.dmgPerBurn) {
    let base = (f.dmg || 0) + (f.blockDmg !== undefined ? p.block + f.blockDmg : 0);
    if (f.dmgPerBurn && target) base += f.dmgPerBurn * target.burn;
    const per = base + p.str;
    const hits = f.hits || 1;
    if (view.target === 'all') {
      for (const e of livingEnemies(combat)) value += Math.min(per, e.hp) + (per >= e.hp ? 9 : 0);
    } else if (target) {
      value += Math.min(per * hits, target.hp + target.block) + (per * hits >= target.hp + target.block ? 9 : 0);
    }
  }
  if (f.detonate && target) value += Math.min(target.burn * f.detonate, target.hp) + (target.burn >= 3 ? 4 : -3);
  if (f.doubleBurn && target) value += target.burn * 2.4;
  if (f.burn) value += f.burn * 2.3 * (view.target === 'all' ? livingEnemies(combat).length : 1);
  if (f.burnAll) value += f.burnAll * 2.3 * livingEnemies(combat).length;
  if (f.vuln) value += f.vuln * 3.5;
  if (f.weak) value += f.weak * 3 * (view.target === 'all' ? livingEnemies(combat).length : 1);
  if (f.block) {
    const need = Math.max(0, incoming - p.block);
    value += Math.min(f.block, need) * 1.15 + Math.max(0, f.block - need) * 0.3;
  }
  if (f.draw) value += f.draw * 3.6;
  if (f.discardDraw) value += 5;
  if (f.drawPerBurning) value += livingEnemies(combat).filter((e) => e.burn > 0).length * 3.6;
  if (f.energy) value += f.energy * 4.5;
  if (f.str) value += f.str * 5;
  if (f.dex) value += f.dex * 4;
  if (f.power) value += 9;
  if (f.heal) value += f.heal * (run.hp < run.maxHp * 0.6 ? 0.85 : 0.15);
  if (f.addSpark) value += f.addSpark * 3.4;
  if (f.selfDmg) value -= f.selfDmg * 1.1;
  if (f.selfWeak) value -= 2;
  return value / (view.cost + 0.55);
}

export function autopilotCombatTurn(run, combat) {
  // Emergency potion.
  if (run.hp <= 14 && run.potions.includes('healing-draught')) {
    usePotion(run, combat, run.potions.indexOf('healing-draught'));
  }
  let guard = 0;
  while (!combat.over && guard++ < 30) {
    let best = null;
    combat.player.hand.forEach((inst, index) => {
      const view = cardView(inst);
      if (!view.playable || view.cost > combat.player.energy) return;
      const targets = view.target === 'enemy' ? livingEnemies(combat) : [null];
      for (const target of targets) {
        const value = cardPlayValue(run, combat, view, target);
        if (!best || value > best.value) best = { index, target, value };
      }
    });
    if (!best || best.value < 1.1) break;
    const before = combat.player.hand.length;
    playCard(run, combat, best.index, best.target ? best.target.uid : null);
    if (combat.player.hand.length === before && combat.player.energy === 0) break;
  }
  if (!combat.over) endTurn(run, combat);
}

function rewardCardValue(run, inst) {
  const view = cardView(inst);
  const f = view.fx;
  let value = view.rarity === 'rare' ? 16 : view.rarity === 'uncommon' ? 10 : 6;
  value += (f.dmg || 0) * (f.hits || 1) * 0.55;
  value += (f.burn || 0) * 2 + (f.block || 0) * 0.5 + (f.draw || 0) * 3;
  value += (f.str || 0) * 5 + (f.dex || 0) * 4 + (f.power ? 8 : 0);
  if (f.detonate || f.doubleBurn || f.dmgPerBurn) {
    const burnCards = run.deck.filter((c) => cardView(c).fx.burn).length;
    value += burnCards * 1.6;
  }
  value -= view.cost * 1.4;
  return value;
}

function chooseNode(run) {
  const options = availableNodes(run)
    .map((id) => run.map.nodes.find((n) => n.id === id));
  const hpFrac = run.hp / run.maxHp;
  const score = (node) => {
    switch (node.type) {
      case 'boss': return 100;
      case 'treasure': return 60;
      case 'rest': return hpFrac < 0.55 ? 70 : 25;
      case 'elite': return hpFrac > 0.62 ? 55 : 8;
      case 'shop': return run.gold > 90 ? 48 : 20;
      case 'event': return 34;
      default: return 40;
    }
  };
  return options.slice().sort((a, b) => score(b) - score(a))[0];
}

export function autopilotRun(seed, difficultyKey) {
  const run = createRun(seed, difficultyKey || 'flame');
  let guard = 0;
  while (!run.over && guard++ < 60) {
    const node = chooseNode(run);
    if (!node) break;
    const entered = enterNode(run, node.id);
    if (entered.screen === 'combat') {
      const combat = entered.combat;
      let turns = 0;
      while (!combat.over && turns++ < 80) autopilotCombatTurn(run, combat);
      if (combat.over !== 'won') {
        run.over = 'lost';
        break;
      }
      if (node.type === 'elite') run.stats.elites++;
      if (node.type === 'boss') {
        run.over = 'won';
        break;
      }
      const rewards = combatRewards(run, node.type);
      const bestCard = rewards.cards.slice()
        .sort((a, b) => rewardCardValue(run, b) - rewardCardValue(run, a))[0];
      claimRewards(run, rewards, bestCard && rewardCardValue(run, bestCard) > 5 ? bestCard : null);
    } else if (entered.screen === 'treasure') {
      run.gold += entered.gold;
      if (entered.relic) gainRelic(run, entered.relic);
    } else if (entered.screen === 'shop') {
      const shop = entered.shop;
      if (shop.relic && run.gold >= shop.relic.price + 40) shopBuyRelic(run, shop);
      const bestIdx = shop.cards
        .map((item, i) => ({ i, v: rewardCardValue(run, item.inst) - item.price / 14 }))
        .sort((a, b) => b.v - a.v)[0];
      if (bestIdx && bestIdx.v > 4) shopBuyCard(run, shop, bestIdx.i);
      if (run.potions.length < 2) shopBuyPotion(run, shop);
      const junk = run.deck.findIndex((c) => c.id === 'cracked-idol');
      if (junk >= 0 && run.gold >= shop.removePrice) {
        run.gold -= shop.removePrice;
        run.deck.splice(junk, 1);
      }
    } else if (entered.screen === 'rest') {
      if (run.hp < run.maxHp * 0.58) {
        restHeal(run);
      } else {
        const upgradable = run.deck.filter((c) => !c.up && cardView(c).playable);
        if (upgradable.length) {
          upgradable.sort((a, b) => rewardCardValue(run, b) - rewardCardValue(run, a))[0].up = true;
        } else restHeal(run);
      }
    } else if (entered.screen === 'event') {
      const choices = entered.event.choices;
      let choice = choices[0];
      if (run.hp < run.maxHp * 0.4) {
        choice = choices.find((c) => /heal|pray|rest/i.test(c.label)) || choices[choices.length - 1];
      }
      choice.apply(run);
      if (run.hp <= 0) run.over = 'lost';
    }
  }
  return {
    seed, won: run.over === 'won', floor: run.floor, hp: run.hp,
    deckSize: run.deck.length, relics: run.relics.length,
    kills: run.stats.kills, score: runScore(run, run.over === 'won'),
  };
}
