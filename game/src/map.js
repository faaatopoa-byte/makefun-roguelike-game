// Branching node map: 15 rows climbing to the boss. Every node links to
// 1-2 nodes in the row above; only linked, unvisited nodes are reachable.
import { MAP_ROWS } from './config.js';

export const NODE_META = {
  combat: { label: 'Fight', icon: 'sword', color: '#ff5468' },
  elite: { label: 'Elite', icon: 'skull', color: '#ff7a3c' },
  event: { label: 'Event', icon: 'question', color: '#9b6bff' },
  shop: { label: 'Shop', icon: 'coin', color: '#ffc94d' },
  rest: { label: 'Rest', icon: 'flame', color: '#39d0c4' },
  treasure: { label: 'Treasure', icon: 'chest', color: '#57a8ff' },
  boss: { label: 'BOSS', icon: 'wyrm', color: '#ff5468' },
};
function rowType(rng, row) {
  if (row === 0) return 'combat';
  if (row === MAP_ROWS - 1) return 'boss';
  if (row === MAP_ROWS - 2) return rng.pick(['rest', 'rest', 'shop']);
  const roll = rng.next();
  if (row >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'shop';
  if (roll < 0.54) return 'rest';
  return 'combat';
}
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const isBoss = r === MAP_ROWS - 1;
    const count = isBoss ? 1 : rng.range(3, 4);
    const treasureCol = r === 7 ? rng.range(0, count - 1) : -1;
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: r + '-' + i, row: r, col: i,
        type: isBoss ? 'boss' : i === treasureCol ? 'treasure' : rowType(rng, r),
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng.next() - 0.5) * 0.05,
        links: [], visited: false,
      });
    }
    rows.push(row);
  }
  // Link each node upward to the nearest node(s) in the next row, then make
  // sure every node above has at least one incoming link.
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    for (const node of rows[r]) {
      const sorted = rows[r + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.links.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) node.links.push(sorted[1].id);
    }
    for (const up of rows[r + 1]) {
      const hasIn = rows[r].some((n) => n.links.includes(up.id));
      if (!hasIn) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        if (!nearest.links.includes(up.id)) nearest.links.push(up.id);
      }
    }
  }
  return rows;
}
export function findNode(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}
export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map[0].slice();
  const cur = findNode(run.map, run.currentNodeId);
  if (!cur) return [];
  return cur.links.map((id) => findNode(run.map, id)).filter((n) => n && !n.visited);
}
