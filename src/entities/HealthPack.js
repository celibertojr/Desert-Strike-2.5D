/**
 * Pickup de vida destrutivel.
 * Caixa medica com cruz central; pode ser coletada pelo jogador ou destruida por tiros.
 */

/**
 * Desenha o pickup de HP.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} damageRatio - 0..1, quanto dano ja recebeu
 */
export function drawHealthPack(ctx, x, y, damageRatio = 0) {
  ctx.save();
  ctx.translate(x, y);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(3, 14, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Corpo
  const body = ctx.createLinearGradient(-16, -18, 16, 18);
  body.addColorStop(0, '#f5f2ea');
  body.addColorStop(1, '#d9d4ca');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-16, -18, 32, 32, 5);
  ctx.fill();

  ctx.strokeStyle = '#8f8a80';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tampa
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.roundRect(-13, -15, 26, 10, 3);
  ctx.fill();

  // Cruz vermelha
  ctx.fillStyle = '#d63c34';
  ctx.fillRect(-4, -10, 8, 18);
  ctx.fillRect(-10, -4, 20, 8);

  // Alca
  ctx.strokeStyle = '#78746c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -18, 6, Math.PI, 0);
  ctx.stroke();

  if (damageRatio > 0) {
    ctx.strokeStyle = `rgba(90,40,20,${0.35 + damageRatio * 0.4})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-2, 1);
    ctx.lineTo(5, -5);
    ctx.moveTo(2, 6);
    ctx.lineTo(8, 11);
    ctx.stroke();
  }

  ctx.restore();
}
