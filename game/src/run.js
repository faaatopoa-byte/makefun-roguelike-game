// Run + combat rules. Pure logic, no DOM: the browser renders this state
// and playtest.mjs imports the same functions to simulate full runs in Node.
import { PLAYER } from './config.js';
import { makeRng } from './random.js';
import { CARDS, STARTER_DECK, cardStats, makeCard, rollRewardCards } from './cards.js';
import { spawnEnemy, currentIntent, encounterFor } from './enemies.js';
import { RELICS, rollRelic, rollPotion } from './relics.js';
import { generateMap, findNode, reachableNodes } from './map.js';

export const EVENTS = [
  {
    id: 'shrine', title: 'The Ember Shrine', art: 'flame',
    body: 'A shrine of banked coals hums with old heat. Something in it wants an offering.',
    options: [
      { label: 'Offer 8 HP', detail: 'Gain a random relic', apply: (r) => { hurtPlayer(r, 8, true); gainRelic(r, rollRelic(r.rng, r.relics)); } },
      { label: 'Warm your hands', detail: 'Heal 14 HP', apply: (r) => healPlayer(r, 14) },
      { label: 'Walk away', detail: 'Nothing happens', apply: () => {} },
    ],
  },
  {
    id: 'merchant_ghost', title: 'The Pale Merchant', art: 'coin',
    body: 'A translucent merchant lays out three wares and smiles with too many teeth.',
    options: [
      { label: 'Buy a mystery card (45g)', detail: 'Random uncommon+ card', apply: (r) => { if (spendGold(r, 45)) { const c = rollRewardCards(r.rng, 1)[0]; r.deck.push(c); log(r, 'Bought ' + CARDS[c.id].name); } } },
      { label: 'Sell a memory', detail: 'Gain 70 Gold, lose 6 Max HP', apply: (r) => { gainGold(r, 70); r.maxHp -= 6; r.hp = Math.min(r.hp, r.maxHp); } },
      { label: 'Decline politely', detail: 'Gain 10 Gold for manners', apply: (r) => gainGold(r, 10) },
    ],
  },
  {
    id: 'fountain', title: 'Mirror Fountain', art: 'mirror',
    body: 'Your reflection in the water is holding a card you do not own. Yet.',
    options: [
      { label: 'Take the reflection card', detail: 'Upgrade a random card in your deck', apply: (r) => { const plain = r.deck.filter((c) => !c.up); if (plain.length) { const c = r.rng.pick(plain); c.up = true; log(r, CARDS[c.id].name + ' upgraded'); } } },
      { label: 'Drink deep', detail: 'Heal to full, gain a potion', apply: (r) => { r.hp = r.maxHp; gainPotion(r, rollPotion(r.rng)); } },
      { label: 'Shatter the surface', detail: 'Gain 40 Gold', apply: (r) => gainGold(r, 40) },
    ],
  },
  {
    id: 'gambler', title: 'The Dice Imp', art: 'dice',
    body: '"Double or nothing, climber?" The imp rattles bone dice in a tin cup.',
    options: [
      { label: 'Gamble 30 Gold', detail: '55%: win 75 Gold', apply: (r) => { if (spendGold(r, 30)) { if (r.rng.chance(0.55)) { gainGold(r, 75); log(r, 'The imp pays up!'); } else log(r, 'The imp cackles and vanishes.'); } } },
      { label: 'Challenge it to cards', detail: 'Lose 5 HP, gain a relic', apply: (r) => { hurtPlayer(r, 5, true); gainRelic(r, rollRelic(r.rng, r.relics)); } },
      { label: 'Refuse the game', detail: 'Heal 6 HP', apply: (r) => healPlayer(r, 6) },
    ],
  },
];

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: PLAYER.maxHp, maxHp: PLAYER.maxHp, gold: PLAYER.startGold,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: [null, null, null],
    map: generateMap(rng), currentNodeId: null, floor: 0,
    combat: null, reward: null, shop: null, event: null, treasure: null,
    log: [], fx: [], message: '', deckOpen: false, selected: -1,
    pendingWin: false, pendingRemove: false, restMode: 'menu', phoenixUsed: false,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, turns: 0, fights: 0 },
    startedAt: Date.now(),
  };
}
export function log(run, text) {
  run.log.push(text);
  if (run.log.length > 40) run.log.shift();
}
export function floater(run, target, text, color) {
  run.fx.push({ target, text: String(text), color, life: 1.6, seed: run.rng.next() });
}
export function hasRelic(run, id) { return run.relics.includes(id); }
export function healPlayer(run, n) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  if (run.hp > before) { floater(run, 'player', '+' + (run.hp - before), '#7ee08a'); log(run, `Healed ${run.hp - before} HP`); }
}
export function gainGold(run, n) {
  run.gold += n; run.stats.goldEarned += n;
  log(run, `+${n} Gold`);
}
export function spendGold(run, n) {
  if (run.gold < n) { run.message = 'Not enough Gold'; return false; }
  run.gold -= n; return true;
}
export function gainPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot === -1 || !id) { log(run, 'Potion belt full'); return false; }
  run.potions[slot] = id; log(run, 'Got a potion'); return true;
}
export function gainRelic(run, id) {
  if (!id || hasRelic(run, id)) return false;
  run.relics.push(id);
  log(run, 'Relic: ' + RELICS[id].name);
  if (id === 'stone_heart') { run.maxHp += 12; healPlayer(run, 12); }
  return true;
}
export function hurtPlayer(run, n, ignoreBlock = false) {
  const c = run.combat;
  let dmg = n;
  if (c && !ignoreBlock && c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed; dmg -= absorbed;
    if (absorbed) floater(run, 'player', 'Blocked ' + absorbed, '#57a8ff');
  }
  if (dmg > 0) {
    run.hp -= dmg;
    floater(run, 'player', '-' + dmg, '#ff5468');
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix_down') && !run.phoenixUsed && c) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      log(run, 'Phoenix Down revives you!');
      floater(run, 'player', 'REVIVED', '#ffc94d');
    } else {
      run.hp = 0;
      run.screen = 'lose';
      log(run, 'The ascent ends here.');
    }
  }
  return dmg;
}

