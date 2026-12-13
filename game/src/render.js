// render.js — every screen as HTML: title, branching map, card combat
// with telegraphed intents, rewards, shop, rest, events and endings.

import { cardView, describeCard, POWER_NAMES } from './cards.js';
import { intentLabel } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { nodeIcon, nodeLabel, MAP_ROWS } from './mapgen.js';
import { livingEnemies, incomingDamage } from './combat.js';
import { availableNodes, DIFFICULTIES, runScore } from './run.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function cardHtml(inst, opts) {
  const o = opts || {};
  const view = cardView(inst);
  const lines = describeCard(view).map((l) => '<div>' + esc(l) + '</div>').join('');
  const cost = view.cost === null ? '✕' : view.cost;
  const style = o.style ? ' style="' + o.style + '"' : '';
  const action = o.action ? ' data-action="' + o.action + '" data-idx="' + o.idx + '"' : '';
  const key = o.key ? '<span class="card-key">' + o.key + '</span>' : '';
  return '<div class="card type-' + view.type + ' rarity-' + view.rarity +
    (o.selected ? ' selected' : '') + (o.disabled ? ' disabled' : '') + (o.small ? ' small' : '') + '"' +
    style + action + ' title="' + esc(view.name) + '">' +
    '<span class="card-cost">' + cost + '</span>' + key +
    '<div class="card-name">' + esc(view.name) + '</div>' +
    '<div class="card-art"><span>' + view.icon + '</span></div>' +
    '<div class="card-type">' + view.type + (view.rarity !== 'starter' ? ' · ' + view.rarity : '') + '</div>' +
    '<div class="card-text">' + lines + '</div></div>';
}

function eyes(x1, x2, y, r) {
  return '<circle cx="' + x1 + '" cy="' + y + '" r="' + (r || 5) + '" fill="#ffd76a"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + (r || 5) + '" fill="#ffd76a"/>';
}

