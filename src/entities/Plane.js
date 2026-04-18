/**
 * Avião do jogador — renderização 2.5D com efeito de bank.
 *
 * Visto de cima, mas as asas se encolhem/espalham conforme o avião
 * vira para dar sensação de inclinação lateral. A chama da turbina
 * aparece dinamicamente quando a velocidade passa de 55%.
 */

/**
 * Desenha o avião.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - Posição X na tela
 * @param {number} y - Posição Y na tela
 * @param {number} lean - -1..+1, inclinação lateral
 * @param {boolean} flash - true se atirou neste frame (mostra boca de fogo)
 * @param {number} thrust - 0..1, intensidade da chama da turbina
 */
export function drawPlane(ctx, x, y, lean, flash, thrust) {
  ctx.save();
  ctx.translate(x, y);

  // ── Chama da turbina ──────────────────────────────
  if (thrust > 0.05) {
    drawThrustFlame(ctx, thrust);
  }

  // ── Sombra no chão ────────────────────────────────
  ctx.save();
  ctx.translate(6, 12);
  ctx.scale(1 - Math.abs(lean) * 0.12, 0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 36, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fill();
  ctx.restore();

  // Fatores de escala para efeito de bank
  const bL = lean < 0 ? 1 + lean * 0.65 : 1;
  const bR = lean > 0 ? 1 - lean * 0.65 : 1;

  // Cisalhamento sutil para reforçar a inclinação
  ctx.save();
  ctx.transform(1, lean * 0.07, 0, 1, lean * 7, 0);

  drawFuselage(ctx);
  drawLeftWing(ctx, bL, flash);
  drawRightWing(ctx, bR, flash);
  drawTail(ctx, (bL + bR) * 0.45);
  drawCockpit(ctx);

  ctx.restore();
  ctx.restore();
}

function drawThrustFlame(ctx, fl) {
  // 3 camadas sobrepostas: núcleo azul-branco, anel laranja, glow externo
  for (let t = 0; t < 3; t++) {
    const fk = 0.82 + Math.random() * 0.18;
    const len = 18 + fl * 36 * fk + (t * 6);
    const wid = 3 + fl * 6;

    const cg = ctx.createLinearGradient(0, 28, 0, 28 + len);
    if (t === 0) {
      cg.addColorStop(0, 'rgba(220,240,255,0.95)');
      cg.addColorStop(0.3, 'rgba(100,190,255,0.85)');
      cg.addColorStop(1, 'rgba(80,120,255,0)');
    } else if (t === 1) {
      cg.addColorStop(0, 'rgba(255,210,80,0.8)');
      cg.addColorStop(0.4, 'rgba(255,110,20,0.55)');
      cg.addColorStop(1, 'rgba(255,60,0,0)');
    } else {
      cg.addColorStop(0, 'rgba(255,80,0,0.45)');
      cg.addColorStop(1, 'rgba(255,40,0,0)');
    }

    ctx.save();
    ctx.translate((Math.random() - 0.5) * 2.5 * fl, 0); // flickering
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-wid / 2, 28);
    ctx.quadraticCurveTo(-wid, 28 + len * 0.5, 0, 28 + len * (0.86 + Math.random() * 0.14));
    ctx.quadraticCurveTo(wid, 28 + len * 0.5, wid / 2, 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Glow ao redor do bocal
  const gg = ctx.createRadialGradient(0, 30, 0, 0, 30, 10 + fl * 12);
  gg.addColorStop(0, `rgba(100,160,255,${fl * 0.5})`);
  gg.addColorStop(1, 'rgba(100,160,255,0)');
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(0, 30, 10 + fl * 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawFuselage(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(7, -22, 8, 0, 6, 26);
  ctx.lineTo(-6, 26);
  ctx.bezierCurveTo(-8, 0, -7, -22, 0, -34);
  ctx.closePath();

  const fg = ctx.createLinearGradient(-9, 0, 9, 0);
  fg.addColorStop(0, '#00bcd4');
  fg.addColorStop(0.45, '#4dd0e1');
  fg.addColorStop(0.55, '#00acc1');
  fg.addColorStop(1, '#006080');
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = '#004d60';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Linha central
  ctx.strokeStyle = 'rgba(0,210,240,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, 24);
  ctx.stroke();
}

function drawLeftWing(ctx, bL, flash) {
  ctx.save();
  ctx.scale(bL, 1);
  ctx.beginPath();
  ctx.moveTo(-6, -7);
  ctx.lineTo(-36, 11);
  ctx.lineTo(-32, 19);
  ctx.lineTo(-14, 15);
  ctx.lineTo(-5, 8);
  ctx.closePath();

  const wg = ctx.createLinearGradient(-36, 0, -6, 0);
  wg.addColorStop(0, '#006080');
  wg.addColorStop(1, '#0097a7');
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.strokeStyle = '#004d60';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Aileron laranja
  ctx.fillStyle = '#f90';
  ctx.fillRect(-32, 14, 13, 4);

  // Motor
  ctx.fillStyle = '#003040';
  ctx.beginPath();
  ctx.ellipse(-21, 4, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Metralhadora
  ctx.fillStyle = '#111';
  ctx.fillRect(-34, 7, 15, 3);

  // Flash de boca de fogo
  if (flash) {
    ctx.fillStyle = 'rgba(255,255,80,0.95)';
    ctx.beginPath();
    ctx.arc(-35, 8.5, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRightWing(ctx, bR, flash) {
  ctx.save();
  ctx.scale(bR, 1);
  ctx.beginPath();
  ctx.moveTo(6, -7);
  ctx.lineTo(36, 11);
  ctx.lineTo(32, 19);
  ctx.lineTo(14, 15);
  ctx.lineTo(5, 8);
  ctx.closePath();

  const wg = ctx.createLinearGradient(-36, 0, -6, 0);
  wg.addColorStop(0, '#006080');
  wg.addColorStop(1, '#0097a7');
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.strokeStyle = '#004d60';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  ctx.fillStyle = '#f90';
  ctx.fillRect(19, 14, 13, 4);

  ctx.fillStyle = '#003040';
  ctx.beginPath();
  ctx.ellipse(21, 4, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#111';
  ctx.fillRect(19, 7, 15, 3);

  if (flash) {
    ctx.fillStyle = 'rgba(255,255,80,0.95)';
    ctx.beginPath();
    ctx.arc(35, 8.5, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTail(ctx, scale) {
  ctx.save();
  ctx.scale(scale, 1);
  ctx.beginPath();
  ctx.moveTo(-4, 22);
  ctx.lineTo(-17, 32);
  ctx.lineTo(-13, 38);
  ctx.lineTo(0, 30);
  ctx.lineTo(13, 38);
  ctx.lineTo(17, 32);
  ctx.lineTo(4, 22);
  ctx.closePath();
  ctx.fillStyle = '#005f73';
  ctx.fill();
  ctx.strokeStyle = '#004d60';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}

function drawCockpit(ctx) {
  ctx.beginPath();
  ctx.ellipse(0, -17, 5, 9, 0, 0, Math.PI * 2);

  const cg = ctx.createRadialGradient(-1, -19, 0, 0, -16, 9);
  cg.addColorStop(0, 'rgba(210,245,255,0.95)');
  cg.addColorStop(1, 'rgba(0,80,120,0.5)');
  ctx.fillStyle = cg;
  ctx.fill();
}
