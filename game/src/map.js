/* map.js — the 12-floor branching sky-map. Floors are rows; each node links
   to 1-3 nodes on the next floor, every path is guaranteed to reach the
   Storm King, and node kinds are dealt so rest/shop/elite cadence feels
   like a real roguelike route-planning puzzle. */
'use strict';
window.BB = window.BB || {};
BB.NODE_LABEL = { battle: 'BATTLE', elite: 'ELITE', rest: 'REST', shop: 'SHOP',
  event: 'EVENT', treasure: 'TREASURE', boss: 'BOSS' };
BB.NODE_ICON = { battle: 'battle', elite: 'elite', rest: 'rest', shop: 'shop',
  event: 'event', treasure: 'treasure', boss: 'boss' };
/* Seeded RNG (mulberry32): same seed, same sky, every run. */
BB.makeRng = function (seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
BB.shuffle = function (arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
function nodeKind(floor, rng) {
  if (floor === 1) return 'battle';
  if (floor === 6) return rng() < 0.6 ? 'treasure' : 'battle';
  if (floor === 11) return 'rest';
  const roll = rng();
  if (floor >= 4 && roll < 0.13) return 'elite';
  if (roll < 0.24) return 'rest';
  if (roll < 0.36) return 'shop';
  if (roll < 0.52) return 'event';
  if (roll < 0.58) return 'treasure';
  return 'battle';
}
/* Returns { floors: [[node,...] x12], boss } node={id,floor,col,kind,x,y,next[]}
   Coordinates are in the 1180x596 map box; boss sits crowned at the top. */
BB.generateMap = function (rng) {
  const W = 1180, H = 580, floors = [];
  let id = 0;
  for (let f = 1; f <= 11; f++) {
    const count = f === 1 ? 3 : 3 + Math.floor(rng() * 3); /* 3-5 wide */
    const row = [];
    for (let c = 0; c < count; c++) {
      const x = W / 2 + (c - (count - 1) / 2) * 238 + (rng() - 0.5) * 104;
      const y = 518 - (f - 1) * 39 + (rng() - 0.5) * 8;
      row.push({ id: id++, floor: f, col: c, kind: nodeKind(f, rng), x, y, next: [], done: false });
    }
    floors.push(row);
  }
  const boss = { id: id++, floor: 12, col: 0, kind: 'boss', x: W / 2, y: 84, next: [], done: false };
  /* Link each node upward to its nearest neighbours; then repair orphans so
     every node is reachable and every path can finish the climb. */
  for (let f = 0; f < floors.length; f++) {
    const row = floors[f];
    const above = f + 1 < floors.length ? floors[f + 1] : [boss];
    row.forEach(node => {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const links = 1 + (rng() < 0.62 ? 1 : 0) + (rng() < 0.22 ? 1 : 0);
      node.next = sorted.slice(0, Math.min(links, sorted.length)).map(n => n.id);
    });
    above.forEach(up => {
      const hasParent = row.some(n => n.next.includes(up.id));
      if (!hasParent) {
        const nearest = row.slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    });
  }
  return { floors, boss, all: floors.flat().concat([boss]) };
};
BB.nodeById = function (map, id) { return map.all.find(n => n.id === id); };