export function enemyArt(art, hue) {
  const body = 'hsl(' + hue + ',42%,20%)';
  const dark = 'hsl(' + hue + ',45%,12%)';
  const accent = 'hsl(' + hue + ',92%,58%)';
  const glow = 'hsl(' + hue + ',95%,68%)';
  const shapes = {
    imp: '<path d="M55 60 Q30 20 45 8 Q70 30 78 52Z" fill="' + accent + '"/><path d="M145 60 Q170 20 155 8 Q130 30 122 52Z" fill="' + accent + '"/>' +
      '<ellipse cx="100" cy="115" rx="52" ry="58" fill="' + body + '"/><ellipse cx="100" cy="140" rx="30" ry="34" fill="' + dark + '"/>' +
      eyes(82, 118, 100, 6) + '<path d="M78 128 Q100 146 122 128" stroke="#ffd76a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M150 150 Q185 140 180 105" stroke="' + accent + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="180" cy="100" r="9" fill="' + glow + '"/>',
    hound: '<ellipse cx="100" cy="125" rx="62" ry="36" fill="' + body + '"/><circle cx="152" cy="92" r="30" fill="' + body + '"/>' +
      '<path d="M132 70 L122 38 L148 58Z" fill="' + dark + '"/><path d="M160 66 L168 34 L178 62Z" fill="' + dark + '"/>' +
      '<rect x="55" y="148" width="13" height="38" rx="6" fill="' + dark + '"/><rect x="128" y="148" width="13" height="38" rx="6" fill="' + dark + '"/>' +
      '<path d="M42 112 Q12 96 18 66" stroke="' + accent + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      eyes(146, 166, 88, 5) + '<path d="M168 108 L182 116 L166 122Z" fill="#fff"/><circle cx="100" cy="118" r="10" fill="' + glow + '"/>',
    sprite: '<path d="M100 22 Q150 60 142 112 Q136 152 108 168 Q118 188 100 196 Q82 188 92 168 Q64 152 58 112 Q50 60 100 22Z" fill="' + body + '"/>' +
      '<circle cx="100" cy="105" r="26" fill="' + dark + '"/>' + eyes(90, 110, 100, 5) +
      '<circle cx="72" cy="70" r="7" fill="' + glow + '"/><circle cx="132" cy="58" r="5" fill="' + glow + '"/><circle cx="140" cy="130" r="6" fill="' + glow + '"/>',
    golem: '<rect x="48" y="70" width="104" height="96" rx="18" fill="' + body + '"/><rect x="66" y="28" width="68" height="52" rx="12" fill="' + dark + '"/>' +
      '<rect x="22" y="84" width="30" height="82" rx="14" fill="' + dark + '"/><rect x="148" y="84" width="30" height="82" rx="14" fill="' + dark + '"/>' +
      eyes(86, 114, 54, 6) + '<circle cx="100" cy="118" r="17" fill="' + glow + '"/><circle cx="100" cy="118" r="8" fill="#fff3c4"/>' +
      '<path d="M60 92 L84 108 M140 92 L118 110" stroke="' + accent + '" stroke-width="5" stroke-linecap="round"/>',
    wraith: '<path d="M100 14 Q146 44 140 104 L152 176 Q100 156 48 176 L60 104 Q54 44 100 14Z" fill="' + body + '"/>' +
      '<ellipse cx="100" cy="76" rx="30" ry="36" fill="' + dark + '"/>' + eyes(89, 111, 72, 5) +
      '<path d="M84 118 h32 l6 26 h-44Z" fill="' + accent + '"/><circle cx="100" cy="150" r="7" fill="#ffd76a"/>',
    serpent: '<path d="M40 178 Q160 178 150 138 Q142 104 78 108 Q30 112 44 76 Q56 44 118 40" stroke="' + body + '" stroke-width="30" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="132" cy="38" rx="26" ry="19" fill="' + body + '"/>' + eyes(126, 144, 34, 5) +
      '<path d="M156 44 L182 38 M182 38 L172 30 M182 38 L174 48" stroke="#ff5a5a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="86" cy="108" r="8" fill="' + glow + '"/><circle cx="120" cy="152" r="8" fill="' + glow + '"/>',
    knight: '<path d="M62 190 L70 96 Q100 78 130 96 L138 190Z" fill="' + body + '"/><path d="M68 78 Q68 30 100 26 Q132 30 132 78 L122 92 H78Z" fill="' + dark + '"/>' +
      '<path d="M100 26 Q126 4 142 16 Q120 26 112 40Z" fill="' + accent + '"/><rect x="82" y="56" width="36" height="8" rx="4" fill="#ffd76a"/>' +
      '<path d="M34 104 L66 92 V150 Q50 168 34 150Z" fill="' + accent + '"/><path d="M148 176 L172 84" stroke="#dfe7ff" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="100" cy="122" r="11" fill="' + glow + '"/>',
    assassin: '<path d="M100 18 Q142 52 136 118 L146 190 H54 L64 118 Q58 52 100 18Z" fill="' + body + '"/>' +
      '<ellipse cx="100" cy="76" rx="27" ry="33" fill="' + dark + '"/>' + eyes(90, 110, 72, 5) +
      '<path d="M138 150 L176 116" stroke="#dfe7ff" stroke-width="6" stroke-linecap="round"/><path d="M128 158 L146 140" stroke="' + accent + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M70 128 Q100 142 130 128" stroke="' + accent + '" stroke-width="5" fill="none"/>',
    witch: '<path d="M100 8 L138 84 H62Z" fill="' + dark + '"/><ellipse cx="100" cy="88" rx="52" ry="10" fill="' + dark + '"/>' +
      '<circle cx="100" cy="112" r="24" fill="' + body + '"/>' + eyes(91, 109, 110, 4) +
      '<path d="M68 190 L82 132 H118 L132 190Z" fill="' + body + '"/><path d="M146 190 L136 96" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="135" cy="88" r="13" fill="' + glow + '"/>',
    brute: '<ellipse cx="100" cy="118" rx="66" ry="62" fill="' + body + '"/><circle cx="100" cy="58" r="30" fill="' + dark + '"/>' +
      '<path d="M72 40 L58 14 L84 30Z" fill="' + accent + '"/><path d="M128 40 L142 14 L116 30Z" fill="' + accent + '"/>' +
      eyes(89, 111, 56, 5) + '<path d="M84 76 Q100 68 116 76" stroke="#ffd76a" stroke-width="5" fill="none"/>' +
      '<circle cx="34" cy="150" r="22" fill="' + dark + '"/><circle cx="166" cy="150" r="22" fill="' + dark + '"/>' +
      '<path d="M70 116 L96 132 M132 112 L108 130" stroke="' + glow + '" stroke-width="5" stroke-linecap="round"/>',
    shade: '<ellipse cx="100" cy="100" rx="56" ry="84" fill="' + dark + '"/><ellipse cx="100" cy="100" rx="44" ry="72" fill="' + body + '"/>' +
      '<path d="M100 44 Q126 76 118 118 L126 168 H74 L82 118 Q74 76 100 44Z" fill="hsl(' + hue + ',60%,30%)"/>' +
      eyes(90, 110, 88, 5) + '<path d="M64 60 Q84 40 104 44" stroke="#eaf6ff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>',
    magmahound: '<ellipse cx="96" cy="130" rx="60" ry="36" fill="' + body + '"/><circle cx="140" cy="84" r="27" fill="' + body + '"/><circle cx="172" cy="104" r="23" fill="' + dark + '"/>' +
      '<path d="M122 64 L112 34 L138 52Z" fill="' + accent + '"/><path d="M162 86 L166 56 L182 80Z" fill="' + accent + '"/>' +
      eyes(134, 152, 80, 5) + eyes(166, 182, 100, 4) +
      '<rect x="52" y="152" width="13" height="36" rx="6" fill="' + dark + '"/><rect x="122" y="152" width="13" height="36" rx="6" fill="' + dark + '"/>' +
      '<circle cx="92" cy="124" r="12" fill="' + glow + '"/><path d="M40 118 Q10 104 16 72" stroke="' + accent + '" stroke-width="8" fill="none" stroke-linecap="round"/>',
    bellkeeper: '<path d="M100 30 Q140 66 134 130 L144 192 H56 L66 130 Q60 66 100 30Z" fill="' + body + '"/>' +
      '<ellipse cx="100" cy="82" rx="26" ry="32" fill="' + dark + '"/>' + eyes(90, 110, 78, 5) +
      '<path d="M118 44 h44 l10 52 h-64Z" fill="' + accent + '"/><circle cx="140" cy="104" r="9" fill="#ffd76a"/>' +
      '<path d="M66 140 Q100 156 134 140" stroke="' + glow + '" stroke-width="5" fill="none"/>',
    duelist: '<path d="M72 192 L84 104 Q100 92 116 104 L128 192Z" fill="' + body + '"/><circle cx="100" cy="72" r="24" fill="' + dark + '"/>' +
      '<ellipse cx="100" cy="52" rx="44" ry="9" fill="' + accent + '"/><path d="M82 52 Q84 24 100 22 Q116 24 118 52Z" fill="' + dark + '"/>' +
      eyes(92, 108, 72, 4) + '<path d="M124 128 L184 92" stroke="#dfe7ff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="100" cy="126" r="9" fill="' + glow + '"/>',
    sovereign: '<path d="M38 196 L54 84 Q100 58 146 84 L162 196Z" fill="' + body + '"/>' +
      '<path d="M62 62 L72 24 L92 48 L100 16 L108 48 L128 24 L138 62Z" fill="#f5b83d"/>' +
      '<ellipse cx="100" cy="84" rx="30" ry="34" fill="' + dark + '"/>' + eyes(88, 112, 80, 6) +
      '<path d="M84 104 Q100 96 116 104" stroke="#ff8a5a" stroke-width="5" fill="none"/>' +
      '<circle cx="100" cy="142" r="16" fill="' + glow + '"/><circle cx="100" cy="142" r="7" fill="#fff3c4"/>' +
      '<path d="M152 196 L164 92" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/><circle cx="166" cy="82" r="14" fill="' + accent + '"/>' +
      '<path d="M30 120 Q14 160 30 196 M170 120 Q186 160 170 196" stroke="' + accent + '" stroke-width="7" fill="none"/>',
  };
  return '<svg viewBox="0 0 200 200" class="enemy-svg" aria-hidden="true">' +
    '<ellipse cx="100" cy="190" rx="58" ry="9" fill="rgba(0,0,0,0.45)"/>' +
    (shapes[art] || shapes.imp) + '</svg>';
}

