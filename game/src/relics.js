// Relics: passive perks with real hooks checked in combat.js / run.js.
export const RELICS = {
  ember_heart: { name: 'Ember Heart', icon: 'flame', color: '#ff7a3c', text: '+1 Energy every turn.' },
  deep_pockets: { name: 'Deep Pockets', icon: 'coin', color: '#ffc94d', text: '+35% Gold from fights.' },
  iron_skin: { name: 'Iron Skin', icon: 'shield', color: '#cfd6e4', text: 'Start each fight with 8 Block.' },
  war_banner: { name: 'War Banner', icon: 'banner', color: '#ff5468', text: 'Start each fight with 1 Strength.' },
  swift_boots: { name: 'Swift Boots', icon: 'wind', color: '#39d0c4', text: 'Draw +1 card each turn.' },
  blood_chalice: { name: 'Blood Chalice', icon: 'drop', color: '#ff5468', text: 'Heal 4 HP after each fight.' },
  venom_vial: { name: 'Venom Vial', icon: 'venom', color: '#7ee08a', text: 'Enemies start with 3 Poison.' },
  lucky_clover: { name: 'Lucky Clover', icon: 'clover', color: '#7ee08a', text: 'Card rewards are upgraded 30% of the time.' },
  stone_heart: { name: 'Stone Heart', icon: 'heart', color: '#9b6bff', text: '+12 Max HP. Heal 12 now.' },
  thorn_crown: { name: 'Thorn Crown', icon: 'thorn', color: '#c98a4b', text: 'Attackers take 3 damage.' },
  merchant_seal: { name: 'Merchant Seal', icon: 'coin', color: '#57a8ff', text: 'Shop prices -25%.' },
  phoenix_down: { name: 'Phoenix Down', icon: 'phoenix', color: '#ffc94d', text: 'Revive once at 30% HP instead of dying.' },
  battle_drum: { name: 'Battle Drum', icon: 'drum', color: '#ff7a3c', text: 'First attack each turn deals +4.' },
  glass_lens: { name: 'Glass Lens', icon: 'lens', color: '#57a8ff', text: 'Start fights: enemies gain 1 Vulnerable.' },
};
export const POTIONS = {
  fire_flask: { name: 'Fire Flask', icon: 'flame', color: '#ff7a3c', text: 'Deal 16 damage to ALL enemies.' },
  guard_tonic: { name: 'Guard Tonic', icon: 'shield', color: '#39d0c4', text: 'Gain 14 Block.' },
  vigor_draught: { name: 'Vigor Draught', icon: 'bolt', color: '#ffc94d', text: 'Gain 2 Energy and draw 2.' },
  mending_salve: { name: 'Mending Salve', icon: 'heart', color: '#7ee08a', text: 'Heal 18 HP.' },
};
export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export function rollPotion(rng) { return rng.pick(Object.keys(POTIONS)); }
