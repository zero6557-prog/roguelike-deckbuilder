// main.js — EMBERDECK boot, screen flow, mouse + keyboard input,
// save/continue, autopilot demo and deterministic screenshot setups.

import { cardView } from './cards.js';
import { playCard, endTurn, usePotion, livingEnemies, startCombat } from './combat.js';
import {
  createRun, enterNode, combatRewards, claimRewards, gainRelic,
  shopBuyCard, shopBuyRelic, shopBuyPotion, restHeal, DIFFICULTIES,
} from './run.js';
import { autopilotRun } from './autopilot.js';
import { makeRng, randomSeedWord } from './rng.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const SAVE_KEY = 'emberdeck-save-v1';
const ui = {
  screen: 'title', run: null, combat: null, node: null,
  rewards: null, shop: null, event: null, eventResult: null, treasure: null,
  selectedCard: null, modal: null, pickContext: null, message: '',
  difficulty: 'flame', seedInput: randomSeedWord(makeRng(String(Date.now()))),
  muted: false, hasSave: !!localStorage.getItem(SAVE_KEY), demoResult: '',
};
let fxTimer = null;
let toastTimer = null;

function render() {
  document.getElementById('app').innerHTML = renderApp(ui);
}

function toast(text) {
  ui.message = text;
  render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.message = ''; render(); }, 2400);
}

function scheduleFxClear() {
  clearTimeout(fxTimer);
  fxTimer = setTimeout(() => {
    if (ui.combat) { ui.combat.fx = []; if (ui.screen === 'combat') render(); }
  }, 1150);
}

function saveRun() {
  if (!ui.run || ui.run.over) return;
  const r = ui.run;
  localStorage.setItem(SAVE_KEY, JSON.stringify({
    seed: r.seed, diff: r.difficulty.key, hp: r.hp, maxHp: r.maxHp, gold: r.gold,
    deck: r.deck, relics: r.relics, potions: r.potions, map: r.map,
    currentNodeId: r.currentNodeId, floor: r.floor, path: r.path,
    phoenixEggUsed: r.phoenixEggUsed, stats: r.stats, rngState: r.rng.state,
  }));
  ui.hasSave = true;
}

function loadRun() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data) return false;
    const run = createRun(data.seed, data.diff);
    Object.assign(run, {
      hp: data.hp, maxHp: data.maxHp, gold: data.gold, deck: data.deck,
      relics: data.relics, potions: data.potions, map: data.map,
      currentNodeId: data.currentNodeId, floor: data.floor, path: data.path || [],
      phoenixEggUsed: data.phoenixEggUsed, stats: data.stats,
    });
    run.rng.state = data.rngState;
    ui.run = run;
    ui.screen = 'map';
    return true;
  } catch (err) {
    return false;
  }
}

function startRun(seed, difficulty) {
  ui.run = createRun(seed || ui.seedInput || 'ember-7', difficulty || ui.difficulty);
  ui.combat = null;
  ui.selectedCard = null;
  ui.modal = null;
  ui.screen = 'map';
  saveRun();
  render();
}

function goMap() {
  ui.screen = 'map';
  ui.combat = null;
  ui.selectedCard = null;
  ui.eventResult = null;
  saveRun();
  render();
}

function finishCombatIfOver() {
  const combat = ui.combat;
  if (!combat || !combat.over) return false;
  ui.selectedCard = null;
  if (combat.over === 'lost') {
    ui.run.over = 'lost';
    localStorage.removeItem(SAVE_KEY);
    ui.hasSave = false;
    sfx('death');
    setTimeout(() => { ui.screen = 'gameover'; render(); }, 900);
    render();
    return true;
  }
  if (ui.node.type === 'elite') ui.run.stats.elites++;
  if (ui.node.type === 'boss') {
    ui.run.over = 'won';
    localStorage.removeItem(SAVE_KEY);
    ui.hasSave = false;
    sfx('win');
    setTimeout(() => { ui.screen = 'victory'; render(); }, 1100);
    render();
    return true;
  }
  ui.rewards = combatRewards(ui.run, ui.node.type);
  sfx('coin');
  setTimeout(() => { ui.screen = 'reward'; render(); }, 850);
  render();
  return true;
}

