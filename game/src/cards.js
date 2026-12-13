// Card pool: 30 original cards. Effects are plain data so combat.js stays a
// small interpreter and playtest.mjs can drive the exact same rules in Node.
// Fields: dmg/hits/block/draw/energy/vuln/weak/poison/strength/heal/gold,
// aoe (all enemies), exhaust (gone for the fight), retain (stays in hand),
// selfDmg, poisonPer (bonus dmg per poison stack on target).
export const CARDS = {
  ember_strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame', dmg: 8, text: 'Deal 8 damage.' },
  guard_stance: { name: 'Guard Stance', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', block: 7, text: 'Gain 7 Block.' },
  spark_dart: { name: 'Spark Dart', cost: 0, type: 'attack', rarity: 'common', icon: 'bolt', dmg: 4, text: 'Deal 4 damage.' },
  twin_fangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', icon: 'fang', dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  cinder_wall: { name: 'Cinder Wall', cost: 2, type: 'skill', rarity: 'common', icon: 'wall', block: 13, text: 'Gain 13 Block.' },
  ash_feint: { name: 'Ash Feint', cost: 1, type: 'skill', rarity: 'common', icon: 'wind', block: 4, draw: 1, text: 'Gain 4 Block. Draw 1.' },
  heavy_maul: { name: 'Heavy Maul', cost: 2, type: 'attack', rarity: 'common', icon: 'maul', dmg: 15, text: 'Deal 15 damage.' },
  venom_coat: { name: 'Venom Coat', cost: 1, type: 'skill', rarity: 'common', icon: 'venom', poison: 5, text: 'Apply 5 Poison.' },
  sapping_hex: { name: 'Sapping Hex', cost: 1, type: 'skill', rarity: 'common', icon: 'hex', weak: 2, vuln: 1, text: 'Apply 2 Weak, 1 Vulnerable.' },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', icon: 'kindle', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  quick_hands: { name: 'Quick Hands', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'hands', draw: 2, exhaust: true, text: 'Draw 2. Exhaust.' },
  sweeping_arc: { name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'arc', dmg: 6, aoe: true, text: 'Deal 6 damage to ALL enemies.' },
  iron_bloom: { name: 'Iron Bloom', cost: 1, type: 'power', rarity: 'uncommon', icon: 'bloom', strength: 2, text: 'Gain 2 Strength.' },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind', heal: 5, exhaust: true, text: 'Heal 5 HP. Exhaust.' },
  venom_burst: { name: 'Venom Burst', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'venom', dmg: 3, poisonPer: 2, text: 'Deal 3 + 2 per Poison on target.' },
  bulwark_oath: { name: 'Bulwark Oath', cost: 2, type: 'power', rarity: 'uncommon', icon: 'shield', block: 8, strength: 1, text: 'Gain 8 Block and 1 Strength.' },
  flame_dance: { name: 'Flame Dance', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'flame', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.' },
  patient_guard: { name: 'Patient Guard', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'shield', block: 9, retain: true, text: 'Retain. Gain 9 Block.' },
  blood_price: { name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'drop', selfDmg: 3, energy: 2, draw: 1, text: 'Lose 3 HP. Gain 2 Energy, draw 1.' },
  shatter_point: { name: 'Shatter Point', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'crack', dmg: 8, vuln: 2, text: 'Deal 8 damage. Apply 2 Vulnerable.' },
  storm_of_sparks: { name: 'Storm of Sparks', cost: 2, type: 'attack', rarity: 'rare', icon: 'bolt', dmg: 5, hits: 2, aoe: true, text: 'Deal 5 damage twice to ALL.' },
  phoenix_heart: { name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare', icon: 'phoenix', strength: 3, heal: 4, text: 'Gain 3 Strength. Heal 4.' },
  executioner: { name: 'Executioner', cost: 2, type: 'attack', rarity: 'rare', icon: 'axe', dmg: 22, text: 'Deal 22 damage.' },
  mirror_aegis: { name: 'Mirror Aegis', cost: 2, type: 'skill', rarity: 'rare', icon: 'mirror', block: 16, draw: 2, text: 'Gain 16 Block. Draw 2.' },
  plague_wind: { name: 'Plague Wind', cost: 1, type: 'skill', rarity: 'rare', icon: 'venom', poison: 4, aoe: true, text: 'Apply 4 Poison to ALL enemies.' },
  ember_avalanche: { name: 'Ember Avalanche', cost: 3, type: 'attack', rarity: 'rare', icon: 'flame', dmg: 18, aoe: true, exhaust: true, text: 'Deal 18 to ALL. Exhaust.' },
  golden_touch: { name: 'Golden Touch', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'coin', dmg: 6, gold: 12, text: 'Deal 6 damage. Gain 12 Gold.' },
  war_drum: { name: 'War Drum', cost: 1, type: 'power', rarity: 'common', icon: 'drum', draw: 1, energy: 1, exhaust: true, text: 'Draw 1, gain 1 Energy. Exhaust.' },
  thorn_mail: { name: 'Thorn Mail', cost: 1, type: 'skill', rarity: 'common', icon: 'thorn', block: 7, poison: 2, text: 'Gain 7 Block. Apply 2 Poison.' },
  final_flare: { name: 'Final Flare', cost: 3, type: 'attack', rarity: 'rare', icon: 'flare', dmg: 30, selfDmg: 4, text: 'Deal 30 damage. Lose 4 HP.' },
};
export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'guard_stance', 'guard_stance', 'guard_stance', 'guard_stance', 'spark_dart',
];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export function makeCard(id, up = false) { return { id, up }; }
// Upgraded numbers: +~40% on the main values, cost never changes.
export function cardStats(card) {
  const base = CARDS[card.id];
  if (!card.up) return { ...base, id: card.id, up: false };
  const s = { ...base, id: card.id, up: true, name: base.name + '+' };
  for (const k of ['dmg', 'block', 'poison', 'heal', 'gold']) if (s[k]) s[k] = Math.round(s[k] * 1.45);
  if (s.strength) s.strength += 1;
  if (s.draw) s.draw += 1;
  if (s.vuln) s.vuln += 1;
  if (s.weak) s.weak += 1;
  s.text = describe(s);
  return s;
}
export function describe(s) {
  const parts = [];
  if (s.retain) parts.push('Retain.');
  if (s.dmg) parts.push(`Deal ${s.dmg}${s.hits > 1 ? ' x' + s.hits : ''}${s.aoe ? ' to ALL' : ''} damage.`);
  if (s.poisonPer) parts.push(`+${s.poisonPer} per Poison.`);
  if (s.block) parts.push(`Gain ${s.block} Block.`);
  if (s.poison) parts.push(`Apply ${s.poison} Poison${s.aoe ? ' to ALL' : ''}.`);
  if (s.vuln) parts.push(`Apply ${s.vuln} Vulnerable.`);
  if (s.weak) parts.push(`Apply ${s.weak} Weak.`);
  if (s.strength) parts.push(`Gain ${s.strength} Strength.`);
  if (s.draw) parts.push(`Draw ${s.draw}.`);
  if (s.energy) parts.push(`Gain ${s.energy} Energy.`);
  if (s.heal) parts.push(`Heal ${s.heal} HP.`);
  if (s.gold) parts.push(`Gain ${s.gold} Gold.`);
  if (s.selfDmg) parts.push(`Lose ${s.selfDmg} HP.`);
  if (s.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function rollRewardCards(rng, count = 3) {
  const picked = [];
  const guard = new Set();
  while (picked.length < count) {
    const roll = rng.next();
    const rarity = roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !guard.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    guard.add(id);
    picked.push(makeCard(id));
  }
  return picked;
}