export function playerArt() {
  return '<svg viewBox="0 0 200 200" class="player-svg" aria-hidden="true">' +
    '<ellipse cx="100" cy="190" rx="54" ry="9" fill="rgba(0,0,0,0.45)"/>' +
    '<path d="M100 22 Q138 56 132 118 L142 192 H58 L68 118 Q62 56 100 22Z" fill="#14532d"/>' +
    '<path d="M100 22 Q138 56 132 118 L142 192 H100Z" fill="#166534"/>' +
    '<ellipse cx="100" cy="78" rx="27" ry="33" fill="#0b2e1a"/>' +
    '<circle cx="90" cy="74" r="5" fill="#a7f3d0"/><circle cx="110" cy="74" r="5" fill="#a7f3d0"/>' +
    '<path d="M70 132 Q100 148 130 132" stroke="#f5b83d" stroke-width="6" fill="none"/>' +
    '<path d="M140 192 L150 84" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>' +
    '<rect x="136" y="52" width="28" height="36" rx="6" fill="#292524" stroke="#f5b83d" stroke-width="3"/>' +
    '<circle cx="150" cy="70" r="10" fill="#ffd76a"/><circle cx="150" cy="70" r="5" fill="#fff7d6"/>' +
    '<circle cx="100" cy="116" r="8" fill="#f5b83d"/></svg>';
}

