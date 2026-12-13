// Canvas helpers + the click-target registry every screen draws into.
export const hitboxes = [];
export function resetHitboxes() { hitboxes.length = 0; }
export function register(x, y, w, h, action, data = null) {
  hitboxes.push({ x, y, w, h, action, data });
}
export function hitAt(mx, my) {
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const b = hitboxes[i];
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
  }
  return null;
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill, stroke, r = 14) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
export function label(ctx, text, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
export function wrapText(ctx, text, x, y, maxW, lineH, size, color, align = 'center') {
  ctx.font = `bold ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const trial = line ? line + ' ' + w : w;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = w; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => label(ctx, l, x, y + i * lineH, size, color, align));
  return lines.length;
}
export function bar(ctx, x, y, w, h, frac, fill, back = '#2a2144') {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back; ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) { rr(ctx, x, y, fw, h, h / 2); ctx.fillStyle = fill; ctx.fill(); }
  rr(ctx, x, y, w, h, h / 2);
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
}
export function button(ctx, ui, x, y, w, h, text, action, data, fill = '#ff7a3c', size = 20) {
  const hover = ui.mx >= x && ui.mx <= x + w && ui.my >= y && ui.my <= y + h;
  panel(ctx, x, y + (hover ? -2 : 0), w, h, hover ? '#ffa25e' : fill, '#171126', 12);
  label(ctx, text, x + w / 2, y + h / 2 + (hover ? -2 : 0), size, '#171126', 'center');
  register(x, y, w, h, action, data);
}