export function startRun(run) { run.screen = 'map'; log(run, 'Choose your first room'); }

export function enterNode(run, nodeId) {
  const node = findNode(run.map, nodeId);
  if (!node || node.visited) return false;
  const ok = reachableNodes(run).some((n) => n.id === nodeId);
  if (!ok) { run.message = 'That room is not reachable'; return false; }
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  run.message = '';
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    run.shop = makeShop(run); run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS); run.screen = 'event';
  } else if (node.type === 'rest') {
    run.restMode = 'menu'; run.screen = 'rest';
  } else if (node.type === 'treasure') {
    run.treasure = { relicId: rollRelic(run.rng, run.relics), gold: run.rng.range(35, 70) };
    run.screen = 'treasure';
  }
  return true;
}

export function makeShop(run) {
  const discount = hasRelic(run, 'merchant_seal') ? 0.75 : 1;
  const price = (n) => Math.round(n * discount);
  const cards = rollRewardCards(run.rng, 3).map((card) => ({
    kind: 'card', card, price: price(cardStats(card).rarity === 'rare' ? 150 : cardStats(card).rarity === 'uncommon' ? 95 : 55), sold: false,
  }));
  const relicId = rollRelic(run.rng, run.relics);
  const potionId = rollPotion(run.rng);
  return {
    items: [
      ...cards,
      { kind: 'relic', id: relicId, price: price(160), sold: !relicId },
      { kind: 'potion', id: potionId, price: price(45), sold: false },
      { kind: 'remove', price: price(75), sold: false },
    ],
  };
}
export function buyShopItem(run, idx) {
  const item = run.shop && run.shop.items[idx];
  if (!item || item.sold) return false;
  if (!spendGold(run, item.price)) return false;
  item.sold = true;
  if (item.kind === 'card') { run.deck.push(item.card); log(run, 'Bought ' + CARDS[item.card.id].name); }
  if (item.kind === 'relic') gainRelic(run, item.id);
  if (item.kind === 'potion') gainPotion(run, item.id);
  if (item.kind === 'remove') { run.pendingRemove = true; run.deckOpen = true; run.message = 'Choose a card to remove'; }
  return true;
}
export function removeDeckCard(run, deckIdx) {
  if (!run.pendingRemove || !run.deck[deckIdx]) return false;
  log(run, 'Removed ' + CARDS[run.deck[deckIdx].id].name);
  run.deck.splice(deckIdx, 1);
  run.pendingRemove = false; run.deckOpen = false; run.message = '';
  return true;
}
export function chooseEvent(run, idx) {
  if (!run.event || !run.event.options[idx]) return false;
  run.event.options[idx].apply(run);
  run.event = null;
  if (run.screen !== 'lose') run.screen = 'map';
  return true;
}
export function restHeal(run) {
  healPlayer(run, Math.round(run.maxHp * 0.4));
  run.screen = 'map'; return true;
}
export function restUpgrade(run, deckIdx) {
  const card = run.deck[deckIdx];
  if (!card || card.up) return false;
  card.up = true;
  log(run, 'Upgraded ' + CARDS[card.id].name);
  run.deckOpen = false; run.restMode = 'menu'; run.screen = 'map';
  return true;
}
export function claimTreasure(run) {
  if (!run.treasure) return false;
  gainGold(run, run.treasure.gold);
  gainRelic(run, run.treasure.relicId);
  run.treasure = null; run.screen = 'map';
  return true;
}
export function leaveToMap(run) {
  run.shop = null; run.event = null;
  if (run.screen !== 'lose') run.screen = 'map';
}

