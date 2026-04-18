/**
 * Tanque inimigo com leitura 2.5D.
 * O casco e a torre têm topo e laterais aparentes para reforçar profundidade.
 */

function drawTankBase(ctx, x, y, blink, topDetails = 'default') {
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
  drawHull(ctx, bodyWidth, bodyHeight, sideView);
  drawTopDetails(ctx, sideView, topDetails);

  ctx.restore();

  return sideView;
}

/**
 * Desenha o tanque comum, com torre e canhao girando por cima do casco.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {boolean} blink
 */
export function drawDefaultTank(ctx, x, y, angle, blink) {
  const sideView = drawTankBase(ctx, x, y, blink, 'default');
  if (blink) return;

  ctx.save();
  ctx.translate(x, y);
  drawGunTurretAssembly(ctx, angle, sideView);
  ctx.restore();
}

/**
 * Desenha o tanque com missil, com plataforma de lancamento no topo.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {boolean} blinkrode
 * @param {boolean} hasMissile
 */
export function drawMissileTank(ctx, x, y, angle, blink, hasMissile = false) {
  const sideView = drawTankBase(ctx, x, y, blink, 'missile');
  if (blink) return;

  ctx.save();
  ctx.translate(x, y);
  drawMissileTurretAssembly(ctx, angle, sideView, hasMissile);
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

function drawHull(ctx, bodyWidth, bodyHeight, sideView) {
  const halfW = bodyWidth / 2;
  const halfH = bodyHeight / 2;

  // base lateral mais escura
  ctx.fillStyle = '#5a472f';
  ctx.beginPath();
  ctx.moveTo(-halfW - 1, -halfH + 11);
  ctx.lineTo(halfW + 1, -halfH + 11);
  ctx.lineTo(halfW - 4, halfH + 6);
  ctx.lineTo(-halfW + 4, halfH + 6);
  ctx.closePath();
  ctx.fill();

  // topo do casco em forma de cunha, mais proximo da referencia
  const hullGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
  hullGrad.addColorStop(0, '#d8c495');
  hullGrad.addColorStop(0.5, '#b89b67');
  hullGrad.addColorStop(1, '#6e8a46');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW + 6, -halfH + 1);
  ctx.lineTo(halfW - 6, -halfH + 1);
  ctx.lineTo(halfW + 1, -halfH + 14);
  ctx.lineTo(halfW - 6, halfH - 10);
  ctx.lineTo(-halfW + 6, halfH - 10);
  ctx.lineTo(-halfW - 1, -halfH + 14);
  ctx.closePath();
  ctx.fill();

  // placas frontais claras
  ctx.fillStyle = '#ead8ab';
  ctx.beginPath();
  ctx.moveTo(-halfW + 7, -halfH + 4);
  ctx.lineTo(-3, -halfH + 6);
  ctx.lineTo(-7, -halfH + 18);
  ctx.lineTo(-halfW + 1, -halfH + 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(halfW - 7, -halfH + 4);
  ctx.lineTo(3, -halfH + 6);
  ctx.lineTo(7, -halfH + 18);
  ctx.lineTo(halfW - 1, -halfH + 16);
  ctx.closePath();
  ctx.fill();

  // faixa verde central
  ctx.fillStyle = '#426d37';
  ctx.beginPath();
  ctx.roundRect(-7, -halfH + 6, 14, bodyHeight - 22, 2);
  ctx.fill();

  // saias das lagartas
  ctx.fillStyle = '#3e5f31';
  ctx.beginPath();
  ctx.roundRect(-halfW - 8, -halfH + 10, 8, bodyHeight - 18, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(0 + halfW, -halfH + 10, 8, bodyHeight - 18, 2);
  ctx.fill();

  // tampa traseira
  ctx.fillStyle = '#d6bf89';
  ctx.beginPath();
  ctx.roundRect(-10, halfH - 16, 20, 8, 2);
  ctx.fill();

  ctx.strokeStyle = '#4e402b';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawGunTurretAssembly(ctx, angle, sideView) {
  ctx.save();
  ctx.translate(0, -8);
  ctx.rotate(angle);

  ctx.fillStyle = '#6f6045';
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  drawGunTurret(ctx);
  drawGun(ctx, sideView);
  ctx.restore();
}

function drawMissileTurretAssembly(ctx, angle, sideView, hasMissile) {
  ctx.save();
  ctx.translate(0, -8);
  ctx.rotate(angle);

  ctx.fillStyle = '#655841';
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  drawMissileTurret(ctx, hasMissile, sideView);
  ctx.restore();
}

function drawGunTurret(ctx) {
  const turretGrad = ctx.createLinearGradient(-16, -18, 14, 16);
  turretGrad.addColorStop(0, '#3f6a32');
  turretGrad.addColorStop(0.45, '#6d8c42');
  turretGrad.addColorStop(1, '#274529');
  ctx.fillStyle = turretGrad;
  ctx.beginPath();
  ctx.moveTo(-15, 5);
  ctx.quadraticCurveTo(-17, -6, -8, -18);
  ctx.lineTo(8, -18);
  ctx.quadraticCurveTo(17, -7, 14, 6);
  ctx.lineTo(7, 14);
  ctx.lineTo(-9, 13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d9c796';
  ctx.beginPath();
  ctx.ellipse(-1, -9, 7.5, 4.5, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b3328';
  ctx.beginPath();
  ctx.arc(4, -11, 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a4124';
  ctx.beginPath();
  ctx.roundRect(-5, -2, 10, 6, 1.8);
  ctx.fill();
}

function drawMissileTurret(ctx, hasMissile, sideView) {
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

function drawGun(ctx, sideView) {
  ctx.save();
  ctx.translate(0, -25);

  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(-3.5, -18, 8, 30);

  const gunGrad = ctx.createLinearGradient(-3, -18, 3, 12);
  gunGrad.addColorStop(0, '#e5d5ac');
  gunGrad.addColorStop(0.45, '#b79962');
  gunGrad.addColorStop(1, '#5e4a31');
  ctx.fillStyle = gunGrad;
  ctx.beginPath();
  ctx.roundRect(-2.6, -18, 5.2, 27 - sideView * 2, 1.8);
  ctx.fill();

  ctx.fillStyle = '#4a3b2a';
  ctx.beginPath();
  ctx.roundRect(-5, -22, 10, 5.5, 1.2);
  ctx.fill();

  ctx.fillStyle = '#816944';
  ctx.beginPath();
  ctx.roundRect(-4.8, 4, 9.6, 5, 1.4);
  ctx.fill();

  ctx.restore();
}

function drawTopDetails(ctx, sideView, variant) {
  // Exaustores traseiros
  ctx.fillStyle = '#35312a';
  ctx.fillRect(-9, 18, 6, 4);
  ctx.fillRect(3, 18, 6, 4);

  if (variant === 'missile') {
    ctx.fillStyle = 'rgba(255,245,210,0.12)';
    ctx.fillRect(-6, -13, 12, 1.6);
  } else {
    ctx.fillStyle = 'rgba(255,240,190,0.18)';
    ctx.beginPath();
    ctx.arc(-8, -24, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(9, -3, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (sideView > 0.3) {
    ctx.fillStyle = variant === 'missile' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.ellipse(-12, 2, 3.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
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
