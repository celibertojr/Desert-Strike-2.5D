/**
 * Pickup de armamento.
 * Caixa do mesmo porte do medkit, mas com icone de bala no centro.
 */

export function drawArmamentPack(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(3, 14, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(-16, -18, 16, 18);
  body.addColorStop(0, '#ece8dc');
  body.addColorStop(1, '#cfc8b6');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-16, -18, 32, 32, 5);
  ctx.fill();

  ctx.strokeStyle = '#857f72';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.roundRect(-13, -15, 26, 10, 3);
  ctx.fill();

  // Bala estilizada
  ctx.save();
  ctx.rotate(0.26);
  ctx.fillStyle = '#c98a3e';
  ctx.beginPath();
  ctx.roundRect(-3.5, -7, 7, 14, 2);
  ctx.fill();

  ctx.fillStyle = '#e5d7c2';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(5, -5.5);
  ctx.lineTo(-5, -5.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7b3324';
  ctx.fillRect(-4.5, 5.5, 9, 2.8);
  ctx.restore();

  // Faixas laterais
  ctx.fillStyle = '#4b5b73';
  ctx.fillRect(-16, -6, 32, 3.5);
  ctx.fillRect(-16, 3, 32, 3.5);

  ctx.restore();
}