// ---------------- combat ----------------
export function startCombat(run, kind) {
  const ids = encounterFor(run.rng, kind, run.floor);
  const maxEnergy = PLAYER.energy + (hasRelic(run, 'ember_heart') ? 1 : 0);
  run.combat = {
    kind, turn: 1, energy: maxEnergy, maxEnergy,
    enemies: ids.map((id) => spawnEnemy(id, run.rng, run.floor)),
    hand: [], drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [],
    block: hasRelic(run, 'iron_skin') ? 8 : 0,
    strength: hasRelic(run, 'war_banner') ? 1 : 0,
    weak: 0, vuln: 0, firstAttackUsed: false,
  };
  for (const e of run.combat.enemies) {
    if (hasRelic(run, 'venom_vial')) e.poison += 3;
    if (hasRelic(run, 'glass_lens')) e.vuln += 1;
  }
  run.selected = -1;
  run.stats.fights += 1;
  run.screen = 'combat';
  drawCards(run, PLAYER.draw + (hasRelic(run, 'swift_boots') ? 1 : 0));
  log(run, kind === 'boss' ? 'The Ashwyrm wakes!' : kind === 'elite' ? 'An elite blocks the way!' : 'Enemies approach!');
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      log(run, 'Discard shuffled into deck');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function damageEnemy(run, enemy, raw) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dmg -= absorbed;
    if (absorbed) floater(run, enemy, 'Blocked ' + absorbed, '#57a8ff');
  }
  enemy.hp -= dmg;
  enemy.flash = 1;
  floater(run, enemy, dmg > 0 ? '-' + dmg : '0', '#ffc94d');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    run.stats.kills += 1;
    log(run, enemy.name + ' defeated!');
    floater(run, enemy, 'SLAIN', '#ff5468');
  }
  return dmg;
}
export function aliveEnemies(run) { return run.combat.enemies.filter((e) => !e.dead); }

