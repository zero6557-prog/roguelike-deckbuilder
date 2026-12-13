// run.js — one climb of the Ember Spire: map travel, rewards, shops,
// rest sites and mystery events between the fights.

import { makeRng } from './rng.js';
import { starterDeck, rollCardRewards, cardView } from './cards.js';
import { encounterFor } from './enemies.js';
import { rollRelic, rollPotion } from './relics.js';
import { generateMap, reachableNodes } from './mapgen.js';
import { startCombat } from './combat.js';

export const DIFFICULTIES = {
  ember: { key: 'ember', label: 'Ember', enemyHp: 0.9, enemyDmg: 0.9, scoreMult: 1, text: 'A gentler climb. Learn the cards.' },
  flame: { key: 'flame', label: 'Flame', enemyHp: 0.94, enemyDmg: 0.95, scoreMult: 1.5, text: 'The intended fire.' },
  inferno: { key: 'inferno', label: 'Inferno', enemyHp: 1.1, enemyDmg: 1.08, scoreMult: 2.2, text: 'The Court shows no mercy.' },
};

export function createRun(seed, difficultyKey) {
  const rng = makeRng(seed);
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.flame;
  return {
    seed, difficulty, rng,
    hp: 80, maxHp: 80, gold: 75,
    deck: starterDeck(), relics: [], potions: ['healing-draught'],
    map: generateMap(rng), currentNodeId: null, floor: 0, path: [],
    phoenixEggUsed: false, over: null,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, turns: 0, elites: 0, goldEarned: 0 },
  };
}

export function availableNodes(run) {
  return reachableNodes(run.map, run.currentNodeId);
}

export function enterNode(run, nodeId) {
  const node = run.map.nodes.find((n) => n.id === nodeId);
  node.visited = true;
  run.currentNodeId = nodeId;
  run.path.push(nodeId);
  run.floor = node.row + 1;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    const enemies = encounterFor(run.rng, node.row, node.type);
    return { screen: 'combat', combat: startCombat(run, enemies, node.type), node };
  }
  if (node.type === 'treasure') {
    const relic = rollRelic(run.rng, run.relics);
    const gold = run.rng.int(35, 70);
    return { screen: 'treasure', relic, gold, node };
  }
  if (node.type === 'shop') return { screen: 'shop', shop: makeShop(run), node };
  if (node.type === 'rest') return { screen: 'rest', node };
  return { screen: 'event', event: rollEvent(run), node };
}

export function combatRewards(run, kind) {
  let gold = kind === 'elite' ? run.rng.int(55, 85) : run.rng.int(18, 38);
  if (run.relics.includes('lucky-coin')) gold = Math.round(gold * 1.3);
  const cardCount = kind === 'elite' && run.relics.includes('war-horn') ? 4 : 3;
  const cards = kind === 'boss' ? [] : rollCardRewards(run.rng, cardCount, kind === 'elite' ? 0.1 : 0);
  const potionChance = run.relics.includes('bottomless-pouch') ? 0.7 : 0.35;
  const potion = kind !== 'boss' && run.rng.chance(potionChance) ? rollPotion(run.rng) : null;
  const relic = kind === 'elite' ? rollRelic(run.rng, run.relics) : null;
  return { gold, cards, potion, relic };
}

export function claimRewards(run, rewards, chosenCard) {
  run.gold += rewards.gold;
  run.stats.goldEarned += rewards.gold;
  if (chosenCard) run.deck.push(chosenCard);
  if (rewards.potion && run.potions.length < 3) run.potions.push(rewards.potion);
  if (rewards.relic) gainRelic(run, rewards.relic);
  if (run.relics.includes('blood-vial')) run.hp = Math.min(run.maxHp, run.hp + 3);
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'glass-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  if (relicId === 'bottomless-pouch') run.gold += 90;
}

export function makeShop(run) {
  const discount = run.relics.includes('merchant-seal') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollCardRewards(run.rng, 4, 0.06).map((inst) => {
    const view = cardView(inst);
    const base = view.rarity === 'rare' ? 150 : view.rarity === 'uncommon' ? 95 : 55;
    return { inst, price: price(base + run.rng.int(-8, 12)), sold: false };
  });
  const relic = rollRelic(run.rng, run.relics);
  return {
    cards,
    relic: relic ? { id: relic, price: price(160), sold: false } : null,
    potion: { id: rollPotion(run.rng), price: price(45), sold: false },
    removePrice: price(75), removed: false,
  };
}

export function shopBuyCard(run, shop, index) {
  const item = shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(item.inst);
  return true;
}

export function shopBuyRelic(run, shop) {
  if (!shop.relic || shop.relic.sold || run.gold < shop.relic.price) return false;
  run.gold -= shop.relic.price;
  shop.relic.sold = true;
  gainRelic(run, shop.relic.id);
  return true;
}

export function shopBuyPotion(run, shop) {
  if (shop.potion.sold || run.gold < shop.potion.price || run.potions.length >= 3) return false;
  run.gold -= shop.potion.price;
  shop.potion.sold = true;
  run.potions.push(shop.potion.id);
  return true;
}

