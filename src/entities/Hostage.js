/**
 * Prisioneiro resgatavel da fase.
 */

const W_SPRITE = 64;
const H_SPRITE = 64;
const DISPLAY  = 42;

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} wave  - contador de animação
 * @param {HTMLImageElement|null} img - sprite PNG
 */
export function drawHostage(ctx, x, y, wave = 0, img = null) {
  ctx.save();
  ctx.translate(x, y);

  if (img && img.complete && img.naturalWidth) {
    // Balanceio suave
    const bob = Math.sin(wave * 1.1) * 2;
    ctx.translate(0, bob);
    ctx.drawImage(img, -DISPLAY / 2, -DISPLAY / 2, DISPLAY, DISPLAY);
  } else {
    // Fallback procedural enquanto o sprite carrega
    _drawFallback(ctx, wave);
  }

  // Anel de resgate pulsante
  const alpha  = 0.55 + Math.sin(wave * 1.5) * 0.35;
  const radius = 24 + Math.sin(wave * 1.5) * 2;
  ctx.strokeStyle = `rgba(255,210,60,${alpha})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -wave * 6;
  ctx.beginPath();
  ctx.arc(0, 2, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function _drawFallback(ctx, wave) {
  const armSwing = Math.sin(wave) * 0.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(2, 15, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a644b';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -2); ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 1);  ctx.lineTo(-9, 8);
  ctx.moveTo(0, 1);  ctx.lineTo(8, -4 - armSwing * 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 14); ctx.lineTo(-6, 25);
  ctx.moveTo(0, 14); ctx.lineTo(6, 25);
  ctx.stroke();
  ctx.fillStyle = '#d8c7aa';
  ctx.beginPath(); ctx.arc(0, -9, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath(); ctx.arc(0, -11, 7.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e7dfd2';
  ctx.beginPath(); ctx.roundRect(-7, -3, 14, 16, 3); ctx.fill();
}
