export function drawMissileLauncher(ctx, x, y, angle, blink, hasMissile = true) {
  if (blink) return;

  ctx.save();
  ctx.translate(x, y);

  _drawShadow(ctx);
  _drawChassis(ctx);
  _drawAxle(ctx, -24);
  _drawAxle(ctx, 4);
  _drawAxle(ctx, 28);
  _drawCab(ctx);

  // Plataforma de lançamento gira para mirar no jogador
  ctx.save();
  ctx.translate(0, 14);
  ctx.rotate(angle);
  _drawLauncher(ctx, hasMissile);
  ctx.restore();

  ctx.restore();
}

function _drawShadow(ctx) {
  ctx.save();
  ctx.translate(7, 14);
  ctx.scale(1, 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 42, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();
  ctx.restore();
}

function _drawChassis(ctx) {
  ctx.fillStyle = '#38481e';
  ctx.beginPath();
  ctx.roundRect(-15, -38, 30, 80, 4);
  ctx.fill();

  const g = ctx.createLinearGradient(-13, 0, 13, 0);
  g.addColorStop(0, '#4a6230');
  g.addColorStop(0.5, '#6a8440');
  g.addColorStop(1, '#405528');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-12, -36, 24, 76, 3);
  ctx.fill();

  ctx.fillStyle = '#526836';
  ctx.beginPath();
  ctx.roundRect(-4, -8, 8, 44, 2);
  ctx.fill();

  ctx.fillStyle = '#222';
  ctx.fillRect(-3, 40, 6, 4);
}

function _drawCab(ctx) {
  const g = ctx.createLinearGradient(-12, -38, 12, -14);
  g.addColorStop(0, '#8aaa55');
  g.addColorStop(1, '#567535');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-13, -38, 26, 26, [5, 5, 2, 2]);
  ctx.fill();

  ctx.fillStyle = 'rgba(8,20,45,0.82)';
  ctx.beginPath();
  ctx.roundRect(-9, -33, 18, 10, 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(180,220,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(-8, -32, 7, 5, 1);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,235,160,0.65)';
  ctx.beginPath();
  ctx.arc(-8, -36, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, -36, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a3a18';
  ctx.fillRect(-13, -13, 26, 3);
}

function _drawAxle(ctx, yPos) {
  // Eixo (barra central)
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-15, yPos - 1.5, 30, 3);

  // Pneu esquerdo — visto de cima: retângulo preto (banda de rodagem)
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.roundRect(-30, yPos - 6, 16, 12, 1);
  ctx.fill();
  // Reflexo sutil no centro do pneu (aro visto de cima)
  ctx.fillStyle = '#333';
  ctx.fillRect(-26, yPos - 2, 8, 4);

  // Pneu direito
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.roundRect(14, yPos - 6, 16, 12, 1);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.fillRect(18, yPos - 2, 8, 4);
}

function _drawLauncher(ctx, hasMissile) {
  // Prato giratório
  ctx.fillStyle = '#2c3e1e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a6030';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Trilho de lançamento
  ctx.fillStyle = '#364824';
  ctx.beginPath();
  ctx.roundRect(-5.5, -38, 11, 42, 2);
  ctx.fill();

  ctx.strokeStyle = '#506838';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3.5, -35);
  ctx.lineTo(-3.5, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(3.5, -35);
  ctx.lineTo(3.5, 4);
  ctx.stroke();

  ctx.fillStyle = '#283618';
  ctx.beginPath();
  ctx.roundRect(-7, 2, 14, 5, 2);
  ctx.fill();

  // Míssil — sempre visível; acinzentado ao recarregar
  const ready = hasMissile;
  ctx.fillStyle = ready ? '#cdd1d8' : '#888e96';
  ctx.beginPath();
  ctx.roundRect(-4.5, -54, 9, 40, 2.5);
  ctx.fill();

  ctx.fillStyle = ready ? '#cc3c3c' : '#805050';
  ctx.beginPath();
  ctx.moveTo(0, -63);
  ctx.lineTo(5.5, -52);
  ctx.lineTo(-5.5, -52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = ready ? '#8a2828' : '#504040';
  ctx.fillRect(-4.5, -42, 9, 3.5);

  ctx.fillStyle = ready ? '#848e9a' : '#545860';
  ctx.fillRect(-9, -20, 18, 3.5);
  ctx.fillRect(-9, -15, 18, 3.5);

  ctx.fillStyle = ready ? '#444' : '#333';
  ctx.beginPath();
  ctx.ellipse(0, -14, 3, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Indicador: verde = pronto, vermelho = recarregando
  ctx.fillStyle = ready ? 'rgba(80,255,80,0.7)' : 'rgba(255,80,80,0.5)';
  ctx.beginPath();
  ctx.arc(5, -2, 2, 0, Math.PI * 2);
  ctx.fill();
}