function statusChips(unit, isPlayer) {
  const chips = [];
  if (unit.block > 0) chips.push('<span class="chip block">🛡 ' + unit.block + '</span>');
  if (unit.str) chips.push('<span class="chip str">💪 ' + unit.str + '</span>');
  if (isPlayer && unit.dex) chips.push('<span class="chip dex">Dex ' + unit.dex + '</span>');
  if (unit.burn > 0) chips.push('<span class="chip burn">🔥 Burn ' + unit.burn + '</span>');
  if (unit.vuln > 0) chips.push('<span class="chip vuln">Vulnerable ' + unit.vuln + '</span>');
  if (unit.weak > 0) chips.push('<span class="chip weak">Weak ' + unit.weak + '</span>');
  return chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '';
}

function hpBar(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
  return '<div class="hpbar ' + (cls || '') + '"><div class="hpfill" style="width:' + pct + '%"></div>' +
    '<span>' + hp + ' / ' + maxHp + '</span></div>';
}

function fxHtml(combat, who) {
  return combat.fx
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => String(f.who) === String(who))
    .map(({ f, i }) => {
      const label = f.label || (f.kind === 'dmg' ? '-' + f.amount : f.kind === 'heal' ? '+' + f.amount : f.amount);
      return '<span class="floater fx-' + f.kind + '" style="left:' + (38 + (i % 3) * 14) + '%;animation-delay:' + (i * 0.07) + 's">' + esc(label) + '</span>';
    }).join('');
}

export function topBar(ui) {
  const run = ui.run;
  if (!run) return '';
  const relics = run.relics.map((id) =>
    '<span class="relic" title="' + esc(RELICS[id].name + ' — ' + RELICS[id].text) + '">' + RELICS[id].icon + '</span>').join('');
  return '<header class="topbar">' +
    '<span class="brand">🔥 EMBERDECK</span>' +
    '<span class="tb-hp">❤ ' + run.hp + '/' + run.maxHp + '</span>' +
    '<span class="tb-gold">🪙 ' + run.gold + '</span>' +
    '<span class="tb-floor">Floor ' + Math.max(1, run.floor) + ' / 13</span>' +
    '<span class="tb-relics">' + relics + '</span>' +
    '<span class="tb-seed" title="Run seed">🌱 ' + esc(run.seed) + '</span>' +
    '<button class="tb-btn" data-action="deck">🃏 Deck ' + run.deck.length + '</button>' +
    '<button class="tb-btn" data-action="help">? Help</button>' +
    '<button class="tb-btn" data-action="mute">' + (ui.muted ? '🔇' : '🔊') + '</button>' +
    '</header>';
}

function titleScreen(ui) {
  const diffs = Object.values(DIFFICULTIES).map((d) =>
    '<button class="diff' + (ui.difficulty === d.key ? ' chosen' : '') + '" data-action="difficulty" data-idx="' + d.key + '">' +
    '<b>' + d.label + '</b><span>' + d.text + '</span><small>Score ×' + d.scoreMult + '</small></button>').join('');
  return '<section class="title-screen">' +
    '<div class="title-embers" aria-hidden="true">' + '<i></i>'.repeat(24) + '</div>' +
    '<h1 class="game-title">EMBER<span>DECK</span></h1>' +
    '<p class="tagline">Climb the Ember Spire. Burn the Cinder Court. One deck, one lantern, thirteen floors.</p>' +
    '<div class="feature-chips"><span>🃏 40 cards</span><span>☠ 15 enemies</span><span>🧿 14 relics</span>' +
    '<span>🗺 Branching map</span><span>👑 Boss fight</span><span>🌱 Seeded runs</span></div>' +
    '<div class="diff-row">' + diffs + '</div>' +
    '<div class="seed-row"><label>Seed <input id="seed-input" value="' + esc(ui.seedInput) + '" maxlength="24"></label>' +
    '<button class="btn ghost" data-action="random-seed">🎲 Random</button></div>' +
    '<div class="title-actions"><button class="btn big primary" data-action="start">🔥 Start the climb</button>' +
    (ui.hasSave ? '<button class="btn big" data-action="continue">▶ Continue saved run</button>' : '') +
    '<button class="btn big ghost" data-action="help">How to play</button>' +
    '<button class="btn big ghost" data-action="demo">🤖 Watch autopilot</button></div>' +
    (ui.demoResult ? '<div class="demo-result">' + esc(ui.demoResult) + '</div>' : '') +
    '<p class="title-foot">Keyboard: 1–9 play cards · Enter ends turn · Esc cancels · D views deck. Mouse works everywhere.</p>' +
    '</section>';
}

