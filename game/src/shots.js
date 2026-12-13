// Screenshot states (?shot=combat|map|reward|boss): real mid-run states built
// through the same rules, arranged dense so one frame shows the whole game.
import { makeCard } from './cards.js';
import { spawnEnemy } from './enemies.js';
import { startRun, startCombat, log } from './run.js';

// One coherent run across the four shots: the deck and relic bar only ever
// grow (14 -> 17 -> 19 -> 21 cards), gold/HP move the way the fights between
// shots would move them, and every hand card is a card in that shot's deck.
const DECK_14 = [
  'ember_strike', 'ember_strike', 'ember_strike', 'guard_stance', 'guard_stance',
  'twin_fangs', 'venom_coat', 'sweeping_arc', 'iron_bloom', 'heavy_maul',
  'kindle', 'venom_burst', 'patient_guard', 'flame_dance',
];
const DECK_17 = [...DECK_14, 'shatter_point', 'quick_hands', 'cinder_wall'];
const DECK_19 = [...DECK_17, 'executioner', 'mirror_aegis'];
const DECK_21 = [...DECK_19, 'plague_wind', 'thorn_mail'];
const RELICS_6 = ['ember_heart', 'iron_skin', 'war_banner', 'blood_chalice', 'venom_vial', 'swift_boots'];
const RELICS_7 = [...RELICS_6, 'thorn_crown']; // elite reward from the cover fight
const RELICS_8 = [...RELICS_7, 'deep_pockets'];
const RELICS_9 = [...RELICS_8, 'battle_drum']; // claimed on the reward screen
function richRun(run, floor, hp, gold, relics, deckIds, potions) {
  run.floor = floor;
  run.hp = hp; run.gold = gold;
  run.relics = relics.slice();
  run.potions = potions.slice();
  run.deck = deckIds.map((id) => makeCard(id, id === 'heavy_maul'));
}
function walkPath(run, steps) {
  let node = run.map[0][1];
  for (let r = 0; r < steps && node; r++) {
    node.visited = true;
    run.currentNodeId = node.id;
    const nextId = node.links[0];
    node = run.map.flat().find((n) => n.id === nextId);
  }
}
function combatShot(run, kind, enemyIds, handIds, piles, tweak, logLines, fx) {
  startRun(run);
  startCombat(run, kind);
  const c = run.combat;
  c.enemies = enemyIds.map((id) => spawnEnemy(id, run.rng, run.floor));
  c.hand = handIds.map((id) => makeCard(id, id === 'heavy_maul'));
  // Piles are real deck cards, and hand + draw + discard + exhaust = deck size.
  c.drawPile = piles.draw.map((id) => makeCard(id));
  c.discard = piles.discard.map((id) => makeCard(id));
  c.exhaust = piles.exhaust.map((id) => makeCard(id));
  tweak(c);
  run.log = [];
  for (const line of logLines) log(run, line);
  run.fx = fx(c);
}
export function applyShot(run, name) {
  if (name === 'combat' || name === 'cover') {
    richRun(run, 6, 54, 187, RELICS_6, DECK_14, ['fire_flask', 'guard_tonic', null]);
    combatShot(run, 'elite', ['brambleknight', 'mossimp', 'lanternwraith'],
      ['twin_fangs', 'sweeping_arc', 'guard_stance', 'venom_burst', 'heavy_maul'],
      {
        draw: ['ember_strike', 'ember_strike', 'guard_stance', 'venom_coat', 'flame_dance'],
        discard: ['patient_guard', 'ember_strike'],
        exhaust: ['iron_bloom', 'kindle'],
      }, (c) => {
        c.turn = 3; c.energy = 2; c.maxEnergy = 4; c.block = 9; c.strength = 3;
        c.enemies[0].hp = 58; c.enemies[0].block = 8; c.enemies[0].vuln = 2; c.enemies[0].intentIdx = 2;
        c.enemies[1].hp = 19; c.enemies[1].poison = 4; c.enemies[1].intentIdx = 1;
        c.enemies[2].hp = 27; c.enemies[2].weak = 1; c.enemies[2].strength = 2; c.enemies[2].intentIdx = 0;
      }, [
        'Played Iron Bloom (+2 Str)',
        'Patient Guard: +9 Block',
        'Moss Imp takes 4 Poison',
        'Bramble Knight winds up',
      ], (c) => [
        { target: c.enemies[0], text: '-16', color: '#ffc94d', life: 1.45, seed: 0.42 },
        { target: c.enemies[1], text: 'Poison 4', color: '#7ee08a', life: 1.3, seed: 0.6 },
        { target: 'player', text: '+9 Block', color: '#57a8ff', life: 1.5, seed: 0.5 },
      ]);
    run.selected = 0;
  } else if (name === 'map') {
    richRun(run, 9, 58, 231, RELICS_7, DECK_17, ['fire_flask', 'guard_tonic', null]);
    startRun(run);
    walkPath(run, 9);
    run.floor = 9;
    run.screen = 'map';
  } else if (name === 'reward') {
    richRun(run, 11, 47, 268, RELICS_8, DECK_19, ['fire_flask', 'guard_tonic', null]);
    startRun(run);
    walkPath(run, 11);
    run.floor = 11;
    run.screen = 'reward';
    run.reward = {
      cards: [makeCard('spark_dart', true), makeCard('plague_wind'), makeCard('bulwark_oath', true)],
      gold: 64, relicId: 'battle_drum', potionId: 'vigor_draught', kind: 'elite',
    };
  } else if (name === 'boss') {
    richRun(run, 15, 41, 342, RELICS_9, DECK_21, ['fire_flask', 'vigor_draught', null]);
    combatShot(run, 'boss', ['ashwyrm', 'mossimp'],
      ['executioner', 'flame_dance', 'mirror_aegis', 'plague_wind', 'ember_strike'],
      {
        draw: ['ember_strike', 'ember_strike', 'guard_stance', 'venom_coat', 'sweeping_arc',
          'heavy_maul', 'venom_burst', 'patient_guard', 'shatter_point'],
        discard: ['cinder_wall', 'ember_strike', 'guard_stance', 'twin_fangs'],
        exhaust: ['iron_bloom', 'kindle', 'quick_hands'],
      }, (c) => {
        c.turn = 5; c.energy = 3; c.maxEnergy = 4; c.block = 14; c.strength = 3; c.vuln = 1;
        c.enemies[0].hp = 96; c.enemies[0].strength = 3; c.enemies[0].poison = 6; c.enemies[0].vuln = 1; c.enemies[0].intentIdx = 2;
        c.enemies[1].hp = 22; c.enemies[1].poison = 4; c.enemies[1].intentIdx = 3;
      }, [
        'Played Iron Bloom (+2 Str)',
        'Guard Tonic: +14 Block',
        'Moss Imp takes 4 Poison',
        'Ashwyrm is CHARGING!',
      ], (c) => [
        { target: c.enemies[0], text: '-16', color: '#ffc94d', life: 1.45, seed: 0.42 },
        { target: c.enemies[1], text: 'Poison 4', color: '#7ee08a', life: 1.3, seed: 0.6 },
        { target: 'player', text: '+14 Block', color: '#57a8ff', life: 1.5, seed: 0.5 },
      ]);
    run.selected = -1;
    run.message = '';
  }
  return run;
}