function tryPlayCard(handIndex, targetUid) {
  const combat = ui.combat;
  const inst = combat.player.hand[handIndex];
  if (!inst) return;
  const view = cardView(inst);
  if (!view.playable) { toast(view.name + ' cannot be played.'); return; }
  if (view.cost > combat.player.energy) { toast('Not enough Energy for ' + view.name + '.'); return; }
  if (view.target === 'enemy' && targetUid === null && livingEnemies(combat).length > 1) {
    ui.selectedCard = ui.selectedCard === handIndex ? null : handIndex;
    sfx('click');
    render();
    return;
  }
  const result = playCard(ui.run, combat, handIndex, targetUid);
  ui.selectedCard = null;
  if (result.ok) {
    sfx(view.type === 'attack' ? 'hit' : view.fx.block ? 'block' : 'card');
    if (!finishCombatIfOver()) { render(); scheduleFxClear(); }
  }
}

const actions = {
  'difficulty': (idx) => { ui.difficulty = idx; sfx('click'); render(); },
  'random-seed': () => { ui.seedInput = randomSeedWord(makeRng(String(Date.now()) + Math.random())); render(); },
  'start': () => {
    const input = document.getElementById('seed-input');
    if (input && input.value.trim()) ui.seedInput = input.value.trim();
    sfx('turn');
    startRun(ui.seedInput, ui.difficulty);
  },
  'continue': () => { if (loadRun()) { sfx('turn'); render(); } else toast('No saved run found.'); },
  'demo': () => {
    const input = document.getElementById('seed-input');
    const seed = input && input.value.trim() ? input.value.trim() : ui.seedInput;
    const result = autopilotRun(seed, ui.difficulty);
    ui.demoResult = '🤖 Autopilot on seed “' + seed + '” (' + DIFFICULTIES[ui.difficulty].label + '): ' +
      (result.won ? 'VICTORY! The Sovereign fell.' : 'fell on floor ' + result.floor + '.') +
      ' Kills ' + result.kills + ' · deck ' + result.deckSize + ' cards · ' + result.relics +
      ' relics · score ' + result.score.toLocaleString('en-US') + '. Think you can do better?';
    render();
  },
  'node': (idx) => {
    const entered = enterNode(ui.run, Number(idx));
    ui.node = entered.node;
    ui.selectedCard = null;
    sfx('click');
    if (entered.screen === 'combat') { ui.combat = entered.combat; ui.screen = 'combat'; }
    else if (entered.screen === 'shop') { ui.shop = entered.shop; ui.screen = 'shop'; }
    else if (entered.screen === 'event') { ui.event = entered.event; ui.eventResult = null; ui.screen = 'event'; }
    else if (entered.screen === 'treasure') { ui.treasure = entered; ui.screen = 'treasure'; }
    else ui.screen = entered.screen;
    render();
  },
  'card': (idx) => tryPlayCard(Number(idx), null),
  'enemy': (idx) => {
    if (ui.selectedCard !== null && ui.screen === 'combat') {
      tryPlayCard(ui.selectedCard, Number(idx));
    }
  },
  'end-turn': () => {
    if (ui.screen !== 'combat' || ui.combat.over) return;
    ui.selectedCard = null;
    endTurn(ui.run, ui.combat);
    sfx('turn');
    if (!finishCombatIfOver()) { render(); scheduleFxClear(); }
  },
  'potion': (idx) => {
    const result = usePotion(ui.run, ui.combat, Number(idx));
    if (result.ok) {
      sfx('heal');
      if (!finishCombatIfOver()) { render(); scheduleFxClear(); }
    }
  },
  'reward-card': (idx) => {
    claimRewards(ui.run, ui.rewards, ui.rewards.cards[Number(idx)]);
    sfx('card');
    goMap();
  },
  'reward-skip': () => { claimRewards(ui.run, ui.rewards, null); goMap(); },
  'buy-card': (idx) => { if (shopBuyCard(ui.run, ui.shop, Number(idx))) sfx('coin'); render(); },
  'buy-relic': () => { if (shopBuyRelic(ui.run, ui.shop)) sfx('coin'); render(); },
  'buy-potion': () => { if (shopBuyPotion(ui.run, ui.shop)) sfx('coin'); render(); },
  'shop-remove': () => { ui.modal = 'remove'; ui.pickContext = 'shop'; render(); },
  'rest-heal': () => { restHeal(ui.run); sfx('heal'); goMap(); },
  'rest-upgrade': () => { ui.modal = 'upgrade'; ui.pickContext = 'rest'; render(); },
  'pick-card': (idx) => {
    const card = ui.run.deck[Number(idx)];
    if (ui.modal === 'upgrade') {
      card.up = true;
      ui.modal = null;
      sfx('coin');
      goMap();
    } else if (ui.modal === 'remove') {
      if (ui.run.gold >= ui.shop.removePrice) {
        ui.run.gold -= ui.shop.removePrice;
        ui.shop.removed = true;
        ui.run.deck.splice(Number(idx), 1);
        sfx('card');
      }
      ui.modal = null;
      render();
    }
  },
  'event-choice': (idx) => {
    ui.eventResult = ui.event.choices[Number(idx)].apply(ui.run);
    sfx('click');
    render();
  },
  'treasure-claim': () => {
    ui.run.gold += ui.treasure.gold;
    ui.run.stats.goldEarned += ui.treasure.gold;
    if (ui.treasure.relic) gainRelic(ui.run, ui.treasure.relic);
    sfx('coin');
    goMap();
  },
  'leave': () => goMap(),
  'deck': () => { if (ui.run) { ui.modal = ui.modal === 'deck' ? null : 'deck'; render(); } },
  'help': () => { ui.modal = 'help'; render(); },
  'close-modal': () => { ui.modal = null; render(); },
  'mute': () => { ui.muted = !ui.muted; setMuted(ui.muted); render(); },
  'again': () => {
    ui.seedInput = randomSeedWord(makeRng(String(Date.now()) + Math.random()));
    startRun(ui.seedInput, ui.run ? ui.run.difficulty.key : ui.difficulty);
  },
  'title': () => { ui.screen = 'title'; ui.run = null; ui.combat = null; ui.hasSave = !!localStorage.getItem(SAVE_KEY); render(); },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'close-modal' && event.target !== el && !el.classList.contains('btn')) return;
  if (actions[action]) actions[action](el.dataset.idx);
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'seed-input') ui.seedInput = event.target.value;
});

