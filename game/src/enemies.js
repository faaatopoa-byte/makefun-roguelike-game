// Enemy roster: 4 regulars, 2 elites, 1 boss. Each has a readable intent
// cycle; combat executes exactly what the intent bubble promised.
// Intent kinds: attack (dmg x hits), block, buff (+strength), debuff
// (weak/vuln on player), charge (telegraphs the next big hit), summon.
export const ENEMIES = {
  mossimp: {
    name: 'Moss Imp', hp: 26, shape: 'imp', color: '#7ee08a', tier: 'normal',
    pattern: [
      { kind: 'attack', dmg: 5, hits: 1 }, { kind: 'attack', dmg: 3, hits: 2 },
      { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 7, hits: 1 },
    ],
  },
  thornback: {
    name: 'Thornback', hp: 38, shape: 'beast', color: '#c98a4b', tier: 'normal',
    pattern: [
      { kind: 'block', block: 8 }, { kind: 'attack', dmg: 9, hits: 1 },
      { kind: 'attack', dmg: 6, hits: 1, block: 6 }, { kind: 'debuff', weak: 2 },
    ],
  },
  lanternwraith: {
    name: 'Lantern Wraith', hp: 31, shape: 'wraith', color: '#57a8ff', tier: 'normal',
    pattern: [
      { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 8, hits: 1 },
      { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'buff', strength: 2 },
    ],
  },
  cinderhound: {
    name: 'Cinder Hound', hp: 30, shape: 'hound', color: '#ff7a3c', tier: 'normal',
    pattern: [
      { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'attack', dmg: 10, hits: 1 },
      { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 5, hits: 2 },
    ],
  },
  brambleknight: {
    name: 'Bramble Knight', hp: 80, shape: 'knight', color: '#39d0c4', tier: 'elite',
    pattern: [
      { kind: 'attack', dmg: 8, hits: 1, block: 8 }, { kind: 'buff', strength: 2 },
      { kind: 'attack', dmg: 5, hits: 3 }, { kind: 'block', block: 14 },
      { kind: 'attack', dmg: 15, hits: 1 },
    ],
  },
  mirrorhag: {
    name: 'Mirror Hag', hp: 72, shape: 'hag', color: '#9b6bff', tier: 'elite',
    pattern: [
      { kind: 'debuff', weak: 2, vuln: 1 }, { kind: 'attack', dmg: 11, hits: 1 },
      { kind: 'summon' }, { kind: 'attack', dmg: 5, hits: 3 }, { kind: 'buff', strength: 2 },
    ],
  },
  ashwyrm: {
    name: 'Ashwyrm, the Last Ember', hp: 168, shape: 'wyrm', color: '#ff5468', tier: 'boss',
    pattern: [
      { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'debuff', weak: 2, vuln: 2 },
      { kind: 'charge' }, { kind: 'attack', dmg: 27, hits: 1 },
      { kind: 'buff', strength: 3 }, { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'block', block: 18 },
    ],
  },
};
export function spawnEnemy(id, rng, floor = 0) {
  const def = ENEMIES[id];
  const scale = def.tier === 'boss' ? 1 : 1 + Math.min(floor, 12) * 0.016;
  const hp = Math.round(def.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    id, name: def.name, shape: def.shape, color: def.color, tier: def.tier,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, poison: 0,
    pattern: def.pattern, intentIdx: rng.range(0, def.pattern.length - 1),
    flash: 0, dead: false,
  };
}
export function currentIntent(enemy) {
  return enemy.pattern[enemy.intentIdx % enemy.pattern.length];
}
export function intentDamage(enemy) {
  const it = currentIntent(enemy);
  if (it.kind !== 'attack') return 0;
  let per = it.dmg + enemy.strength;
  if (enemy.weak > 0) per = Math.floor(per * 0.75);
  return per;
}
export function encounterFor(rng, kind, floor) {
  if (kind === 'boss') return ['ashwyrm', 'mossimp'];
  if (kind === 'elite') return [rng.pick(['brambleknight', 'mirrorhag']), rng.pick(['mossimp', 'cinderhound'])];
  const normals = ['mossimp', 'thornback', 'lanternwraith', 'cinderhound'];
  const count = floor < 3 ? rng.range(1, 2) : floor < 9 ? 2 : rng.range(2, 3);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(normals));
  return group;
}
