// Headless playtest: imports the exact game logic and simulates fights and
// full runs with a simple bot. Run: node playtest.mjs
import { CARDS, cardStats } from './game/src/cards.js';
import { ENEMIES, currentIntent, intentDamage } from './game/src/enemies.js';
import { RELICS } from './game/src/relics.js';
import { reachableNodes } from './game/src/map.js';
import {
  createRun, startRun, enterNode, startCombat, playCard, endTurn, usePotion,
  chooseReward, makeShop, buyShopItem, chooseEvent, restHeal, restUpgrade,
  claimTreasure, gainRelic, deckCounts, aliveEnemies, EVENTS,
} from './game/src/run.js';

let pass = 0, fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra); }
}
function cardScore(run, card) {
  const s = cardStats(card);
  const incoming = aliveEnemies(run).reduce((sum, e) => sum + intentDamage(e) * (currentIntent(e).hits || 1), 0);
  let score = 0;
  if (s.dmg) score += s.dmg * (s.hits || 1) * (s.aoe ? aliveEnemies(run).length : 1);
  if (s.block) score += s.block * (incoming > run.combat.block ? 1.1 : 0.35);
  if (s.strength) score += s.strength * 7;
  if (s.poison) score += s.poison * 1.6;
  if (s.vuln) score += s.vuln * 5;
  if (s.weak) score += s.weak * 4;
  if (s.draw) score += s.draw * 4;
  if (s.energy) score += s.energy * 5;
  if (s.heal) score += run.hp < run.maxHp * 0.6 ? s.heal * 1.4 : 1;
  if (s.selfDmg) score -= run.hp < 18 ? 30 : s.selfDmg;
  return score - s.cost * 2;
}
function botFight(run, maxTurns = 60) {
  let turns = 0;
  while (run.screen === 'combat' && turns < maxTurns) {
    let acted = true;
    while (acted && run.screen === 'combat') {
      acted = false;
      if (run.hp < 22) {
        const slot = run.potions.indexOf('mending_salve');
        if (slot >= 0 && usePotion(run, slot)) { acted = true; continue; }
      }
      let best = -1, bestScore = 0.5;
      run.combat.hand.forEach((card, i) => {
        if (cardStats(card).cost > run.combat.energy) return;
        const sc = cardScore(run, card);
        if (sc > bestScore) { bestScore = sc; best = i; }
      });
      if (best >= 0) {
        const alive = aliveEnemies(run);
        const target = run.combat.enemies.indexOf(alive.slice().sort((a, b) => a.hp - b.hp)[0]);
        if (playCard(run, best, target)) acted = true;
      }
    }
    if (run.screen === 'combat') { endTurn(run); turns++; }
  }
  return turns;
}
function botRun(seed) {
  const run = createRun(seed);
  startRun(run);
  let steps = 0;
  while (!['win', 'lose'].includes(run.screen) && steps < 300) {
    steps++;
    if (run.screen === 'map') {
      const options = reachableNodes(run);
      if (!options.length) break;
      const hpFrac = run.hp / run.maxHp;
      const pref = (n) => {
        if (n.type === 'boss') return 100;
        if (n.type === 'rest') return hpFrac < 0.55 ? 90 : 30;
        if (n.type === 'treasure') return 80;
        if (n.type === 'shop') return run.gold >= 110 ? 70 : 25;
        if (n.type === 'elite') return hpFrac > 0.62 ? 60 : 5;
        if (n.type === 'event') return 50;
        return 45;
      };
      enterNode(run, options.slice().sort((a, b) => pref(b) - pref(a))[0].id);
    } else if (run.screen === 'combat') botFight(run);
    else if (run.screen === 'reward') {
      const values = run.reward.cards.map((c) => ({ rare: 3, uncommon: 2, common: 1 }[cardStats(c).rarity]));
      chooseReward(run, values.indexOf(Math.max(...values)));
    } else if (run.screen === 'shop') {
      let bought = true;
      while (bought) {
        bought = false;
        const idx = run.shop.items.findIndex((it) => !it.sold && it.kind !== 'remove' && run.gold >= it.price + 10);
        if (idx >= 0) bought = buyShopItem(run, idx);
      }
      run.shop = null; run.screen = 'map';
    } else if (run.screen === 'event') chooseEvent(run, run.hp > 30 ? 0 : 1);
    else if (run.screen === 'rest') {
      if (run.hp < run.maxHp * 0.6) restHeal(run);
      else {
        const idx = run.deck.findIndex((c) => !c.up && cardStats(c).dmg);
        if (idx >= 0) restUpgrade(run, idx); else restHeal(run);
      }
    } else if (run.screen === 'treasure') claimTreasure(run);
    else break;
  }
  return run;
}

// --- content pools ---
check('card pool >= 24', Object.keys(CARDS).length >= 24, String(Object.keys(CARDS).length));
check('enemy tiers: >=3 normal + elite + boss',
  Object.values(ENEMIES).filter((e) => e.tier === 'normal').length >= 3 &&
  Object.values(ENEMIES).some((e) => e.tier === 'elite') &&
  Object.values(ENEMIES).some((e) => e.tier === 'boss'));
check('relic pool >= 10', Object.keys(RELICS).length >= 10);
check('events have 2-3 options', EVENTS.every((e) => e.options.length >= 2 && e.options.length <= 3));

