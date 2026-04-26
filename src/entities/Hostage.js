/**
 * Prisioneiro resgatavel da fase.
 * Visual provisório focado em legibilidade de gameplay.
 */

export function drawHostage(ctx, x, y, wave = 0) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(2, 15, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const armSwing = Math.sin(wave) * 0.5;

  ctx.strokeStyle = '#7a644b';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, 14);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(-9, 8);
  ctx.moveTo(0, 1);
  ctx.lineTo(8, -4 - armSwing * 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(-6, 25);
  ctx.moveTo(0, 14);
  ctx.lineTo(6, 25);
  ctx.stroke();

  ctx.fillStyle = '#d8c7aa';
  ctx.beginPath();
  ctx.arc(0, -9, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.arc(0, -11, 7.5, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e7dfd2';
  ctx.beginPath();
  ctx.roundRect(-7, -3, 14, 16, 3);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 210, 80, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 5, 19 + Math.sin(wave * 1.5) * 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}
