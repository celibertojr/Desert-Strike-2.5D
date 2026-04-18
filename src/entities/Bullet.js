/**
 * Balas do jogo — projéteis retilíneos com vida limitada.
 *
 * Três tipos visuais:
 *   - Bala do jogador (own='p'): amarela com rastro traçante
 *   - Bala pequena inimiga (own='e'): vermelha pequena
 *   - Bala grande inimiga (big=true): laranja, causa mais dano
 */

/**
 * Desenha uma bala considerando a posição da câmera.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} b - {wx, wy, vx, vy, life, own, big?}
 * @param {number} camY - Posição Y da câmera
 */
export function drawBullet(ctx, b, camY) {
  const bx = b.wx;
  const by = b.wy - camY;

  if (by < -20 || by > 540) return; // Fora da tela

  if (b.heavyPlayerMissile) {
    ctx.save();
    ctx.translate(bx, by);
    const angle = Math.atan2(b.vx, -b.vy);
    ctx.rotate(angle);

    const trail = ctx.createLinearGradient(0, 10, 0, 34);
    trail.addColorStop(0, 'rgba(255,240,180,0.95)');
    trail.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.strokeStyle = trail;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.lineTo(0, 30);
    ctx.stroke();

    ctx.fillStyle = '#e8ebef';
    ctx.beginPath();
    ctx.roundRect(-4.5, -13, 9, 23, 2);
    ctx.fill();
    ctx.fillStyle = '#d44';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(6, -10);
    ctx.lineTo(-6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (b.playerMissile) {
    ctx.save();
    ctx.translate(bx, by);
    const angle = Math.atan2(b.vx, -b.vy);
    ctx.rotate(angle);

    const trail = ctx.createLinearGradient(0, 8, 0, 24);
    trail.addColorStop(0, 'rgba(255,255,180,0.9)');
    trail.addColorStop(1, 'rgba(255,120,0,0)');
    ctx.strokeStyle = trail;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 22);
    ctx.stroke();

    ctx.fillStyle = '#e2e5e8';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(4.5, -2);
    ctx.lineTo(3.2, 7);
    ctx.lineTo(-3.2, 7);
    ctx.lineTo(-4.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c44';
    ctx.beginPath();
    ctx.moveTo(0, -12.5);
    ctx.lineTo(3.5, -6);
    ctx.lineTo(-3.5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (b.own === 'p') {
    // Bala do jogador com rastro
    ctx.save();
    const tg = ctx.createLinearGradient(bx, by + 14, bx, by);
    tg.addColorStop(0, 'rgba(255,255,0,0)');
    tg.addColorStop(1, 'rgba(255,230,50,0.9)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by + 14);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.restore();

    // Ponto principal
    ctx.fillStyle = 'rgba(255,255,100,0.95)';
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.missile) {
    const ang = b.angle ?? Math.atan2(b.vx, -b.vy);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang);

    const trail = ctx.createLinearGradient(0, 12, 0, 36);
    trail.addColorStop(0, 'rgba(255,230,120,0.9)');
    trail.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.strokeStyle = trail;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 30);
    ctx.stroke();

    ctx.fillStyle = '#d8ddd8';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(5.5, -2);
    ctx.lineTo(3.8, 8);
    ctx.lineTo(-3.8, 8);
    ctx.lineTo(-5.5, -2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d44';
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(4.2, -6);
    ctx.lineTo(-4.2, -6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#889099';
    ctx.fillRect(-7, 4, 14, 2.8);
    ctx.restore();
  } else if (b.big) {
    // Bala grande inimiga (do tanque)
    ctx.fillStyle = '#f60';
    ctx.beginPath();
    ctx.ellipse(bx, by, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Bala normal inimiga (do soldado)
    ctx.fillStyle = '#f55';
    ctx.beginPath();
    ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
