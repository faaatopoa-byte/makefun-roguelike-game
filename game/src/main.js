// Boot: canvas scaling, mouse/keyboard wiring and the render loop.
import { VIEW } from './config.js';
import { seedFromQuery } from './random.js';
import { createRun } from './run.js';
import { drawGame } from './render.js';
import { hitAt } from './draw.js';
import { handleAction, handleKey } from './input.js';
import { audioState } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const params = new URLSearchParams(location.search);
let run = createRun(seedFromQuery(location.search));
if (params.get('shot')) applyShot(run, params.get('shot'));
const ui = { mx: -99, my: -99, muted: false };

function restart() {
  run = createRun(Math.floor(Math.random() * 1e9));
}
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}
canvas.addEventListener('mousemove', (event) => {
  const p = toGameCoords(event);
  ui.mx = p.x; ui.my = p.y;
});
canvas.addEventListener('click', (event) => {
  const p = toGameCoords(event);
  handleAction(run, hitAt(p.x, p.y), restart);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(run, event.key, restart);
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const f of run.fx) f.life -= dt;
  run.fx = run.fx.filter((f) => f.life > 0);
  if (run.combat) for (const e of run.combat.enemies) e.flash = Math.max(0, e.flash - dt * 2.4);
  ui.muted = audioState.muted;
  drawGame(ctx, run, ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
