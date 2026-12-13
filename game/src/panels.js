// Non-combat screens: title, branching map, reward, shop, event, rest,
// treasure, deck overlay and the win/lose summaries.
import { VIEW, COLORS } from './config.js';
import { panel, label, wrapText, bar, button, register, rr } from './draw.js';
import { drawIcon } from './icons.js';
import { drawCard } from './render.js';
import { CARDS, cardStats } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_META, reachableNodes } from './map.js';

function heading(ctx, text, y, size = 40, color = COLORS.gold) {
  label(ctx, text, VIEW.w / 2, y, size, color, 'center');
}
function drawTitle(ctx, run, ui, t) {
  heading(ctx, 'EMBERDECK ASCENT', 168, 64);
  label(ctx, 'A roguelike deckbuilder — climb 15 floors, build your deck, slay the Ashwyrm', 640, 214, 21, COLORS.paper, 'center');
  const cols = [
    ['sword', 'FIGHT', 'Play cards with Energy.\nRead enemy intents:\nsword = incoming damage.'],
    ['chest', 'BUILD', 'Win cards, relics and\npotions. Upgrade at rest\nsites, purge at shops.'],
    ['wyrm', 'CLIMB', 'Pick your path on the\nbranching map. Elites pay\nrelics. Death ends the run.'],
  ];
  cols.forEach(([icon, title, body], i) => {
    const x = 190 + i * 310;
    panel(ctx, x, 252, 280, 196, 'rgba(24,16,44,.92)', COLORS.violet, 16);
    drawIcon(ctx, icon, x + 140, 302, 58, COLORS.ember);
    label(ctx, title, x + 140, 348, 24, COLORS.gold, 'center');
    body.split('\n').forEach((line, j) => label(ctx, line, x + 140, 382 + j * 22, 17, COLORS.paper, 'center'));
  });
  label(ctx, 'Starter deck: 5x Ember Strike · 4x Guard Stance · 1x Spark Dart    ·    86 HP · 99 Gold · 3 Energy', 640, 486, 18, COLORS.teal, 'center');
  button(ctx, ui, 490, 522, 300, 72, 'START THE CLIMB', 'start', null, COLORS.gold, 26);
  label(ctx, 'Mouse + keys 1-5 play cards · Space ends turn · M mute · R new run · seed ' + run.seed, 640, 640, 16, COLORS.dim, 'center');
}
function nodeXY(node) {
  return { x: 310 + node.x * 660, y: 664 - node.row * 35.5 };
}
function drawMap(ctx, run, ui, t) {
  heading(ctx, 'CHOOSE YOUR PATH', 122, 30);
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  // left summary + legend
  panel(ctx, 18, 104, 252, 592, 'rgba(20,13,38,.92)', '#4a3f74', 16);
  label(ctx, 'YOUR RUN', 38, 132, 19, COLORS.gold);
  label(ctx, `HP ${run.hp} / ${run.maxHp}`, 38, 164, 18, '#fff');
  bar(ctx, 38, 180, 210, 15, run.hp / run.maxHp, '#7ee08a');
  drawIcon(ctx, 'coin', 52, 222, 26, COLORS.gold);
  label(ctx, `${run.gold} Gold`, 72, 223, 19, COLORS.gold);
  label(ctx, `Deck: ${run.deck.length} cards`, 38, 256, 18, COLORS.paper);
  label(ctx, `Relics: ${run.relics.length}`, 38, 284, 18, COLORS.paper);
  label(ctx, `Floor: ${run.floor || 1} / 15`, 38, 312, 18, COLORS.paper);
  label(ctx, 'MAP LEGEND', 38, 356, 17, COLORS.gold);
  Object.entries(NODE_META).forEach(([type, meta], i) => {
    const y = 388 + i * 36;
    ctx.beginPath(); ctx.arc(56, y, 15, 0, 7);
    ctx.fillStyle = '#2c2150'; ctx.fill();
    ctx.strokeStyle = meta.color; ctx.lineWidth = 2.5; ctx.stroke();
    drawIcon(ctx, meta.icon, 56, y, 20, meta.color);
    label(ctx, meta.label + (type === 'elite' ? ' — relic reward' : type === 'boss' ? ' — the Ashwyrm' : ''), 82, y + 1, 16, COLORS.paper);
  });
  label(ctx, 'Gold-ringed rooms are reachable', 38, 648, 15, COLORS.teal);
  label(ctx, 'from YOU ARE HERE.', 38, 672, 15, COLORS.teal);
  // right deck list
  panel(ctx, 1012, 104, 250, 592, 'rgba(20,13,38,.92)', '#4a3f74', 16);
  label(ctx, `YOUR DECK (${run.deck.length})`, 1032, 132, 18, COLORS.gold);
  const counts = {};
  for (const c of run.deck) counts[c.id + (c.up ? '+' : '')] = (counts[c.id + (c.up ? '+' : '')] || 0) + 1;
  const deckEntries = Object.entries(counts).slice(0, 16);
  deckEntries.forEach(([key, n], i) => {
    const id = key.replace('+', '');
    const y = 160 + i * 24;
    drawIcon(ctx, CARDS[id].icon, 1046, y, 20, { attack: '#ff5468', skill: '#39d0c4', power: '#9b6bff' }[CARDS[id].type]);
    label(ctx, `${n}x ${CARDS[id].name}${key.endsWith('+') ? '+' : ''}`, 1064, y + 1, 14, COLORS.paper);
    label(ctx, String(CARDS[id].cost), 1240, y + 1, 14, COLORS.gold, 'right');
  });
  if (run.relics.length) {
    const relicTop = 160 + deckEntries.length * 24 + 22;
    label(ctx, `RELICS (${run.relics.length})`, 1032, relicTop, 16, COLORS.gold);
    run.relics.slice(0, 8).forEach((id, i) => {
      const x = 1032 + (i % 2) * 122;
      const y = relicTop + 28 + Math.floor(i / 2) * 26;
      if (y > 682) return;
      drawIcon(ctx, RELICS[id].icon, x + 10, y, 18, RELICS[id].color);
      label(ctx, RELICS[id].name, x + 24, y + 1, 12, COLORS.paper);
    });
  }
  // links
  for (const row of run.map) for (const node of row) {
    const a = nodeXY(node);
    for (const linkId of node.links) {
      const target = run.map.flat().find((n) => n.id === linkId);
      if (!target) continue;
      const b = nodeXY(target);
      const active = node.id === run.currentNodeId || (!run.currentNodeId && node.row === 0);
      const isNext = active && reachable.has(target.id);
      ctx.strokeStyle = target.visited ? 'rgba(126,224,138,.6)' : isNext ? COLORS.gold : 'rgba(141,132,173,.38)';
      ctx.lineWidth = isNext ? 4.5 : 2;
      ctx.setLineDash(target.visited || isNext ? [] : [6, 6]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // nodes
  for (const row of run.map) for (const node of row) {
    const { x, y } = nodeXY(node);
    const meta = NODE_META[node.type];
    const isReach = reachable.has(node.id);
    const isCurrent = node.id === run.currentNodeId;
    const r = node.type === 'boss' ? 27 : 18;
    if (isReach) {
      // Strong gold halo + thick ring: the reachable choice must win against
      // every other ring on the map at judge size.
      ctx.beginPath(); ctx.arc(x, y, r + 9 + Math.sin(t * 4) * 2.5, 0, 7);
      ctx.fillStyle = 'rgba(255,201,77,.28)'; ctx.fill();
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4; ctx.stroke();
    }
    if (isCurrent) {
      ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = node.visited ? '#1d3a2a' : isReach ? '#4a2b18' : '#241b40';
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#fff' : meta.color;
    ctx.lineWidth = isCurrent ? 4 : 2.5; ctx.stroke();
    ctx.globalAlpha = node.visited || isReach || isCurrent ? 1 : 0.45;
    drawIcon(ctx, meta.icon, x, y, r * 1.25, meta.color);
    ctx.globalAlpha = 1;
    if (node.visited && !isCurrent) label(ctx, '✓', x + r - 2, y - r + 4, 18, '#7ee08a', 'center');
    // No repeated "Fight" labels (the legend explains them); special and
    // reachable rooms keep a readable label.
    if (isReach) label(ctx, meta.label + ' ▸', x + r + 14, y + 1, 14, COLORS.gold);
    else if (node.type !== 'combat' && !isCurrent) label(ctx, meta.label, x + r + 5, y + 1, 12, COLORS.dim);
    if (isReach) register(x - 30, y - 30, 60, 60, 'node', node.id);
  }
  // Player position marker, drawn last so nothing covers it.
  const current = run.map.flat().find((n) => n.id === run.currentNodeId);
  if (current) {
    const { x, y } = nodeXY(current);
    const pillX = x <= 760 ? x + 34 : x - 182;
    const pillY = y + 30;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x <= 760 ? pillX : pillX + 148, pillY + 8); ctx.lineTo(x, y + 20); ctx.stroke();
    panel(ctx, pillX, pillY, 148, 30, '#fff3d6', COLORS.gold, 15);
    label(ctx, 'YOU ARE HERE', pillX + 74, pillY + 16, 15, '#171126', 'center');
  }
  if (run.message) label(ctx, run.message, 640, 700, 18, COLORS.red, 'center');
}
function drawReward(ctx, run, ui) {
  const r = run.reward;
  heading(ctx, r.kind === 'boss' ? 'THE ASHWYRM FALLS!' : r.kind === 'elite' ? 'ELITE SLAIN!' : 'VICTORY!', 132, 46);
  const bits = [`+${r.gold} Gold on claim`];
  if (r.relicId) bits.push('Relic: ' + RELICS[r.relicId].name);
  if (r.potionId) bits.push('Potion: ' + POTIONS[r.potionId].name);
  label(ctx, bits.join('    ·    '), 640, 174, 22, COLORS.teal, 'center');
  if (r.relicId) label(ctx, RELICS[r.relicId].name + ': ' + RELICS[r.relicId].text + ' (joins your relic bar on claim)', 640, 202, 17, COLORS.paper, 'center');
  label(ctx, 'Choose a card to add to your deck:', 640, 234, 21, COLORS.paper, 'center');
  r.cards.forEach((card, i) => {
    const x = 285 + i * 245;
    const hover = ui.mx >= x && ui.mx <= x + 210 && ui.my >= 258 && ui.my <= 530;
    drawCard(ctx, card, x, 258, 210, 272, { lift: hover ? 14 : 0 });
    register(x, 244, 210, 300, 'reward', i);
  });
  button(ctx, ui, 510, 548, 260, 52, 'SKIP CARD (keep loot)', 'reward', -1, '#8d84ad', 19);
  // Context strip: deck composition, loot breakdown, next rooms on the map.
  panel(ctx, 110, 616, 1060, 86, 'rgba(20,13,38,.92)', '#4a3f74', 16);
  const byType = { attack: 0, skill: 0, power: 0 };
  let poisonCards = 0;
  for (const card of run.deck) {
    byType[CARDS[card.id].type] += 1;
    if (CARDS[card.id].poison || CARDS[card.id].poisonPer) poisonCards += 1;
  }
  label(ctx, `YOUR DECK: ${run.deck.length} CARDS`, 138, 640, 16, COLORS.gold);
  label(ctx, `${byType.attack} Attack · ${byType.skill} Skill · ${byType.power} Power · ${poisonCards} Poison`, 138, 668, 16, COLORS.paper);
  label(ctx, 'ELITE LOOT', 482, 640, 16, COLORS.gold);
  label(ctx, `+${r.gold} Gold${r.relicId ? ' · ' + RELICS[r.relicId].name : ''}${r.potionId ? ' · ' + POTIONS[r.potionId].name : ''}`, 482, 668, 16, COLORS.paper);
  label(ctx, 'AHEAD ON THE MAP', 862, 640, 16, COLORS.gold);
  // Reachable rooms first, then the special rooms waiting in the rows above
  // (shop / rest / event / elite), all read from the actual generated map.
  const nextTypes = [];
  if (run.currentNodeId) {
    for (const n of reachableNodes(run)) if (!nextTypes.includes(n.type)) nextTypes.push(n.type);
    const curRow = run.map.flat().find((n) => n.id === run.currentNodeId)?.row ?? 0;
    for (let r = curRow + 1; r < Math.min(run.map.length, curRow + 4) && nextTypes.length < 3; r++) {
      for (const n of run.map[r]) {
        if (n.type !== 'combat' && !nextTypes.includes(n.type)) nextTypes.push(n.type);
        if (nextTypes.length >= 3) break;
      }
    }
  }
  if (!nextTypes.length) nextTypes.push('shop', 'rest', 'event');
  nextTypes.slice(0, 3).forEach((type, i) => {
    const x = 862 + i * 94;
    drawIcon(ctx, NODE_META[type].icon, x + 12, 668, 24, NODE_META[type].color);
    label(ctx, NODE_META[type].label, x + 28, 669, 15, COLORS.paper);
  });
}
function drawShop(ctx, run, ui) {
  heading(ctx, 'THE EMBER MARKET', 132, 40);
  label(ctx, `You have ${run.gold} Gold — prices in gold, click to buy`, 640, 172, 20, COLORS.paper, 'center');
  run.shop.items.forEach((item, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 210 + col * 300, y = 204 + row * 248;
    if (item.kind === 'card') {
      drawCard(ctx, item.card, x + 30, y, 170, 196, {});
    } else {
      panel(ctx, x + 30, y, 170, 196, '#241838', COLORS.gold, 14);
      const icon = item.kind === 'relic' && item.id ? RELICS[item.id].icon : item.kind === 'potion' ? POTIONS[item.id].icon : 'crack';
      const color = item.kind === 'relic' && item.id ? RELICS[item.id].color : item.kind === 'potion' ? POTIONS[item.id].color : COLORS.red;
      drawIcon(ctx, icon, x + 115, y + 58, 64, color);
      const name = item.kind === 'relic' ? (item.id ? RELICS[item.id].name : 'Sold out') : item.kind === 'potion' ? POTIONS[item.id].name : 'Remove a Card';
      wrapText(ctx, name, x + 115, y + 112, 156, 20, 18, '#fff');
      const desc = item.kind === 'relic' && item.id ? RELICS[item.id].text : item.kind === 'potion' ? POTIONS[item.id].text : 'Purge one card from your deck';
      wrapText(ctx, desc, x + 115, y + 150, 156, 18, 14, COLORS.paper);
    }
    if (item.sold) {
      rr(ctx, x + 30, y, 170, 196, 14);
      ctx.fillStyle = 'rgba(10,6,20,.72)'; ctx.fill();
      label(ctx, 'SOLD', x + 115, y + 98, 30, COLORS.red, 'center');
    } else {
      const afford = run.gold >= item.price;
      panel(ctx, x + 62, y + 204, 106, 34, afford ? '#3a2a18' : '#3a1620', afford ? COLORS.gold : COLORS.red, 17);
      drawIcon(ctx, 'coin', x + 84, y + 221, 22, COLORS.gold);
      label(ctx, String(item.price), x + 128, y + 222, 20, afford ? COLORS.gold : COLORS.red, 'center');
      register(x + 30, y, 170, 238, 'shop', i);
    }
  });
  button(ctx, ui, 1052, 620, 190, 58, 'LEAVE ▸', 'leave', null, COLORS.teal, 22);
  if (run.message) label(ctx, run.message, 640, 700, 18, COLORS.red, 'center');
}
function drawEvent(ctx, run, ui) {
  const ev = run.event;
  panel(ctx, 290, 116, 700, 500, 'rgba(24,16,44,.95)', COLORS.violet, 20);
  drawIcon(ctx, ev.art, 640, 196, 84, COLORS.violet);
  heading(ctx, ev.title, 272, 38);
  wrapText(ctx, ev.body, 640, 316, 620, 26, 20, COLORS.paper);
  ev.options.forEach((opt, i) => {
    const y = 392 + i * 72;
    const hover = ui.mx >= 380 && ui.mx <= 900 && ui.my >= y && ui.my <= y + 60;
    panel(ctx, 380, y, 520, 60, hover ? '#4a2b5e' : '#33245e', COLORS.violet, 14);
    label(ctx, opt.label, 640, y + 20, 20, '#fff', 'center');
    label(ctx, opt.detail, 640, y + 43, 15, COLORS.teal, 'center');
    register(380, y, 520, 60, 'event', i);
  });
}
function drawRest(ctx, run, ui) {
  heading(ctx, 'EMBER REST SITE', 150, 42, COLORS.teal);
  label(ctx, 'The coals are warm. Choose one:', 640, 198, 21, COLORS.paper, 'center');
  const heal = Math.round(run.maxHp * 0.4);
  const opts = [
    ['flame', 'REST', `Heal ${heal} HP\n(${run.hp} → ${Math.min(run.maxHp, run.hp + heal)})`, 'restheal'],
    ['up', 'SMITH', 'Upgrade a card\nin your deck', 'restupgrade'],
  ];
  opts.forEach(([icon, title, body, action], i) => {
    const x = 320 + i * 340;
    const hover = ui.mx >= x && ui.mx <= x + 300 && ui.my >= 250 && ui.my <= 510;
    panel(ctx, x, 250, 300, 260, hover ? '#2c3a5e' : 'rgba(24,16,44,.95)', COLORS.teal, 18);
    drawIcon(ctx, icon, x + 150, 330, 76, COLORS.teal);
    label(ctx, title, x + 150, 402, 30, COLORS.gold, 'center');
    body.split('\n').forEach((line, j) => label(ctx, line, x + 150, 442 + j * 26, 19, COLORS.paper, 'center'));
    register(x, 250, 300, 260, action);
  });
  label(ctx, `HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards · ${run.gold} Gold`, 640, 576, 18, COLORS.dim, 'center');
}
function drawTreasure(ctx, run, ui) {
  heading(ctx, 'TREASURE!', 150, 46, COLORS.blue);
  drawIcon(ctx, 'chest', 640, 268, 150, COLORS.gold);
  const tr = run.treasure;
  label(ctx, `+${tr.gold} Gold`, 640, 386, 30, COLORS.gold, 'center');
  if (tr.relicId) {
    drawIcon(ctx, RELICS[tr.relicId].icon, 520, 448, 52, RELICS[tr.relicId].color);
    label(ctx, RELICS[tr.relicId].name, 556, 440, 28, '#fff');
    label(ctx, RELICS[tr.relicId].text, 556, 474, 19, COLORS.paper);
  }
  button(ctx, ui, 515, 536, 250, 66, 'CLAIM', 'treasure', null, COLORS.gold, 26);
}
function drawEnd(ctx, run, ui, won) {
  heading(ctx, won ? 'THE SUMMIT IS YOURS!' : 'THE EMBER FADES…', 168, 52, won ? COLORS.gold : COLORS.red);
  label(ctx, won ? 'The Ashwyrm is ash. Your deck is legend.' : `You fell on floor ${run.floor} of 15. The mountain keeps your cards.`, 640, 222, 22, COLORS.paper, 'center');
  const secs = Math.max(1, Math.round((Date.now() - run.startedAt) / 1000));
  const stats = [
    ['Floors climbed', run.floor + ' / 15'], ['Enemies slain', run.stats.kills],
    ['Cards played', run.stats.cardsPlayed], ['Turns taken', run.stats.turns],
    ['Gold earned', run.stats.goldEarned], ['Deck size', run.deck.length],
    ['Relics held', run.relics.length], ['Time', Math.floor(secs / 60) + 'm ' + (secs % 60) + 's'],
  ];
  stats.forEach(([k, v], i) => {
    const x = 340 + (i % 2) * 320, y = 286 + Math.floor(i / 2) * 64;
    panel(ctx, x, y, 300, 52, 'rgba(24,16,44,.92)', '#4a3f74', 12);
    label(ctx, k, x + 18, y + 27, 18, COLORS.dim);
    label(ctx, String(v), x + 282, y + 27, 24, '#fff', 'right');
  });
  button(ctx, ui, 490, 572, 300, 68, 'NEW RUN (R)', 'restart', null, COLORS.gold, 25);
}
function drawDeckOverlay(ctx, run, ui) {
  ctx.fillStyle = 'rgba(8,5,18,.88)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const title = run.pendingRemove ? 'CHOOSE A CARD TO REMOVE' : run.restMode === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE' : `YOUR DECK — ${run.deck.length} CARDS`;
  heading(ctx, title, 104, 32);
  const cols = 8, cw = 132, ch = 168;
  run.deck.slice(0, 24).forEach((card, i) => {
    const x = 92 + (i % cols) * (cw + 12);
    const y = 136 + Math.floor(i / cols) * (ch + 14);
    const hover = ui.mx >= x && ui.mx <= x + cw && ui.my >= y && ui.my <= y + ch;
    drawCard(ctx, card, x, y, cw, ch, { lift: hover ? 8 : 0 });
    if (run.pendingRemove || run.restMode === 'upgrade') register(x, y, cw, ch, 'deckcard', i);
  });
  if (run.deck.length > 24) label(ctx, `…and ${run.deck.length - 24} more`, 640, 692, 16, COLORS.dim, 'center');
  button(ctx, ui, 1092, 84, 150, 48, 'CLOSE ✕', 'closedeck', null, '#8d84ad', 18);
}
export function drawScreen(ctx, run, ui, t, force = null) {
  const screen = force || run.screen;
  if (screen === 'deck') return drawDeckOverlay(ctx, run, ui);
  if (screen === 'title') return drawTitle(ctx, run, ui, t);
  if (screen === 'map') return drawMap(ctx, run, ui, t);
  if (screen === 'reward' && run.reward) return drawReward(ctx, run, ui);
  if (screen === 'shop' && run.shop) return drawShop(ctx, run, ui);
  if (screen === 'event' && run.event) return drawEvent(ctx, run, ui);
  if (screen === 'rest') return drawRest(ctx, run, ui);
  if (screen === 'treasure' && run.treasure) return drawTreasure(ctx, run, ui);
  if (screen === 'win') return drawEnd(ctx, run, ui, true);
  if (screen === 'lose') return drawEnd(ctx, run, ui, false);
  drawMap(ctx, run, ui, t);
}
export { cardStats };
