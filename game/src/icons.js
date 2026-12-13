// All icon art is drawn with canvas paths — no images, no emoji fonts.
export function drawIcon(ctx, name, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.11); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const u = s / 2;
  switch (name) {
    case 'flame': case 'kindle': case 'flare':
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.bezierCurveTo(u * 0.8, -u * 0.2, u * 0.7, u * 0.5, 0, u);
      ctx.bezierCurveTo(-u * 0.7, u * 0.5, -u * 0.8, -u * 0.2, 0, -u);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.ellipse(0, u * 0.35, u * 0.28, u * 0.42, 0, 0, 7); ctx.fill();
      break;
    case 'shield': case 'mirror':
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.lineTo(u * 0.8, -u * 0.55); ctx.lineTo(u * 0.8, u * 0.25);
      ctx.quadraticCurveTo(u * 0.8, u * 0.85, 0, u);
      ctx.quadraticCurveTo(-u * 0.8, u * 0.85, -u * 0.8, u * 0.25);
      ctx.lineTo(-u * 0.8, -u * 0.55); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.moveTo(0, -u * 0.6); ctx.lineTo(0, u * 0.6); ctx.stroke();
      break;
    case 'bolt':
      ctx.beginPath();
      ctx.moveTo(u * 0.25, -u); ctx.lineTo(-u * 0.55, u * 0.15); ctx.lineTo(-u * 0.02, u * 0.15);
      ctx.lineTo(-u * 0.25, u); ctx.lineTo(u * 0.55, -u * 0.15); ctx.lineTo(u * 0.02, -u * 0.15);
      ctx.closePath(); ctx.fill();
      break;
    case 'sword': case 'axe':
      ctx.beginPath();
      ctx.moveTo(u * 0.75, -u); ctx.lineTo(u * 0.95, -u * 0.55); ctx.lineTo(-u * 0.25, u * 0.65);
      ctx.lineTo(-u * 0.55, u * 0.35); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-u * 0.75, u * 0.15); ctx.lineTo(-u * 0.15, u * 0.75); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * 0.45, u * 0.45); ctx.lineTo(-u * 0.85, u * 0.9); ctx.stroke();
      break;
    case 'coin':
      ctx.beginPath(); ctx.arc(0, 0, u * 0.85, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(23,17,38,.65)';
      ctx.beginPath(); ctx.arc(0, 0, u * 0.55, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(23,17,38,.8)';
      ctx.font = `bold ${s * 0.62}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, 1);
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, u * 0.85);
      ctx.bezierCurveTo(-u * 1.1, u * 0.1, -u * 0.7, -u * 0.95, 0, -u * 0.35);
      ctx.bezierCurveTo(u * 0.7, -u * 0.95, u * 1.1, u * 0.1, 0, u * 0.85);
      ctx.fill();
      break;
    case 'venom': case 'drop':
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.bezierCurveTo(u * 0.75, u * 0.1, u * 0.65, u * 0.9, 0, u);
      ctx.bezierCurveTo(-u * 0.65, u * 0.9, -u * 0.75, u * 0.1, 0, -u);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.arc(-u * 0.22, u * 0.35, u * 0.16, 0, 7); ctx.fill();
      break;
    case 'skull':
      ctx.beginPath(); ctx.arc(0, -u * 0.15, u * 0.8, 0, 7); ctx.fill();
      ctx.fillRect(-u * 0.45, u * 0.35, u * 0.9, u * 0.5);
      ctx.fillStyle = '#171126';
      ctx.beginPath(); ctx.arc(-u * 0.32, -u * 0.15, u * 0.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(u * 0.32, -u * 0.15, u * 0.2, 0, 7); ctx.fill();
      ctx.fillRect(-u * 0.08, u * 0.15, u * 0.16, u * 0.3);
      break;
    case 'question':
      ctx.font = `bold ${s * 1.05}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      break;
    case 'chest':
      ctx.fillRect(-u * 0.9, -u * 0.15, u * 1.8, u * 0.95);
      ctx.beginPath(); ctx.arc(0, -u * 0.15, u * 0.9, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#171126'; ctx.fillRect(-u * 0.14, -u * 0.35, u * 0.28, u * 0.55);
      break;
    case 'wind': case 'arc':
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-u, -u * 0.5 + i * u * 0.5);
        ctx.quadraticCurveTo(u * 0.3, -u * 0.9 + i * u * 0.5, u * 0.85, -u * 0.45 + i * u * 0.5);
        ctx.stroke();
      }
      break;
    case 'fang': case 'thorn':
      for (const dx of [-0.45, 0.45]) {
        ctx.beginPath();
        ctx.moveTo(dx * u - u * 0.28, -u * 0.7); ctx.lineTo(dx * u + u * 0.28, -u * 0.7);
        ctx.lineTo(dx * u, u * 0.9); ctx.closePath(); ctx.fill();
      }
      break;
    case 'wall':
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
        ctx.fillRect(-u + c * u * 0.7 + (r % 2) * u * 0.2, -u * 0.75 + r * u * 0.55, u * 0.6, u * 0.45);
      break;
    case 'maul': case 'drum':
      ctx.fillRect(-u * 0.75, -u * 0.95, u * 1.5, u * 0.85);
      ctx.fillRect(-u * 0.12, -u * 0.1, u * 0.24, u * 1.05);
      break;
    case 'hex': case 'lens':
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * u * 0.9, py = Math.sin(a) * u * 0.9;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, u * 0.3, 0, 7); ctx.fill();
      break;
    case 'hands': case 'bloom': case 'clover':
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        ctx.beginPath(); ctx.arc(Math.cos(a) * u * 0.5, Math.sin(a) * u * 0.5, u * 0.42, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(0, 0, u * 0.24, 0, 7); ctx.fill();
      break;
    case 'phoenix':
      ctx.beginPath();
      ctx.moveTo(0, u); ctx.quadraticCurveTo(-u, -u * 0.2, -u * 0.55, -u);
      ctx.quadraticCurveTo(-u * 0.1, -u * 0.35, 0, -u * 0.55);
      ctx.quadraticCurveTo(u * 0.1, -u * 0.35, u * 0.55, -u);
      ctx.quadraticCurveTo(u, -u * 0.2, 0, u);
      ctx.fill();
      break;
    case 'crack':
      ctx.beginPath();
      ctx.moveTo(u * 0.2, -u); ctx.lineTo(-u * 0.3, -u * 0.1); ctx.lineTo(u * 0.25, -u * 0.05);
      ctx.lineTo(-u * 0.2, u); ctx.stroke();
      break;
    case 'banner':
      ctx.fillRect(-u * 0.75, -u, u * 0.16, u * 2);
      ctx.beginPath();
      ctx.moveTo(-u * 0.6, -u); ctx.lineTo(u * 0.9, -u * 0.62); ctx.lineTo(-u * 0.6, -u * 0.2);
      ctx.closePath(); ctx.fill();
      break;
    case 'dice':
      ctx.strokeRect(-u * 0.8, -u * 0.8, u * 1.6, u * 1.6);
      for (const [dx, dy] of [[-0.4, -0.4], [0, 0], [0.4, 0.4]]) {
        ctx.beginPath(); ctx.arc(dx * u, dy * u, u * 0.16, 0, 7); ctx.fill();
      }
      break;
    case 'wyrm':
      ctx.beginPath();
      ctx.moveTo(-u, u * 0.7); ctx.quadraticCurveTo(-u * 0.2, -u * 0.9, u * 0.7, -u * 0.5);
      ctx.lineTo(u, -u * 0.95); ctx.lineTo(u * 0.95, -u * 0.1);
      ctx.quadraticCurveTo(u * 0.1, u * 0.35, -u * 0.35, u * 0.95); ctx.closePath(); ctx.fill();
      break;
    case 'star': case 'buff':
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 ? u * 0.45 : u * 0.95;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      break;
    case 'up':
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.lineTo(u * 0.75, u * 0.1); ctx.lineTo(u * 0.3, u * 0.1);
      ctx.lineTo(u * 0.3, u); ctx.lineTo(-u * 0.3, u); ctx.lineTo(-u * 0.3, u * 0.1);
      ctx.lineTo(-u * 0.75, u * 0.1); ctx.closePath(); ctx.fill();
      break;
    case 'down':
      ctx.beginPath();
      ctx.moveTo(0, u); ctx.lineTo(u * 0.75, -u * 0.1); ctx.lineTo(u * 0.3, -u * 0.1);
      ctx.lineTo(u * 0.3, -u); ctx.lineTo(-u * 0.3, -u); ctx.lineTo(-u * 0.3, -u * 0.1);
      ctx.lineTo(-u * 0.75, -u * 0.1); ctx.closePath(); ctx.fill();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, u * 0.8, 0, 7); ctx.fill();
  }
  ctx.restore();
}