export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return false;
  const card = c.hand[handIdx];
  if (!card) return false;
  const s = cardStats(card);
  if (s.cost > c.energy) { run.message = 'Not enough Energy'; return false; }
  const alive = aliveEnemies(run);
  let target = targetIdx !== null ? c.enemies[targetIdx] : alive[0];
  if (target && target.dead) target = alive[0];
  c.energy -= s.cost;
  c.hand.splice(handIdx, 1);
  run.selected = -1; run.message = '';
  run.stats.cardsPlayed += 1;
  log(run, 'Played ' + s.name);
  if (s.selfDmg) hurtPlayer(run, s.selfDmg, true);
  if (s.block) { c.block += s.block; floater(run, 'player', '+' + s.block + ' Block', '#57a8ff'); }
  if (s.strength) { c.strength += s.strength; floater(run, 'player', '+' + s.strength + ' Str', '#ff7a3c'); }
  if (s.energy) c.energy += s.energy;
  if (s.heal) healPlayer(run, s.heal);
  if (s.gold) gainGold(run, s.gold);
  const targets = s.aoe ? aliveEnemies(run) : (target ? [target] : []);
  if (s.dmg) {
    let bonus = c.strength;
    if (hasRelic(run, 'battle_drum') && !c.firstAttackUsed && s.type === 'attack') bonus += 4;
    c.firstAttackUsed = true;
    for (const t of targets) {
      const hits = s.hits || 1;
      for (let h = 0; h < hits && !t.dead; h++) {
        let raw = s.dmg + bonus;
        if (s.poisonPer) raw += s.poisonPer * t.poison;
        if (c.weak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(run, t, raw);
      }
    }
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (s.poison) { t.poison += s.poison; floater(run, t, 'Poison ' + t.poison, '#7ee08a'); }
    if (s.vuln) { t.vuln += s.vuln; floater(run, t, 'Vulnerable', '#ff5468'); }
    if (s.weak) { t.weak += s.weak; floater(run, t, 'Weak', '#9b6bff'); }
  }
  if (s.draw) drawCards(run, s.draw);
  if (s.exhaust || s.type === 'power') c.exhaust.push(card);
  else c.discard.push(card);
  checkCombatWin(run);
  return true;
}

export function usePotion(run, slot) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!id) return false;
  if (id === 'mending_salve') { healPlayer(run, 18); }
  else if (!c || run.screen !== 'combat') { run.message = 'Use that in combat'; return false; }
  else if (id === 'fire_flask') { for (const e of aliveEnemies(run)) damageEnemy(run, e, 16); }
  else if (id === 'guard_tonic') { c.block += 14; floater(run, 'player', '+14 Block', '#57a8ff'); }
  else if (id === 'vigor_draught') { c.energy += 2; drawCards(run, 2); }
  run.potions[slot] = null;
  log(run, 'Used a potion');
  if (c) checkCombatWin(run);
  return true;
}