function mapScreen(ui) {
  const run = ui.run;
  const available = new Set(availableNodes(run));
  const nodes = run.map.nodes;
  const pos = (n) => ({ x: n.x * 100, y: 96 - (n.row / MAP_ROWS) * 90 });
  let edges = '';
  for (const n of nodes) {
    for (const targetId of n.edges) {
      const t = nodes.find((m) => m.id === targetId);
      const a = pos(n);
      const b = pos(t);
      const onPath = run.path.includes(n.id) && run.path.includes(t.id);
      edges += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
        '" class="map-edge' + (onPath ? ' travelled' : '') + '"/>';
    }
  }
  const buttons = nodes.map((n) => {
    const p = pos(n);
    const cls = 'map-node type-' + n.type +
      (available.has(n.id) ? ' available' : '') +
      (n.visited ? ' visited' : '') +
      (run.currentNodeId === n.id ? ' current' : '');
    const action = available.has(n.id) ? ' data-action="node" data-idx="' + n.id + '"' : '';
    return '<button class="' + cls + '" style="left:' + p.x + '%;top:' + p.y + '%"' + action +
      ' title="' + nodeLabel(n.type) + ' — floor ' + (n.row + 1) + '">' +
      '<span class="node-icon">' + nodeIcon(n.type) + '</span>' +
      (n.type === 'boss' ? '<span class="node-name">CINDER SOVEREIGN</span>' : '') + '</button>';
  }).join('');
  return '<section class="map-screen"><div class="map-head"><h2>🗺 The Ember Spire</h2>' +
    '<p>Choose your road. ' + (run.currentNodeId === null ? 'Pick a starting floor.' : 'Floor ' + run.floor + ' cleared — climb on.') + '</p>' +
    '<div class="legend"><span>⚔ Fight</span><span>☠ Elite</span><span>🏕 Rest</span><span>🛒 Shop</span><span>❓ Mystery</span><span>💎 Treasure</span><span>👑 Boss</span></div></div>' +
    '<div class="map-board"><svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + edges + '</svg>' + buttons + '</div></section>';
}