// --- map structure ---
{
  const run = createRun(42);
  check('map has 15 rows, boss on top', run.map.length === 15 && run.map[14][0].type === 'boss');
  check('every non-boss node links upward', run.map.slice(0, 14).flat().every((n) => n.links.length >= 1));
  const again = createRun(42);
  check('same seed = same map', JSON.stringify(run.map.map((r) => r.map((n) => n.type))) ===
    JSON.stringify(again.map.map((r) => r.map((n) => n.type))));
  startRun(run);
  check('first row reachable', reachableNodes(run).length >= 3);
  check('unreachable node refused', enterNode(run, run.map[5][0].id) === false);
}

// --- single fight + counters + intent execution ---
{
  const run = createRun(7);
  startRun(run);
  enterNode(run, run.map[0][0].id);
  check('combat starts with 5-card hand, 3 energy', run.screen === 'combat' && run.combat.hand.length === 5 && run.combat.energy === 3);
  const counts = deckCounts(run);
  check('deck counter sums to deck size',
    counts.draw + counts.discard + counts.exhaust + counts.hand === counts.deck, JSON.stringify(counts));
  const enemy = run.combat.enemies[0];
  enemy.intentIdx = enemy.pattern.findIndex((p) => p.kind === 'attack');
  const promised = intentDamage(enemy) * (currentIntent(enemy).hits || 1);
  run.combat.block = 0;
  const hpBefore = run.hp;
  // empty the hand so no retain/block surprises, then end turn
  run.combat.hand = [];
  endTurn(run);
  check('enemy intent executes for promised damage', hpBefore - run.hp >= promised - 0 && promised > 0,
    `promised ${promised}, lost ${hpBefore - run.hp}`);
  const turns = botFight(run);
  check('bot wins a normal fight', run.screen === 'reward', run.screen + ' after ' + turns + ' turns');
  const goldBefore = run.gold, deckBefore = run.deck.length;
  chooseReward(run, 0);
  check('reward grants gold + card, back to map', run.screen === 'map' && run.gold > goldBefore && run.deck.length === deckBefore + 1);
}

// --- relic hooks ---
{
  const run = createRun(11);
  startRun(run);
  gainRelic(run, 'ember_heart');
  gainRelic(run, 'iron_skin');
  gainRelic(run, 'venom_vial');
  gainRelic(run, 'stone_heart');
  check('stone heart raises max HP', run.maxHp === 98);
  startCombat(run, 'combat');
  check('ember heart = 4 energy', run.combat.maxEnergy === 4 && run.combat.energy === 4);
  check('iron skin = 8 starting block', run.combat.block === 8);
  check('venom vial poisons enemies', run.combat.enemies.every((e) => e.poison >= 3));
}

// --- shop / event / rest / treasure ---
{
  const run = createRun(3);
  startRun(run);
  run.gold = 500;
  run.shop = makeShop(run); run.screen = 'shop';
  const deckBefore = run.deck.length;
  check('shop sells a card', buyShopItem(run, 0) && run.deck.length === deckBefore + 1);
  run.event = EVENTS[0]; run.screen = 'event';
  const hpBefore = run.hp;
  chooseEvent(run, 1);
  check('event option applies (heal capped, back to map)', run.screen === 'map' && run.hp >= hpBefore);
  run.hp = 30; run.screen = 'rest';
  restHeal(run);
  check('rest heals 40%', run.hp === 30 + Math.round(run.maxHp * 0.4) && run.screen === 'map');
  run.screen = 'rest';
  check('rest upgrades a card', restUpgrade(run, 0) && run.deck[0].up === true);
  run.treasure = { relicId: 'war_banner', gold: 50 }; run.screen = 'treasure';
  const goldBefore = run.gold;
  claimTreasure(run);
  check('treasure grants gold + relic', run.gold === goldBefore + 50 && run.relics.includes('war_banner'));
}

// --- elite + boss fights are winnable with a built deck ---
{
  const run = createRun(5);
  startRun(run);
  run.deck = ['executioner', 'heavy_maul', 'twin_fangs', 'iron_bloom', 'mirror_aegis',
    'sweeping_arc', 'flame_dance', 'patient_guard', 'quick_hands', 'shatter_point',
    'venom_coat', 'guard_stance'].map((id) => ({ id, up: true }));
  gainRelic(run, 'ember_heart'); gainRelic(run, 'war_banner'); gainRelic(run, 'iron_skin');
  run.floor = 8;
  startCombat(run, 'elite');
  botFight(run);
  check('built deck beats an elite', run.screen === 'reward', run.screen + ' hp=' + run.hp);
  chooseReward(run, 0);
  run.hp = run.maxHp; run.floor = 15;
  startCombat(run, 'boss');
  botFight(run);
  check('built deck beats the boss', run.screen === 'reward' && run.pendingWin === true, run.screen + ' hp=' + run.hp);
  chooseReward(run, -1);
  check('boss reward leads to win screen', run.screen === 'win');
}

// --- full runs ---
{
  const results = [];
  for (let seed = 1; seed <= 16; seed++) {
    const run = botRun(seed);
    results.push(`${seed}:${run.screen}@f${run.floor}`);
  }
  console.log('full runs:', results.join(' '));
  const wins = results.filter((r) => r.includes(':win')).length;
  const deep = results.filter((r) => Number(r.split('@f')[1]) >= 12).length;
  check('bot reaches floor 12+ in most runs', deep >= 8, results.join(' '));
  check('bot wins at least some full runs', wins >= 2, results.join(' '));
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