document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') return;
  if (event.key === 'Escape') {
    if (ui.modal) { ui.modal = null; render(); }
    else if (ui.selectedCard !== null) { ui.selectedCard = null; render(); }
    return;
  }
  if (event.key.toLowerCase() === 'd' && ui.run) { actions.deck(); return; }
  if (ui.screen !== 'combat' || ui.modal) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
    return;
  }
  const num = Number(event.key);
  if (num >= 1 && num <= 9 && ui.combat.player.hand[num - 1]) tryPlayCard(num - 1, null);
});

// ---- deterministic screenshot setups (real game states, posed) ----
function shotRun() {
  const run = createRun('ember-7', 'flame');
  run.hp = 63;
  run.gold = 142;
  run.floor = 7;
  run.relics = ['ember-charm', 'iron-bell', 'whetstone'];
  run.potions = ['firebomb', 'energy-tonic', 'healing-draught'];
  run.deck.push(
    { id: 'pyre', up: false }, { id: 'detonate', up: false },
    { id: 'flame-lash', up: true }, { id: 'momentum', up: false },
    { id: 'brace', up: true }, { id: 'twin-sparks', up: false },
  );
  return run;
}

function setupShot(kind) {
  document.body.classList.add('shot');
  const run = shotRun();
  ui.run = run;
  if (kind === 'map') {
    let node = run.map.nodes.find((n) => n.row === 0);
    for (let step = 0; step < 6 && node; step++) {
      node.visited = true;
      run.path.push(node.id);
      run.currentNodeId = node.id;
      const next = node.edges.map((id) => run.map.nodes.find((n) => n.id === id));
      node = next[Math.floor(next.length / 2)] || next[0];
    }
    run.floor = 6;
    run.hp = 58;
    ui.screen = 'map';
  } else if (kind === 'reward') {
    ui.node = { type: 'elite' };
    ui.rewards = {
      gold: 72, relic: 'war-horn', potion: 'fury-draught',
      cards: [{ id: 'inferno', up: false }, { id: 'momentum', up: false }, { id: 'bulwark-slam', up: false }],
    };
    ui.screen = 'reward';
  } else if (kind === 'boss') {
    run.hp = 41;
    run.floor = 13;
    run.relics = ['ember-charm', 'iron-bell', 'whetstone', 'ashen-crown', 'blood-vial'];
    const combat = startCombat(run, ['cinder-sovereign', 'cinder-imp'], 'boss');
    const boss = combat.enemies[0];
    boss.hp = 121; boss.burn = 6; boss.vuln = 2; boss.str = 4; boss.block = 10;
    boss.intent = { kind: 'attack', dmg: 14 };
    const imp = combat.enemies[1];
    imp.hp = 12; imp.burn = 3;
    imp.intent = { kind: 'soot', count: 1 };
    const p = combat.player;
    p.hand = [
      { id: 'inferno', up: false }, { id: 'detonate', up: false },
      { id: 'flame-lash', up: true }, { id: 'wall-of-embers', up: false },
      { id: 'offering', up: false }, { id: 'brace', up: true },
    ];
    p.block = 14; p.str = 3; p.energy = 3;
    p.powers = { emberHeart: 2, furnace: 1 };
    p.drawPile = run.deck.slice(0, 7);
    p.discard = run.deck.slice(7, 12);
    combat.turn = 6;
    combat.log = ['The Sovereign ENRAGES! Strength +2.', 'You play Pyre.', 'Burn ticks for 8.'];
    combat.fx = [{ kind: 'burn', who: boss.uid, amount: 8, label: '🔥-8' }];
    ui.combat = combat;
    ui.node = { type: 'boss' };
    ui.screen = 'combat';
  } else {
    const combat = startCombat(run, ['furnace-knight', 'cinder-imp', 'soot-sprite'], 'fight');
    const [knight, imp, sprite] = combat.enemies;
    knight.hp = 38; knight.burn = 4; knight.vuln = 2; knight.block = 8;
    knight.intent = { kind: 'attack', dmg: 11 };
    imp.hp = 19; imp.burn = 2;
    imp.intent = { kind: 'attack', dmg: 6 };
    sprite.hp = 15;
    sprite.intent = { kind: 'debuff', weak: 1, vuln: 1 };
    const p = combat.player;
    p.hand = [
      { id: 'flame-lash', up: true }, { id: 'twin-sparks', up: false },
      { id: 'detonate', up: false }, { id: 'brace', up: true },
      { id: 'pyre', up: false }, { id: 'stoke', up: false },
    ];
    p.block = 9; p.str = 2; p.energy = 3;
    p.powers = { emberHeart: 2 };
    p.drawPile = run.deck.slice(0, 8);
    p.discard = run.deck.slice(8, 13);
    p.exhaust = [{ id: 'stoke', up: false }];
    combat.turn = 3;
    combat.log = ['You play Flame Lash+.', 'Furnace Knight is burning!', 'Soot Sprite prepares a hex.'];
    combat.fx = [
      { kind: 'dmg', who: knight.uid, amount: 12, label: '-12' },
      { kind: 'burn', who: imp.uid, amount: 2, label: '🔥2' },
    ];
    ui.combat = combat;
    ui.node = { type: 'fight' };
    ui.screen = 'combat';
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) setupShot(params.get('shot'));
else render();