function combatScreen(ui) {
  const run = ui.run;
  const combat = ui.combat;
  const p = combat.player;
  const incoming = incomingDamage(combat);
  const selected = ui.selectedCard !== null && ui.selectedCard !== undefined
    ? cardView(p.hand[ui.selectedCard] || { id: 'ember-jab' }) : null;
  const needsTarget = selected && selected.target === 'enemy';
  const enemies = combat.enemies.map((e) => {
    const dead = e.hp <= 0;
    return '<div class="enemy' + (dead ? ' dead' : '') + (needsTarget && !dead ? ' targetable' : '') +
      (e.boss ? ' boss' : '') + (e.elite ? ' elite' : '') + '" data-action="enemy" data-idx="' + e.uid + '">' +
      (dead ? '' : '<div class="intent" title="Enemy intent">' + esc(intentLabel(e.intent, e, p)) + '</div>') +
      '<div class="enemy-art">' + enemyArt(e.art, e.hue) + fxHtml(combat, e.uid) + '</div>' +
      '<div class="enemy-name">' + esc(e.name) + '</div>' + hpBar(e.hp, e.maxHp) + statusChips(e, false) + '</div>';
  }).join('');
  const powers = Object.keys(p.powers).map((kind) =>
    '<span class="chip power" title="' + esc(POWER_NAMES[kind]) + '">✦ ' + esc(POWER_NAMES[kind]) + '</span>').join('');
  const hand = p.hand.map((inst, i) => {
    const view = cardView(inst);
    const angle = (i - (p.hand.length - 1) / 2) * 4;
    const lift = Math.abs(i - (p.hand.length - 1) / 2) * 7;
    return cardHtml(inst, {
      action: 'card', idx: i, key: i + 1,
      selected: ui.selectedCard === i,
      disabled: !view.playable || view.cost > p.energy,
      style: 'transform:rotate(' + angle + 'deg) translateY(' + lift + 'px)',
    });
  }).join('');
  const potions = run.potions.map((id, i) =>
    '<button class="potion" data-action="potion" data-idx="' + i + '" title="' +
    esc(POTIONS[id].name + ' — ' + POTIONS[id].text) + '">' + POTIONS[id].icon + '</button>').join('');
  const log = combat.log.slice(-3).map((l) => '<div>' + esc(l) + '</div>').join('');
  return '<section class="combat-screen">' +
    '<div class="combat-scene"><div class="scene-towers" aria-hidden="true"></div>' +
    '<div class="player-side"><div class="player-art">' + playerArt() + fxHtml(combat, 'player') + '</div>' +
    '<div class="enemy-name">Lantern Keeper</div>' + hpBar(run.hp, run.maxHp, 'player') +
    statusChips(p, true) + (powers ? '<div class="chips">' + powers + '</div>' : '') + '</div>' +
    '<div class="enemy-row">' + enemies + '</div></div>' +
    '<div class="combat-log">' + log + '</div>' +
    (needsTarget ? '<div class="target-hint">Choose a target for ' + esc(selected.name) + ' — or press Esc</div>' : '') +
    '<div class="combat-bottom">' +
    '<div class="energy-orb" title="Energy"><b>' + p.energy + '</b><span>/ ' + p.maxEnergy + '</span><small>ENERGY</small></div>' +
    '<div class="piles"><div class="pile" title="Draw pile">🂠<b>' + p.drawPile.length + '</b><small>Draw</small></div>' +
    '<div class="pile" title="Discard pile">♻<b>' + p.discard.length + '</b><small>Discard</small></div>' +
    '<div class="pile" title="Exhaust pile">🌑<b>' + p.exhaust.length + '</b><small>Exhaust</small></div></div>' +
    '<div class="hand">' + hand + '</div>' +
    '<div class="combat-actions"><div class="potions">' + potions + '</div>' +
    '<div class="incoming' + (incoming > p.block ? ' danger' : '') + '">Incoming ⚔ ' + incoming + '</div>' +
    '<button class="btn end-turn" data-action="end-turn">End Turn ⏎</button>' +
    '<div class="turn-label">Turn ' + combat.turn + '</div></div></div></section>';
}

function rewardScreen(ui) {
  const r = ui.rewards;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', idx: i })).join('');
  const extras = [];
  extras.push('<span class="reward-chip">🪙 +' + r.gold + ' gold</span>');
  if (r.relic) extras.push('<span class="reward-chip">' + RELICS[r.relic].icon + ' ' + esc(RELICS[r.relic].name) + ' — ' + esc(RELICS[r.relic].text) + '</span>');
  if (r.potion) extras.push('<span class="reward-chip">' + POTIONS[r.potion].icon + ' ' + esc(POTIONS[r.potion].name) + '</span>');
  return '<section class="panel-screen"><div class="panel reward-panel">' +
    '<h2>' + (ui.node && ui.node.type === 'elite' ? '☠ Elite slain!' : '⚔ Victory!') + '</h2>' +
    '<div class="reward-chips">' + extras.join('') + '</div>' +
    '<p>Choose a card for your deck:</p><div class="card-row">' + cards + '</div>' +
    '<button class="btn ghost" data-action="reward-skip">Skip card</button></div></section>';
}