function checkCombatWin(run) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return false;
  if (aliveEnemies(run).length > 0) return false;
  healPlayer(run, 3);
  if (hasRelic(run, 'blood_chalice')) healPlayer(run, 4);
  let gold = c.kind === 'boss' ? 120 : c.kind === 'elite' ? run.rng.range(45, 70) : run.rng.range(18, 38);
  if (hasRelic(run, 'deep_pockets')) gold = Math.round(gold * 1.35);
  const cards = rollRewardCards(run.rng, 3);
  if (hasRelic(run, 'lucky_clover')) for (const card of cards) if (run.rng.chance(0.3)) card.up = true;
  run.reward = {
    cards, gold,
    relicId: c.kind === 'elite' || c.kind === 'boss' ? rollRelic(run.rng, run.relics) : null,
    potionId: run.rng.chance(0.45) ? rollPotion(run.rng) : null,
    kind: c.kind,
  };
  run.pendingWin = c.kind === 'boss';
  run.screen = 'reward';
  log(run, 'Victory!');
  return true;
}
export function chooseReward(run, idx) {
  if (!run.reward) return false;
  gainGold(run, run.reward.gold);
  if (run.reward.relicId) gainRelic(run, run.reward.relicId);
  if (run.reward.potionId) gainPotion(run, run.reward.potionId);
  if (idx >= 0 && run.reward.cards[idx]) {
    run.deck.push(run.reward.cards[idx]);
    log(run, 'Added ' + CARDS[run.reward.cards[idx].id].name + ' to deck');
  }
  run.reward = null;
  run.combat = null;
  run.screen = run.pendingWin ? 'win' : 'map';
  run.pendingWin = false;
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return false;
  run.stats.turns += 1;
  // Discard hand except Retain cards.
  c.hand = c.hand.filter((card) => {
    if (cardStats(card).retain) return true;
    c.discard.push(card); return false;
  });
  run.selected = -1;
  // Enemies act on the intent they showed.
  for (const e of c.enemies) {
    if (e.dead || run.screen !== 'combat') continue;
    if (e.poison > 0) {
      e.hp -= e.poison;
      floater(run, e, 'Poison -' + e.poison, '#7ee08a');
      log(run, `${e.name} takes ${e.poison} Poison`);
      e.poison -= 1;
      if (e.hp <= 0) { e.dead = true; e.hp = 0; run.stats.kills += 1; log(run, e.name + ' melts away'); continue; }
    }
    e.block = 0;
    const it = currentIntent(e);
    if (it.kind === 'attack') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits && run.screen === 'combat'; h++) {
        let per = it.dmg + e.strength;
        if (e.weak > 0) per = Math.floor(per * 0.75);
        if (c.vuln > 0) per = Math.floor(per * 1.5);
        log(run, `${e.name} hits for ${per}`);
        hurtPlayer(run, per);
        if (hasRelic(run, 'thorn_crown') && !e.dead) damageEnemy(run, e, 3);
      }
      if (it.block) e.block += it.block;
    } else if (it.kind === 'block') {
      e.block += it.block; log(run, `${e.name} gains ${it.block} Block`);
    } else if (it.kind === 'buff') {
      e.strength += it.strength; floater(run, e, '+' + it.strength + ' Str', '#ff7a3c');
      log(run, `${e.name} grows stronger`);
    } else if (it.kind === 'debuff') {
      if (it.weak) c.weak += it.weak;
      if (it.vuln) c.vuln += it.vuln;
      floater(run, 'player', 'Cursed!', '#9b6bff');
      log(run, `${e.name} curses you`);
    } else if (it.kind === 'charge') {
      e.block += 6; floater(run, e, 'CHARGING!', '#ff5468');
      log(run, `${e.name} charges a huge blow`);
    } else if (it.kind === 'summon') {
      if (aliveEnemies(run).length < 4) {
        const imp = spawnEnemy('mossimp', run.rng, run.floor);
        c.enemies.push(imp);
        log(run, `${e.name} summons a Moss Imp`);
      } else { e.strength += 2; log(run, `${e.name} grows stronger`); }
    }
    e.intentIdx += 1;
    if (e.weak > 0) e.weak -= 1;
    if (e.vuln > 0) e.vuln -= 1;
  }
  if (run.screen !== 'combat') return true;
  if (checkCombatWin(run)) return true;
  // New player turn.
  c.turn += 1;
  c.block = 0;
  c.energy = c.maxEnergy;
  c.firstAttackUsed = false;
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  drawCards(run, PLAYER.draw + (hasRelic(run, 'swift_boots') ? 1 : 0));
  return true;
}
export function deckCounts(run) {
  const c = run.combat;
  if (!c) return { deck: run.deck.length, draw: run.deck.length, discard: 0, exhaust: 0, hand: 0 };
  return { deck: run.deck.length, draw: c.drawPile.length, discard: c.discard.length, exhaust: c.exhaust.length, hand: c.hand.length };
}
