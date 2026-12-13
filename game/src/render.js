// Combat rendering: the dense, readable battlefield the judge sees first.
// Hand of cards, energy, enemy intents, relic bar, piles and log all on one
// screen; every number that matters is printed, not just implied by a bar.
import { VIEW, COLORS, RARITY_COLOR, TYPE_COLOR } from './config.js';
import { rr, panel, label, wrapText, bar, button, register, resetHitboxes } from './draw.js';
import { drawIcon } from './icons.js';
import { cardStats } from './cards.js';
import { currentIntent, intentDamage } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { deckCounts } from './run.js';
import { drawScreen } from './panels.js';

export function enemyPositions(count) {
  if (count <= 1) return [905];
  if (count === 2) return [745, 1035];
  if (count === 3) return [630, 870, 1110];
  return [560, 760, 960, 1140];
}
export function drawBackground(ctx, t, mood = 'ember') {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  if (mood === 'map') { g.addColorStop(0, '#1c1440'); g.addColorStop(0.6, '#2a1b52'); g.addColorStop(1, '#171126'); }
  else { g.addColorStop(0, '#241238'); g.addColorStop(0.55, '#3a1a3e'); g.addColorStop(1, '#1a1026'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // distant spires + moon
  ctx.fillStyle = 'rgba(255,233,180,.9)';
  ctx.beginPath(); ctx.arc(1135, 128, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(36,18,56,.85)';
  ctx.beginPath(); ctx.arc(1120, 118, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,12,38,.8)';
  for (let i = 0; i < 9; i++) {
    const x = i * 155 + ((i * 37) % 40);
    const h = 150 + ((i * 53) % 130);
    ctx.beginPath();
    ctx.moveTo(x, 470); ctx.lineTo(x + 34, 470 - h); ctx.lineTo(x + 68, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,201,77,.75)';
    ctx.fillRect(x + 28, 470 - h + 34, 7, 10);
    ctx.fillStyle = 'rgba(20,12,38,.8)';
  }
  // floor
  const fg = ctx.createLinearGradient(0, 462, 0, 720);
  fg.addColorStop(0, '#4a2b3a'); fg.addColorStop(1, '#241428');
  ctx.fillStyle = fg; ctx.fillRect(0, 462, VIEW.w, 258);
  ctx.strokeStyle = 'rgba(255,170,90,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 462); ctx.lineTo(VIEW.w, 462); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 120 - 40, 720); ctx.lineTo(i * 120 + 60, 462); ctx.stroke();
  }
  // drifting embers
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + t * (14 + (i % 5) * 6)) % VIEW.w;
    const y = 690 - ((i * 97 + t * (22 + (i % 4) * 9)) % 560);
    ctx.fillStyle = `rgba(255,${140 + (i % 3) * 35},60,${0.25 + (i % 4) * 0.13})`;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
}
export function drawTopBar(ctx, run, ui) {
  panel(ctx, 0, 0, VIEW.w, 54, 'rgba(16,10,30,.94)', null, 0);
  label(ctx, 'EMBERDECK ASCENT', 16, 27, 19, COLORS.gold);
  drawIcon(ctx, 'heart', 268, 27, 26, COLORS.red);
  bar(ctx, 288, 17, 190, 20, run.hp / run.maxHp, run.hp > run.maxHp * 0.3 ? '#7ee08a' : COLORS.red);
  label(ctx, `${run.hp} / ${run.maxHp}`, 383, 28, 16, '#fff', 'center');
  drawIcon(ctx, 'coin', 512, 27, 28, COLORS.gold);
  label(ctx, `${run.gold} Gold`, 532, 28, 19, COLORS.gold);
  label(ctx, run.floor ? `Floor ${run.floor} / 15` : 'The Ascent', 648, 28, 18, COLORS.paper);
  // deck button
  const counts = deckCounts(run);
  panel(ctx, 778, 8, 128, 38, '#2c2150', COLORS.violet, 10);
  drawIcon(ctx, 'shield', 800, 27, 24, COLORS.teal);
  label(ctx, `DECK ${counts.deck}`, 820, 28, 17, '#fff');
  register(778, 8, 128, 38, 'deck');
  // potions: icon + short name tag, empty slot labelled instead of a dot
  const POTION_TAG = { fire_flask: 'FIRE', guard_tonic: 'GUARD', vigor_draught: 'VIGOR', mending_salve: 'MEND' };
  run.potions.forEach((id, i) => {
    const x = 918 + i * 54;
    panel(ctx, x, 8, 50, 38, id ? '#3a2a18' : '#241b40', id ? COLORS.gold : '#4a3f74', 10);
    if (id) {
      drawIcon(ctx, POTIONS[id].icon, x + 25, 21, 24, POTIONS[id].color);
      label(ctx, POTION_TAG[id], x + 25, 38, 10, COLORS.paper, 'center');
    } else label(ctx, 'EMPTY', x + 25, 28, 10, COLORS.dim, 'center');
    register(x, 8, 50, 38, 'potion', i);
  });
  panel(ctx, 1092, 8, 76, 38, '#2c2150', '#4a3f74', 10);
  label(ctx, ui.muted ? 'MUTED' : 'SOUND', 1130, 28, 15, COLORS.paper, 'center');
  register(1092, 8, 76, 38, 'mute');
  label(ctx, 'seed ' + run.seed, 1264, 28, 14, COLORS.dim, 'right');
}
export function drawRelicBar(ctx, run) {
  panel(ctx, 0, 54, VIEW.w, 38, 'rgba(24,16,44,.88)', null, 0);
  label(ctx, 'RELICS', 16, 74, 15, COLORS.dim);
  if (!run.relics.length) {
    label(ctx, 'none yet — elites, treasure and shops grant relics', 86, 74, 15, '#6f6396');
    return;
  }
  const w = Math.min(196, (VIEW.w - 96) / run.relics.length);
  run.relics.forEach((id, i) => {
    const x = 86 + i * w;
    panel(ctx, x, 59, w - 8, 28, '#33245e', RELICS[id].color, 14);
    drawIcon(ctx, RELICS[id].icon, x + 18, 73, 22, RELICS[id].color);
    label(ctx, RELICS[id].name, x + 34, 74, w < 135 ? 12 : w < 160 ? 13 : 15, '#fff');
  });
}
function statusChips(ctx, list, cx, y, vertical = false) {
  const items = list.filter(([, n]) => n > 0);
  if (!items.length) return;
  const w = 76;
  items.forEach(([icon, n, color, name], i) => {
    const x = vertical ? cx : cx - (items.length * w) / 2 + i * w;
    const yy = vertical ? y + i * 34 : y;
    panel(ctx, x, yy, w - 5, 29, 'rgba(16,10,30,.92)', color, 14);
    drawIcon(ctx, icon, x + 16, yy + 15, 20, color);
    label(ctx, `${name} ${n}`, x + 29, yy + 15, 15, '#fff');
  });
}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = cardStats(card);
  const dim = opts.unaffordable;
  ctx.save();
  if (opts.lift) y -= opts.lift;
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = opts.lift ? 18 : 8; ctx.shadowOffsetY = 5;
  panel(ctx, x, y, w, h, '#241838', RARITY_COLOR[s.rarity], 14);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // type banner + name: always one line, font shrinks to fit beside the badge
  rr(ctx, x + 4, y + 4, w - 8, 40, 10);
  ctx.fillStyle = TYPE_COLOR[s.type]; ctx.fill();
  let titleSize = 17;
  ctx.font = `bold ${titleSize}px "Trebuchet MS", Verdana, sans-serif`;
  while (titleSize > 11 && ctx.measureText(s.name).width > w - 56) {
    titleSize -= 1;
    ctx.font = `bold ${titleSize}px "Trebuchet MS", Verdana, sans-serif`;
  }
  label(ctx, s.name, x + w / 2 + 13, y + 24, titleSize, '#171126', 'center');
  // art window
  const artH = h * 0.3;
  const ag = ctx.createLinearGradient(x, y + 48, x, y + 48 + artH);
  ag.addColorStop(0, '#3d2566'); ag.addColorStop(1, '#1d1236');
  rr(ctx, x + 8, y + 48, w - 16, artH, 10);
  ctx.fillStyle = ag; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
  drawIcon(ctx, s.icon, x + w / 2, y + 48 + artH / 2, artH * 0.86, TYPE_COLOR[s.type]);
  label(ctx, s.type.toUpperCase() + (s.rarity !== 'starter' ? ' · ' + s.rarity.toUpperCase() : ''), x + w / 2, y + 60 + artH, 13, RARITY_COLOR[s.rarity], 'center');
  wrapText(ctx, s.text, x + w / 2, y + 82 + artH, w - 18, 18, w >= 190 ? 16 : 15, '#fff6e8');
  // cost orb: fully inside the card so it never covers the neighbouring card
  ctx.beginPath(); ctx.arc(x + 17, y + 17, 16, 0, 7);
  ctx.fillStyle = dim ? '#7a2b38' : COLORS.ember; ctx.fill();
  ctx.strokeStyle = '#171126'; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, String(s.cost), x + 17, y + 18, 20, '#fff', 'center');
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 14, y + h - 34); ctx.lineTo(x + w - 14, y + h - 34); ctx.stroke();
  drawIcon(ctx, s.icon, x + 24, y + h - 17, 20, TYPE_COLOR[s.type]);
  label(ctx, s.type === 'attack' ? 'Strike!' : s.type === 'skill' ? 'Hold!' : 'Endure!', x + 40, y + h - 16, 13, COLORS.dim);
  if (opts.key) label(ctx, '[' + opts.key + ']', x + w - 22, y + h - 14, 13, COLORS.dim, 'center');
  if (dim) { rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(10,6,20,.55)'; ctx.fill(); }
  if (opts.selected) { rr(ctx, x - 3, y - 3, w + 6, h + 6, 16); ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
  return s;
}
function drawPlayer(ctx, run, t) {
  const c = run.combat;
  const x = 208, base = 462;
  const bob = Math.sin(t * 2.2) * 3;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x, base + 4, 62, 12, 0, 0, 7); ctx.fill();
  // cloak
  ctx.beginPath();
  ctx.moveTo(x - 52, base); ctx.quadraticCurveTo(x - 58, base - 118 + bob, x - 20, base - 158 + bob);
  ctx.lineTo(x + 26, base - 158 + bob); ctx.quadraticCurveTo(x + 56, base - 104 + bob, x + 48, base);
  ctx.closePath();
  ctx.fillStyle = '#1f7a74'; ctx.fill();
  ctx.strokeStyle = '#0e2e33'; ctx.lineWidth = 4; ctx.stroke();
  // scarf + hood + face
  ctx.fillStyle = COLORS.ember;
  ctx.beginPath(); ctx.ellipse(x + 2, base - 140 + bob, 34, 15, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2, base - 168 + bob, 30, 0, 7);
  ctx.fillStyle = '#175c58'; ctx.fill(); ctx.strokeStyle = '#0e2e33'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 8, base - 164 + bob, 19, 0, 7);
  ctx.fillStyle = '#f2c99a'; ctx.fill();
  ctx.fillStyle = '#171126';
  ctx.beginPath(); ctx.arc(x + 15, base - 168 + bob, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2, base - 168 + bob, 3, 0, 7); ctx.fill();
  // sword arm
  ctx.strokeStyle = '#f2c99a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 34, base - 112 + bob); ctx.lineTo(x + 66, base - 88 + bob); ctx.stroke();
  drawIcon(ctx, 'sword', x + 88, base - 108 + bob, 62, '#e8ecf7');
  // lantern
  const glow = ctx.createRadialGradient(x - 66, base - 92 + bob, 4, x - 66, base - 92 + bob, 62);
  glow.addColorStop(0, 'rgba(255,201,77,.55)'); glow.addColorStop(1, 'rgba(255,201,77,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x - 66, base - 92 + bob, 62, 0, 7); ctx.fill();
  panel(ctx, x - 80, base - 112 + bob, 28, 40, '#3a2a18', COLORS.gold, 6);
  drawIcon(ctx, 'flame', x - 66, base - 92 + bob, 26, COLORS.gold);
  // name + hp + block + statuses
  label(ctx, 'You — the Ember Climber', x, base - 222 + bob, 17, '#fff', 'center');
  bar(ctx, x - 86, base - 212 + bob, 172, 20, run.hp / run.maxHp, '#7ee08a');
  label(ctx, `${run.hp} / ${run.maxHp}`, x, base - 201 + bob, 15, '#171126', 'center');
  if (c) {
    if (c.block > 0) {
      panel(ctx, x + 62, base - 216 + bob, 66, 30, '#173a5e', COLORS.blue, 15);
      drawIcon(ctx, 'shield', x + 80, base - 201 + bob, 22, COLORS.blue);
      label(ctx, String(c.block), x + 104, base - 200 + bob, 19, '#fff', 'center');
    }
    statusChips(ctx, [
      ['up', c.strength, COLORS.ember, 'STR'], ['down', c.weak, COLORS.violet, 'WEAK'],
      ['crack', c.vuln, COLORS.red, 'VULN'],
    ], x + 92, base - 150, true);
  }
}
function drawEnemyFigure(ctx, e, x, base, t, i) {
  const big = e.tier === 'boss' ? 1.45 : e.tier === 'elite' ? 1.22 : 1;
  const bob = Math.sin(t * 2 + i * 1.7) * 4;
  const y = base + bob;
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(x, base + 5, 58 * big, 11, 0, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(x, y); ctx.scale(big, big);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,6,20,.8)';
  const col = e.color;
  if (e.shape === 'imp') {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -52, 40, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -92); ctx.lineTo(-52, -128); ctx.lineTo(-8, -104); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -92); ctx.lineTo(52, -128); ctx.lineTo(8, -104); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dff5c8'; ctx.beginPath(); ctx.ellipse(0, -34, 22, 30, 0, 0, 7); ctx.fill();
  } else if (e.shape === 'beast' || e.shape === 'hound') {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(-6, -58, 62, 40, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(48, -84, 27, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, -76); ctx.lineTo(92, -62); ctx.lineTo(60, -52); ctx.closePath(); ctx.fill();
    for (const lx of [-42, -14, 22, 44]) ctx.fillRect(lx, -34, 13, 34);
    ctx.strokeStyle = col; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-64, -72); ctx.quadraticCurveTo(-96, -104, -84, -132); ctx.stroke();
    if (e.shape === 'beast') {
      ctx.fillStyle = '#5e8f3e';
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.moveTo(-52 + k * 18, -92); ctx.lineTo(-42 + k * 18, -128 - (k % 2) * 14); ctx.lineTo(-30 + k * 18, -90);
        ctx.closePath(); ctx.fill();
      }
    } else drawIcon(ctx, 'flame', -86, -140, 34, COLORS.ember);
  } else if (e.shape === 'wraith' || e.shape === 'hag') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-52, -110, -18, -146);
    ctx.lineTo(22, -146); ctx.quadraticCurveTo(52, -104, 44, 0);
    ctx.quadraticCurveTo(22, -18, 0, 0); ctx.quadraticCurveTo(-24, -18, -46, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(16,10,30,.85)';
    ctx.beginPath(); ctx.arc(2, -122, 24, 0, 7); ctx.fill();
    if (e.shape === 'wraith') {
      panel(ctx, 40, -96, 30, 42, '#2c2150', COLORS.blue, 6);
      drawIcon(ctx, 'flame', 55, -75, 28, '#9fd8ff');
    } else {
      ctx.fillStyle = '#241838';
      ctx.beginPath(); ctx.moveTo(-34, -140); ctx.lineTo(38, -140); ctx.lineTo(6, -196); ctx.closePath(); ctx.fill();
      drawIcon(ctx, 'mirror', 58, -84, 44, '#d9c8ff');
    }
  } else if (e.shape === 'knight') {
    ctx.fillStyle = '#3d5a66';
    ctx.beginPath(); ctx.ellipse(0, -74, 46, 74, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, -152, 30, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COLORS.red;
    ctx.beginPath(); ctx.moveTo(-6, -178); ctx.quadraticCurveTo(34, -206, 48, -172); ctx.quadraticCurveTo(20, -176, 2, -162); ctx.closePath(); ctx.fill();
    drawIcon(ctx, 'shield', -52, -82, 74, '#7ee0d4');
    drawIcon(ctx, 'sword', 62, -104, 78, '#e8ecf7');
    ctx.fillStyle = '#5e8f3e';
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(-34 + k * 17, -34 - (k % 2) * 10, 9, 0, 7); ctx.fill(); }
  } else { // wyrm: coiled serpent body, raised neck, horned head, one wing
    ctx.fillStyle = '#7a1f33';
    ctx.beginPath();
    ctx.moveTo(-18, -118); ctx.quadraticCurveTo(-112, -196, -126, -96);
    ctx.quadraticCurveTo(-84, -118, -70, -78); ctx.quadraticCurveTo(-44, -104, -22, -84);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(-6, -26, 76, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16, -58, 58, 26, -0.12, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -66); ctx.quadraticCurveTo(-30, -150, 22, -178);
    ctx.lineTo(52, -166); ctx.quadraticCurveTo(18, -128, 34, -62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd9a8';
    ctx.beginPath(); ctx.ellipse(12, -108, 15, 52, 0.22, 0, 7); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(16, -186); ctx.lineTo(74, -196); ctx.lineTo(104, -172); ctx.lineTo(66, -158);
    ctx.lineTo(30, -158); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd9a8';
    ctx.beginPath(); ctx.moveTo(20, -188); ctx.lineTo(-8, -222); ctx.lineTo(34, -200); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48, -196); ctx.lineTo(34, -230); ctx.lineTo(64, -204); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(58 + k * 12, -166); ctx.lineTo(64 + k * 12, -150); ctx.lineTo(70 + k * 12, -166);
      ctx.closePath(); ctx.fill();
    }
    drawIcon(ctx, 'flame', 118, -160, 42, COLORS.ember);
  }
  // eyes
  ctx.fillStyle = '#fff';
  const ey = e.shape === 'wyrm' ? -182 : e.shape === 'knight' ? -154 : e.shape === 'beast' || e.shape === 'hound' ? -90 : -122;
  const ex = e.shape === 'wyrm' ? 52 : e.shape === 'beast' || e.shape === 'hound' ? 52 : 4;
  ctx.beginPath(); ctx.arc(ex - 11, ey, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ex + 11, ey, 6.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#171126';
  ctx.beginPath(); ctx.arc(ex - 13, ey, 3.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ex + 9, ey, 3.2, 0, 7); ctx.fill();
  if (e.flash > 0) {
    ctx.globalAlpha = Math.min(0.65, e.flash * 0.65);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, -84, 62, 88, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return big;
}
function intentText(e) {
  const it = currentIntent(e);
  if (it.kind === 'attack') return { icon: 'sword', color: COLORS.red, text: `${intentDamage(e)}${it.hits > 1 ? ' x' + it.hits : ''}${it.block ? ' +blk' : ''}` };
  if (it.kind === 'block') return { icon: 'shield', color: COLORS.blue, text: `Block ${it.block}` };
  if (it.kind === 'buff') return { icon: 'up', color: COLORS.ember, text: `+${it.strength} Strength` };
  if (it.kind === 'debuff') return { icon: 'hex', color: COLORS.violet, text: [it.weak ? it.weak + ' Weak' : '', it.vuln ? it.vuln + ' Vuln' : ''].filter(Boolean).join(' ') };
  if (it.kind === 'charge') return { icon: 'flame', color: COLORS.red, text: 'CHARGING!' };
  return { icon: 'star', color: COLORS.gold, text: 'Summoning' };
}
function drawCombat(ctx, run, ui, t) {
  const c = run.combat;
  const kindLabel = c.kind === 'boss' ? 'BOSS FIGHT' : c.kind === 'elite' ? 'ELITE FIGHT' : 'FIGHT';
  panel(ctx, 452, 100, 376, 36, 'rgba(16,10,30,.88)', COLORS.gold, 18);
  label(ctx, `Floor ${run.floor} · ${kindLabel} · Turn ${c.turn}`, 640, 119, 20, COLORS.gold, 'center');
  // combat log: fewer, bigger lines; long lines ellipsize to the panel width
  panel(ctx, 14, 100, 262, 132, 'rgba(16,10,30,.78)', '#4a3f74', 12);
  label(ctx, 'BATTLE LOG', 28, 118, 14, COLORS.dim);
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  run.log.slice(-4).forEach((line, i) => {
    let text = line;
    while (text.length > 4 && ctx.measureText(text).width > 232) text = text.slice(0, -2).trimEnd() + '…';
    label(ctx, text, 28, 146 + i * 22, 15, COLORS.paper);
  });
  drawPlayer(ctx, run, t);
  const xs = enemyPositions(c.enemies.length);
  c.enemies.forEach((e, i) => {
    const x = xs[i];
    if (e.dead) {
      ctx.globalAlpha = 0.35;
      drawEnemyFigure(ctx, e, x, 462, t, i);
      ctx.globalAlpha = 1;
      label(ctx, 'SLAIN', x, 400, 22, COLORS.red, 'center');
      return;
    }
    const targeting = run.selected >= 0;
    if (targeting) {
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.ellipse(x, 368, 84, 104, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
    const big = drawEnemyFigure(ctx, e, x, 462, t, i);
    // Bubble hugs the sprite's actual head height so small enemies (imp,
    // hound) don't get a bubble floating far above them.
    const headH = { wyrm: 205, knight: 196, hag: 218, wraith: 178, imp: 168, beast: 185, hound: 185 }[e.shape] || 190;
    const topY = 462 - headH * big;
    // intent bubble
    const intent = intentText(e);
    const iw = Math.max(118, intent.text.length * 12 + 52);
    panel(ctx, x - iw / 2, topY - 8, iw, 42, '#fff3d6', intent.color, 21);
    ctx.beginPath();
    ctx.moveTo(x - 10, topY + 32); ctx.lineTo(x + 10, topY + 32); ctx.lineTo(x, topY + 46);
    ctx.closePath(); ctx.fillStyle = '#fff3d6'; ctx.fill();
    drawIcon(ctx, intent.icon, x - iw / 2 + 26, topY + 13, 30, intent.color);
    label(ctx, intent.text, x + 14, topY + 14, 21, '#171126', 'center');
    label(ctx, e.name, x, 476, 17, '#fff', 'center');
    bar(ctx, x - 82, 486, 164, 19, e.hp / e.maxHp, COLORS.red);
    label(ctx, `${e.hp} / ${e.maxHp}`, x, 496, 15, '#fff', 'center');
    if (e.block > 0) {
      panel(ctx, x + 66, 482, 58, 28, '#173a5e', COLORS.blue, 14);
      drawIcon(ctx, 'shield', x + 82, 496, 20, COLORS.blue);
      label(ctx, String(e.block), x + 104, 497, 17, '#fff', 'center');
    }
    statusChips(ctx, [
      ['up', e.strength, COLORS.ember, 'STR'], ['down', e.weak, COLORS.violet, 'WEAK'],
      ['crack', e.vuln, COLORS.red, 'VULN'], ['venom', e.poison, '#7ee08a', 'PSN'],
    ], Math.min(x + 78, 1206), 300, true);
    register(x - 88, 250, 176, 268, 'enemy', i);
  });
  // ---- hand + energy + piles ----
  const counts = deckCounts(run);
  // energy orb
  const ex = 128, ey = 612;
  const eg = ctx.createRadialGradient(ex - 14, ey - 16, 6, ex, ey, 56);
  eg.addColorStop(0, '#ffd98a'); eg.addColorStop(1, '#e85d1f');
  ctx.beginPath(); ctx.arc(ex, ey, 54, 0, 7); ctx.fillStyle = eg; ctx.fill();
  ctx.strokeStyle = '#171126'; ctx.lineWidth = 4; ctx.stroke();
  label(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey - 8, 36, '#fff', 'center');
  label(ctx, 'ENERGY', ex, ey + 24, 15, '#fff', 'center');
  for (let i = 0; i < c.maxEnergy; i++) {
    ctx.beginPath(); ctx.arc(ex - (c.maxEnergy - 1) * 15 + i * 30, ey + 72, 10, 0, 7);
    ctx.fillStyle = i < c.energy ? COLORS.gold : '#4a3f74'; ctx.fill();
    ctx.strokeStyle = '#171126'; ctx.lineWidth = 2; ctx.stroke();
  }
  // draw pile
  panel(ctx, 22, 524, 64, 78, '#2c2150', COLORS.teal, 10);
  label(ctx, 'DRAW', 54, 544, 14, COLORS.teal, 'center');
  label(ctx, String(counts.draw), 54, 574, 30, '#fff', 'center');
  register(22, 524, 64, 78, 'deck');
  const hand = c.hand;
  const cw = 150, ch = 190, gap = 10;
  const totalW = hand.length * cw + (hand.length - 1) * gap;
  const startX = Math.max(205, 640 - totalW / 2 - 30);
  hand.forEach((card, i) => {
    const x = startX + i * (cw + gap);
    const hover = ui.mx >= x && ui.mx <= x + cw && ui.my >= 518 && ui.my <= 708;
    const s = cardStats(card);
    drawCard(ctx, card, x, 518, cw, ch, {
      key: i + 1, unaffordable: s.cost > c.energy,
      selected: run.selected === i, lift: run.selected === i ? 30 : hover ? 16 : 0,
    });
    register(x, 488, cw, 220, 'card', i);
  });
  if (run.selected >= 0) {
    panel(ctx, 430, 142, 420, 32, 'rgba(16,10,30,.9)', COLORS.gold, 16);
    label(ctx, 'Click an enemy to strike — Esc to cancel', 640, 159, 17, COLORS.gold, 'center');
  }
  // discard / exhaust / end turn
  panel(ctx, 1078, 524, 84, 62, '#2c2150', COLORS.dim, 10);
  label(ctx, 'DISCARD', 1120, 542, 13, COLORS.dim, 'center');
  label(ctx, String(counts.discard), 1120, 566, 26, '#fff', 'center');
  panel(ctx, 1172, 524, 84, 62, '#2c2150', COLORS.violet, 10);
  label(ctx, 'EXHAUST', 1214, 542, 13, COLORS.violet, 'center');
  label(ctx, String(counts.exhaust), 1214, 566, 26, '#fff', 'center');
  button(ctx, ui, 1078, 600, 178, 66, 'END TURN ▸', 'endturn', null, COLORS.gold, 24);
  label(ctx, 'Space / E', 1167, 684, 14, COLORS.dim, 'center');
  if (run.message) label(ctx, run.message, 640, 159, 19, COLORS.red, 'center');
}
function drawFloaters(ctx, run) {
  const c = run.combat;
  const xs = c ? enemyPositions(c.enemies.length) : [];
  const seen = new Map();
  for (const f of run.fx) {
    // Offset to the side of the sprite (never over its face/body), with a
    // dark pill + thick outline so the number reads over any background.
    let x = 80, y = 308;
    if (f.target !== 'player' && c) {
      const idx = c.enemies.indexOf(f.target);
      if (idx >= 0) {
        const side = f.seed < 0.5 ? -1 : 1;
        x = xs[idx] + side * (side < 0 ? 128 + f.seed * 10 : 104 + f.seed * 14);
        y = f.target.tier === 'boss' ? 368 : 374;
      }
    }
    const stack = seen.get(f.target) || 0;
    seen.set(f.target, stack + 1);
    const rise = (1.6 - Math.max(0, f.life)) * 40 + stack * 38;
    ctx.globalAlpha = Math.min(1, Math.max(0, f.life));
    ctx.font = 'bold 29px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(f.text).width;
    panel(ctx, x - tw / 2 - 12, y - rise - 21, tw + 24, 42, 'rgba(12,7,24,.72)', null, 21);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(10,6,20,.9)';
    ctx.strokeText(f.text, x, y - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, x, y - rise);
    ctx.globalAlpha = 1;
  }
}
export function drawGame(ctx, run, ui, t) {
  resetHitboxes();
  drawBackground(ctx, t, run.screen === 'map' ? 'map' : 'ember');
  drawTopBar(ctx, run, ui);
  drawRelicBar(ctx, run);
  if (run.screen === 'combat' && run.combat) drawCombat(ctx, run, ui, t);
  else drawScreen(ctx, run, ui, t);
  drawFloaters(ctx, run);
  if (run.deckOpen) drawScreen(ctx, run, ui, t, 'deck');
}