function shopScreen(ui) {
  const run = ui.run;
  const shop = ui.shop;
  const cards = shop.cards.map((item, i) =>
    '<div class="shop-item">' + cardHtml(item.inst, { small: true }) +
    '<button class="btn buy" data-action="buy-card" data-idx="' + i + '"' +
    (item.sold || run.gold < item.price ? ' disabled' : '') + '>' +
    (item.sold ? 'Sold' : '🪙 ' + item.price) + '</button></div>').join('');
  const relic = shop.relic
    ? '<div class="shop-item relic-item"><div class="big-icon">' + RELICS[shop.relic.id].icon + '</div>' +
      '<b>' + esc(RELICS[shop.relic.id].name) + '</b><p>' + esc(RELICS[shop.relic.id].text) + '</p>' +
      '<button class="btn buy" data-action="buy-relic"' + (shop.relic.sold || run.gold < shop.relic.price ? ' disabled' : '') + '>' +
      (shop.relic.sold ? 'Sold' : '🪙 ' + shop.relic.price) + '</button></div>' : '';
  const potion = '<div class="shop-item relic-item"><div class="big-icon">' + POTIONS[shop.potion.id].icon + '</div>' +
    '<b>' + esc(POTIONS[shop.potion.id].name) + '</b><p>' + esc(POTIONS[shop.potion.id].text) + '</p>' +
    '<button class="btn buy" data-action="buy-potion"' + (shop.potion.sold || run.gold < shop.potion.price || run.potions.length >= 3 ? ' disabled' : '') + '>' +
    (shop.potion.sold ? 'Sold' : '🪙 ' + shop.potion.price) + '</button></div>';
  return '<section class="panel-screen"><div class="panel shop-panel"><h2>🛒 The Ash Merchant</h2>' +
    '<p>“Cards, relics, potions. Gold only, climber.” You have 🪙 ' + run.gold + '.</p>' +
    '<div class="shop-row">' + cards + relic + potion + '</div>' +
    '<div class="panel-actions"><button class="btn" data-action="shop-remove"' +
    (shop.removed || run.gold < shop.removePrice ? ' disabled' : '') + '>✂ Remove a card — 🪙 ' + shop.removePrice + '</button>' +
    '<button class="btn primary" data-action="leave">Leave shop →</button></div></div></section>';
}

function restScreen(ui) {
  const run = ui.run;
  return '<section class="panel-screen"><div class="panel"><div class="big-icon">🏕</div>' +
    '<h2>Rest Site</h2><p>A sheltered ledge. The lantern burns low and steady. HP ' + run.hp + '/' + run.maxHp + '.</p>' +
    '<div class="panel-actions column">' +
    '<button class="btn big" data-action="rest-heal">😴 Rest — heal ' + Math.round(run.maxHp * 0.3) + ' HP</button>' +
    '<button class="btn big" data-action="rest-upgrade">⚒ Smith — upgrade a card</button>' +
    '<button class="btn ghost" data-action="leave">Climb on without resting</button></div></div></section>';
}

function eventScreen(ui) {
  const ev = ui.event;
  if (ui.eventResult) {
    return '<section class="panel-screen"><div class="panel"><div class="big-icon">' + ev.icon + '</div>' +
      '<h2>' + esc(ev.title) + '</h2><p class="event-result">' + esc(ui.eventResult) + '</p>' +
      '<button class="btn primary big" data-action="leave">Climb on →</button></div></section>';
  }
  const choices = ev.choices.map((c, i) =>
    '<button class="btn big choice" data-action="event-choice" data-idx="' + i + '">' + esc(c.label) + '</button>').join('');
  return '<section class="panel-screen"><div class="panel"><div class="big-icon">' + ev.icon + '</div>' +
    '<h2>' + esc(ev.title) + '</h2><p>' + esc(ev.text) + '</p>' +
    '<div class="panel-actions column">' + choices + '</div></div></section>';
}

function treasureScreen(ui) {
  const t = ui.treasure;
  const relicHtml = t.relic
    ? '<div class="treasure-relic"><div class="big-icon">' + RELICS[t.relic].icon + '</div><b>' +
      esc(RELICS[t.relic].name) + '</b><p>' + esc(RELICS[t.relic].text) + '</p></div>' : '';
  return '<section class="panel-screen"><div class="panel"><div class="big-icon">💎</div>' +
    '<h2>Treasure!</h2><p>A chest of black glass, warm to the touch. Inside: 🪙 ' + t.gold + ' gold.</p>' +
    relicHtml + '<button class="btn primary big" data-action="treasure-claim">Take it all →</button></div></section>';
}

function endScreen(ui, won) {
  const run = ui.run;
  const s = run.stats;
  const score = runScore(run, won);
  const rows = [
    ['Floor reached', run.floor + ' / 13'],
    ['Enemies slain', s.kills],
    ['Elites slain', s.elites],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Deck size', run.deck.length],
    ['Relics', run.relics.length],
    ['Gold earned', s.goldEarned],
  ].map(([k, v]) => '<div class="stat"><span>' + k + '</span><b>' + v + '</b></div>').join('');
  return '<section class="panel-screen"><div class="panel end-panel">' +
    '<div class="big-icon">' + (won ? '👑' : '🌑') + '</div>' +
    '<h2>' + (won ? 'THE SPIRE IS YOURS!' : 'THE LANTERN GOES OUT') + '</h2>' +
    '<p>' + (won
      ? 'The Cinder Sovereign crumbles. Dawn breaks over a court of cooling ash — and your deck did it.'
      : 'Floor ' + run.floor + ' claims another climber. The deck remembers. Climb again.') + '</p>' +
    '<div class="score">SCORE <b>' + score.toLocaleString('en-US') + '</b></div>' +
    '<div class="stats-grid">' + rows + '</div>' +
    '<p class="seed-line">Seed 🌱 ' + esc(run.seed) + ' · ' + esc(run.difficulty.label) + '</p>' +
    '<div class="panel-actions"><button class="btn primary big" data-action="again">🔥 New run</button>' +
    '<button class="btn big ghost" data-action="title">Title</button></div></div></section>';
}

