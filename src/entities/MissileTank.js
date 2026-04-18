export function drawMissileTank(ctx, x, y, angle, blink, hasMissile = false) {
  if (blink) return;

  ctx.save();
  ctx.translate(x, y);
  const sideView = 0.28;
  const trackWidth = 11 - sideView * 4.2;
  const bodyWidth = 31 - sideView * 2;
  const bodyHeight = 52 + sideView * 4;

  drawShadow(ctx, sideView);
  drawTrack(ctx, -22, trackWidth, sideView);
  drawTrack(ctx, 22, trackWidth, sideView);
  drawHull(ctx, bodyWidth, bodyHeight);
  drawTopDetails(ctx, sideView);

  ctx.translate(0, -8);
  ctx.rotate(angle);
  ctx.fillStyle = '#655841';
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  drawLauncherTurret(ctx, hasMissile, sideView);
  ctx.restore();
}

function drawShadow(ctx, sideView) {
  ctx.save();
  ctx.translate(7, 12);
  ctx.scale(1, 0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 32 - sideView * 3, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();
  ctx.restore();
}

function drawTrack(ctx, offsetX, width, sideView) {
  const height = 78 - sideView * 6;

  ctx.fillStyle = '#242424';
  ctx.beginPath();
  ctx.roundRect(offsetX - width / 2, -height / 2, width, height, 3);
  ctx.fill();

  ctx.fillStyle = '#5f5f5f';
  ctx.fillRect(offsetX - width / 2 + 1, -height / 2 + 2, width - 2, 5);

  ctx.fillStyle = '#3a3a3a';
  for (let i = -28; i <= 28; i += 8) {
    ctx.beginPath();
    ctx.arc(offsetX, i, 3.6 - sideView * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#727272';
  ctx.beginPath();
  ctx.arc(offsetX, -31, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(offsetX, 31, 4.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawHull(ctx, bodyWidth, bodyHeight) {
  const halfW = bodyWidth / 2;
  const halfH = bodyHeight / 2;

  ctx.fillStyle = '#4e4430';
  ctx.beginPath();
  ctx.moveTo(-halfW - 1, -halfH + 11);
  ctx.lineTo(halfW + 1, -halfH + 11);
  ctx.lineTo(halfW - 4, halfH + 6);
  ctx.lineTo(-halfW + 4, halfH + 6);
  ctx.closePath();
  ctx.fill();

  const hullGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
  hullGrad.addColorStop(0, '#c4b27f');
  hullGrad.addColorStop(0.45, '#7a8f4c');
  hullGrad.addColorStop(1, '#4f6a33');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW + 5, -halfH + 2);
  ctx.lineTo(halfW - 5, -halfH + 2);
  ctx.lineTo(halfW + 1, -halfH + 13);
  ctx.lineTo(halfW - 5, halfH - 9);
  ctx.lineTo(-halfW + 5, halfH - 9);
  ctx.lineTo(-halfW - 1, -halfH + 13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#6a7b40';
  ctx.beginPath();
  ctx.roundRect(-10, -halfH + 6, 20, bodyHeight - 20, 2);
  ctx.fill();

  ctx.fillStyle = '#d7c18e';
  ctx.beginPath();
  ctx.roundRect(-11, -halfH + 5, 7, 14, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(4, -halfH + 5, 7, 14, 2);
  ctx.fill();

  ctx.fillStyle = '#35552c';
  ctx.beginPath();
  ctx.roundRect(-halfW - 8, -halfH + 10, 8, bodyHeight - 18, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(halfW, -halfH + 10, 8, bodyHeight - 18, 2);
  ctx.fill();

  ctx.fillStyle = '#cab37d';
  ctx.beginPath();
  ctx.roundRect(-10, halfH - 16, 20, 8, 2);
  ctx.fill();

  ctx.strokeStyle = '#4a402c';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawLauncherTurret(ctx, hasMissile, sideView) {
  const turretGrad = ctx.createLinearGradient(-12, -14, 12, 10);
  turretGrad.addColorStop(0, '#466f38');
  turretGrad.addColorStop(0.55, '#6d8c45');
  turretGrad.addColorStop(1, '#2e4f2a');
  ctx.fillStyle = turretGrad;
  ctx.beginPath();
  ctx.roundRect(-10, -8, 20, 16, 4);
  ctx.fill();

  ctx.fillStyle = '#d9c796';
  ctx.beginPath();
  ctx.roundRect(-7, -6.5, 14, 3.5, 1.4);
  ctx.fill();

  ctx.fillStyle = '#304326';
  ctx.beginPath();
  ctx.roundRect(-4.5, -1, 9, 6, 1.8);
  ctx.fill();

  drawMissileRack(ctx, hasMissile, sideView);
}

function drawMissileRack(ctx, hasMissile, sideView) {
  ctx.save();
  ctx.translate(0, -5);

  ctx.fillStyle = '#493a2b';
  ctx.beginPath();
  ctx.roundRect(-8, -12, 16, 5.5, 1.8);
  ctx.fill();

  ctx.fillStyle = '#2c241d';
  ctx.fillRect(-6, -11, 12, 1.8);

  if (hasMissile) {
    ctx.fillStyle = '#d9dde0';
    ctx.beginPath();
    ctx.roundRect(-2.2, -24, 4.4, 11 - sideView, 1.6);
    ctx.fill();

    ctx.fillStyle = '#d24c48';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(3.2, -23);
    ctx.lineTo(-3.2, -23);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#838c95';
    ctx.fillRect(-3.5, -9.5, 7, 1.8);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-2, -18, 4, 6);
  }

  ctx.restore();
}

function drawTopDetails(ctx, sideView) {
  ctx.fillStyle = '#35312a';
  ctx.fillRect(-9, 18, 6, 4);
  ctx.fillRect(3, 18, 6, 4);

  ctx.fillStyle = 'rgba(255,245,210,0.12)';
  ctx.fillRect(-6, -13, 12, 1.6);

  if (sideView > 0.3) {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.ellipse(-12, 2, 3.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