const EVENTS = [
  {
    id: 'shrine', title: 'Shrine of First Sparks', icon: '🕯',
    text: 'A shrine of unlit candles. One flame still burns, waiting for an offering.',
    choices: [
      { label: 'Offer 8 HP — upgrade a random card', apply(run) {
        run.hp = Math.max(1, run.hp - 8);
        const upgradable = run.deck.filter((c) => !c.up && cardView(c).playable);
        if (upgradable.length) {
          const card = run.rng.pick(upgradable);
          card.up = true;
          return 'The flame leaps to your ' + cardView(card).name + '. It burns brighter now.';
        }
        return 'The flame gutters. Nothing left to improve.';
      } },
      { label: 'Pray — heal 14 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 14);
        return 'Warmth spreads through you. +14 HP.';
      } },
      { label: 'Walk away', apply() { return 'You leave the candles to the dark.'; } },
    ],
  },
  {
    id: 'gambler', title: 'The Ash Gambler', icon: '🎲',
    text: 'A masked figure shuffles a deck of bone cards. "One wager, climber?"',
    choices: [
      { label: 'Wager 50 gold — double or nothing', apply(run) {
        if (run.gold < 50) return 'You cannot cover the wager. The gambler shrugs.';
        run.gold -= 50;
        if (run.rng.chance(0.55)) { run.gold += 110; return 'The bone card flips: a crown! You win 110 gold.'; }
        return 'A skull. The gambler pockets your 50 gold.';
      } },
      { label: 'Buy a mystery card (40 gold)', apply(run) {
        if (run.gold < 40) return 'Not enough gold.';
        run.gold -= 40;
        const card = rollCardRewards(run.rng, 1, 0.15)[0];
        run.deck.push(card);
        return 'You receive ' + cardView(card).name + '.';
      } },
      { label: 'Decline', apply() { return 'The gambler bows and vanishes into smoke.'; } },
    ],
  },
  {
    id: 'forge', title: 'Abandoned Forge', icon: '⚒',
    text: 'The forge is cold, but the tools remain. Something here can be remade.',
    choices: [
      { label: 'Reforge — remove a random starter card', apply(run) {
        const idx = run.deck.findIndex((c) => cardView(c).rarity === 'starter');
        if (idx >= 0) {
          const gone = run.deck.splice(idx, 1)[0];
          return 'You melt down ' + cardView(gone).name + '. Your deck is leaner.';
        }
        return 'Nothing basic left to melt.';
      } },
      { label: 'Stoke it — gain a relic, lose 10 HP', apply(run) {
        run.hp = Math.max(1, run.hp - 10);
        const relic = rollRelic(run.rng, run.relics);
        if (relic) { gainRelic(run, relic); return 'From the coals you pull a treasure. It costs you 10 HP.'; }
        run.gold += 60;
        return 'Only slag and 60 gold. It costs you 10 HP.';
      } },
      { label: 'Leave it cold', apply() { return 'You move on.'; } },
    ],
  },
  {
    id: 'mirror', title: 'Mirror of Smoke', icon: '🪞',
    text: 'Your reflection is holding cards you do not own. It offers a trade.',
    choices: [
      { label: 'Trade — duplicate your best card, gain a Cracked Idol', apply(run) {
        const playable = run.deck.filter((c) => cardView(c).playable);
        const best = playable.slice().sort((a, b) => (cardView(b).fx.dmg || 0) - (cardView(a).fx.dmg || 0))[0];
        if (best) run.deck.push({ id: best.id, up: best.up });
        run.deck.push({ id: 'cracked-idol', up: false });
        return 'Two of a kind, and a weight besides. The mirror smiles.';
      } },
      { label: 'Shatter it — gain 70 gold, lose 6 HP', apply(run) {
        run.gold += 70;
        run.hp = Math.max(1, run.hp - 6);
        return 'Shards and coins. +70 gold, -6 HP.';
      } },
      { label: 'Look away', apply() { return 'Your reflection keeps its secrets.'; } },
    ],
  },
  {
    id: 'beggar', title: 'The Ember Beggar', icon: '🧙',
    text: 'An old keeper of the lower floors holds out a bowl. "A coin for the road up?"',
    choices: [
      { label: 'Give 30 gold — receive a potion and a blessing', apply(run) {
        if (run.gold < 30) return 'Your purse is too light.';
        run.gold -= 30;
        if (run.potions.length < 3) run.potions.push(rollPotion(run.rng));
        run.maxHp += 4;
        run.hp += 4;
        return '"The Court remembers kindness." +4 Max HP and a potion.';
      } },
      { label: 'Give nothing', apply() { return 'The beggar nods, unsurprised.'; } },
    ],
  },
  {
    id: 'library', title: 'Burned Library', icon: '📚',
    text: 'Shelves of ash, but some pages survived the fire that made this place.',
    choices: [
      { label: 'Read — add a rare card, lose 8 HP', apply(run) {
        run.hp = Math.max(1, run.hp - 8);
        const rares = rollCardRewards(run.rng, 6, 0.9).filter((c) => cardView(c).rarity === 'rare');
        const card = rares[0] || rollCardRewards(run.rng, 1, 0)[0];
        run.deck.push(card);
        return 'You memorise ' + cardView(card).name + ' as the page crumbles. -8 HP.';
      } },
      { label: 'Rest among the shelves — heal 10 HP', apply(run) {
        run.hp = Math.min(run.maxHp, run.hp + 10);
        return 'Quiet, for once. +10 HP.';
      } },
      { label: 'Leave', apply() { return 'Ash underfoot, you climb on.'; } },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

export function restHeal(run) {
  const amount = Math.round(run.maxHp * 0.3);
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return amount;
}

export function runScore(run, won) {
  const s = run.stats;
  const base = run.floor * 100 + s.kills * 25 + s.elites * 150 + run.deck.length * 5 + run.relics.length * 40 + (won ? 1000 + run.hp * 5 : 0);
  return Math.round(base * run.difficulty.scoreMult);
}