function deckModal(ui) {
  const cards = ui.run.deck.map((inst) => cardHtml(inst, { small: true })).join('');
  return '<div class="modal-backdrop" data-action="close-modal"><div class="modal deck-modal">' +
    '<h2>🃏 Your deck (' + ui.run.deck.length + ')</h2><div class="deck-grid">' + cards + '</div>' +
    '<button class="btn primary" data-action="close-modal">Close</button></div></div>';
}

function pickCardModal(ui) {
  const mode = ui.modal;
  const title = mode === 'upgrade' ? '⚒ Choose a card to upgrade' : '✂ Choose a card to remove';
  const cards = ui.run.deck.map((inst, i) => {
    const view = cardView(inst);
    const disabled = mode === 'upgrade' && (inst.up || !view.playable);
    return cardHtml(inst, { small: true, action: disabled ? null : 'pick-card', idx: i, disabled });
  }).join('');
  return '<div class="modal-backdrop"><div class="modal deck-modal"><h2>' + title + '</h2>' +
    '<div class="deck-grid">' + cards + '</div>' +
    '<button class="btn ghost" data-action="close-modal">Cancel</button></div></div>';
}

function helpModal() {
  return '<div class="modal-backdrop" data-action="close-modal"><div class="modal help-modal">' +
    '<h2>🔥 How to climb</h2>' +
    '<p><b>Goal:</b> cross 12 floors of the Ember Spire and defeat the Cinder Sovereign on floor 13.</p>' +
    '<p><b>Combat:</b> you have 3 Energy each turn and draw 5 cards. Click a card (or press 1–9), then click an enemy if it needs a target. ' +
    'Enemy <b>intents</b> above their heads show exactly what they will do next — plan your Block around them.</p>' +
    '<p><b>Burn 🔥</b> ticks for damage equal to its stacks at the start of the burning enemy\'s turn, then fades by 1. ' +
    'Cards like Detonate and Fan the Flames turn big Burn stacks into finishers.</p>' +
    '<p><b>Vulnerable</b> = take 50% more attack damage. <b>Weak</b> = deal 25% less. <b>Block 🛡</b> absorbs damage and resets each turn.</p>' +
    '<p><b>The map:</b> ⚔ fights grow your deck, ☠ elites drop relics, 🏕 rest sites heal or upgrade, 🛒 shops sell cards, ❓ mysteries gamble. ' +
    'Your HP persists — every point matters.</p>' +
    '<p><b>Keys:</b> 1–9 play a card · Enter end turn · Esc cancel · D deck.</p>' +
    '<button class="btn primary" data-action="close-modal">Back to the climb</button></div></div>';
}

export function renderApp(ui) {
  let body = '';
  if (ui.screen === 'title') body = titleScreen(ui);
  else if (ui.screen === 'map') body = mapScreen(ui);
  else if (ui.screen === 'combat') body = combatScreen(ui);
  else if (ui.screen === 'reward') body = rewardScreen(ui);
  else if (ui.screen === 'shop') body = shopScreen(ui);
  else if (ui.screen === 'rest') body = restScreen(ui);
  else if (ui.screen === 'event') body = eventScreen(ui);
  else if (ui.screen === 'treasure') body = treasureScreen(ui);
  else if (ui.screen === 'victory') body = endScreen(ui, true);
  else if (ui.screen === 'gameover') body = endScreen(ui, false);
  let modal = '';
  if (ui.modal === 'deck') modal = deckModal(ui);
  else if (ui.modal === 'help') modal = helpModal();
  else if (ui.modal === 'upgrade' || ui.modal === 'remove') modal = pickCardModal(ui);
  const toast = ui.message ? '<div class="toast">' + esc(ui.message) + '</div>' : '';
  return (ui.screen === 'title' ? '' : topBar(ui)) + body + modal + toast;
}
