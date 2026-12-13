// mapgen.js — a branching climb: twelve floors of choices under one boss.

export const MAP_ROWS = 12;
export const MAP_COLS = 5;

const NODE_ICONS = {
  fight: '⚔', elite: '☠', rest: '🏕', shop: '🛒', event: '❓', treasure: '💎', boss: '👑',
};

export function nodeIcon(type) {
  return NODE_ICONS[type] || '•';
}

export function nodeLabel(type) {
  return {
    fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop',
    event: 'Mystery', treasure: 'Treasure', boss: 'THE CINDER SOVEREIGN',
  }[type] || type;
}

function pickType(rng, row) {
  if (row === 0) return 'fight';
  if (row === MAP_ROWS - 1) return 'rest';
  if (row === 5) return rng.chance(0.6) ? 'treasure' : 'event';
  const roll = rng.next();
  if (row >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.52) return 'shop';
  if (roll < 0.57) return 'treasure';
  return 'fight';
}

export function generateMap(rng) {
  const nodes = [];
  const byRow = [];
  let nextId = 0;
  for (let row = 0; row < MAP_ROWS; row++) {
    const cols = new Set();
    const count = row === 0 ? rng.int(2, 3) : rng.int(2, 4);
    while (cols.size < count) cols.add(rng.int(0, MAP_COLS - 1));
    const rowNodes = [...cols].sort((a, b) => a - b).map((col) => {
      const node = {
        id: nextId++, row, col,
        type: pickType(rng, row),
        x: 0.12 + (col / (MAP_COLS - 1)) * 0.76 + rng.next() * 0.03 - 0.015,
        y: row / MAP_ROWS,
        edges: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
    byRow.push(rowNodes);
  }
  // Connect each node upward to one or two near neighbours.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    for (const node of byRow[row]) {
      const near = byRow[row + 1]
        .slice()
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col))
        .slice(0, 3);
      const targets = [near[0]];
      if (near[1] && rng.chance(0.55)) targets.push(near[1]);
      node.edges = [...new Set(targets.map((t) => t.id))];
    }
    // Every node on the next floor must be reachable from somewhere.
    for (const up of byRow[row + 1]) {
      const hasIncoming = byRow[row].some((n) => n.edges.includes(up.id));
      if (!hasIncoming) {
        const nearest = byRow[row].slice()
          .sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.edges.push(up.id);
      }
    }
  }
  const boss = {
    id: nextId++, row: MAP_ROWS, col: 2, type: 'boss',
    x: 0.5, y: 1, edges: [], visited: false,
  };
  nodes.push(boss);
  for (const node of byRow[MAP_ROWS - 1]) node.edges = [boss.id];
  return { nodes, bossId: boss.id };
}

export function reachableNodes(map, currentId) {
  if (currentId === null || currentId === undefined) {
    return map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  }
  const current = map.nodes.find((n) => n.id === currentId);
  return current ? current.edges.slice() : [];
}
