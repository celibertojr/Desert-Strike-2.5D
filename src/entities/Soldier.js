/**
 * Soldado inimigo — frame frontal espelhado conforme direção.
 * Animação de caminhada via oscilação senoidal (legPhase) nas pernas e braços.
 */

/**
 * Desenha um soldado inimigo.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - Posição X na tela
 * @param {number} y - Posição Y na tela
 * @param {number} dir - +1 (direita) ou -1 (esquerda, espelha o sprite)
 * @param {number} legPhase - Fase da animação (radianos)
 * @param {boolean} blink - true para não desenhar (piscar ao levar dano)
 */
export function drawSoldier(ctx, x, y, dir, legPhase, blink) {
  if (blink) return;

  ctx.save();
  ctx.translate(x, y);
  if (dir < 0) ctx.scale(-1, 1);
  ctx.rotate(-0.08);

  // Sombra elíptica achatada
  ctx.save();
  ctx.translate(3, 10);
  ctx.scale(1, 0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();
  ctx.restore();

  // Pernas animadas (abrem e fecham)
  const step = Math.sin(legPhase) * 5.5;
  ctx.strokeStyle = '#3c4d23';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(-4.5 + step, 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2.5, 6);
  ctx.lineTo(4.5 - step, 18);
  ctx.stroke();

  // Botas
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.ellipse(-4.5 + step, 18.5, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4.5 - step, 18.5, 3.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco inclinado com colete tatico
  ctx.save();
  ctx.rotate(0.18);
  const vest = ctx.createLinearGradient(-6, -8, 6, 10);
  vest.addColorStop(0, '#526a33');
  vest.addColorStop(0.55, '#415628');
  vest.addColorStop(1, '#2d3d18');
  ctx.fillStyle = vest;
  ctx.beginPath();
  ctx.roundRect(-6, -11, 12, 19, 2.4);
  ctx.fill();

  // Bolsos
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-4.5, -6.5, 3.1, 4.2);
  ctx.fillRect(1.4, -5.8, 3.1, 4.2);
  ctx.fillRect(-4.2, 1.3, 3.1, 4.2);
  ctx.fillRect(1.1, 2.1, 3.1, 4.2);

  // Cinto
  ctx.fillStyle = '#2a1f0e';
  ctx.fillRect(-6, 5.7, 12, 2.8);

  // Bandoleira
  ctx.strokeStyle = '#75613a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4.8, -8.5);
  ctx.lineTo(-4.2, 7.2);
  ctx.stroke();
  ctx.restore();

  // Rifle bem destacado no peito
  const sway = Math.sin(legPhase) * 0.04;
  ctx.save();
  ctx.translate(3, -1.5);
  ctx.rotate(1.18 + sway);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.roundRect(-2.4, -15.5, 4.8, 28, 1.4);
  ctx.fill();
  ctx.fillStyle = '#5f4120';
  ctx.beginPath();
  ctx.roundRect(-3.8, 7.5, 7.6, 5.8, 1.5);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(-1.1, -20.5, 2.2, 7);
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(-3.2, -10.5, 6.4, 3.4);
  ctx.fillStyle = '#242424';
  ctx.fillRect(-5, -1.2, 10, 2.2);
  ctx.restore();

  // Bracos sustentando a arma
  ctx.strokeStyle = '#506834';
  ctx.lineWidth = 4.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.8, -4.2);
  ctx.lineTo(-0.5, -1.2);
  ctx.lineTo(1.6, 4.2);
  ctx.stroke();
  ctx.fillStyle = '#c8a882';
  ctx.beginPath();
  ctx.arc(1.7, 4.2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4.6, -5.5);
  ctx.lineTo(5.2, -1.8);
  ctx.lineTo(4.2, -8.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.2, -8.8, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Pescoço
  ctx.fillStyle = '#c8a882';
  ctx.fillRect(-1.8, -13.6, 3.6, 4.5);

  // Cabeça
  ctx.beginPath();
  ctx.ellipse(0, -17.5, 6, 6.2, 0, 0, Math.PI * 2);
  const sk = ctx.createRadialGradient(-1, -18.5, 0, 0, -17.5, 6);
  sk.addColorStop(0, '#d4a872');
  sk.addColorStop(1, '#b8905e');
  ctx.fillStyle = sk;
  ctx.fill();

  // Capacete
  ctx.fillStyle = '#405226';
  ctx.beginPath();
  ctx.arc(0.5, -19.8, 7, Math.PI * 1.06, 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b3918';
  ctx.fillRect(-7.3, -19.6, 14.8, 3);

  // Viseira / sombra facial
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0.8, -17.2, 4.2, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawPixelSoldier(ctx, spriteA, spriteB, x, y, dir, legPhase, blink) {
  if (blink) return false;

  const baseSprite = spriteA && spriteA.complete && spriteA.naturalWidth ? spriteA : null;
  if (!baseSprite) {
    drawSoldier(ctx, x, y, dir, legPhase, blink);
    return false;
  }

  const altSprite = spriteB && spriteB.complete && spriteB.naturalWidth ? spriteB : baseSprite;
  const frame = Math.floor((legPhase % (Math.PI * 2)) / (Math.PI / 2)) % 2 === 0 ? baseSprite : altSprite;
  const bob = Math.sin(legPhase * 2) * 0.8;
  const lean = dir < 0 ? 0.04 : -0.04;

  ctx.save();
  ctx.translate(x, y + bob);
  if (dir < 0) ctx.scale(-1, 1);
  ctx.rotate(lean);

  ctx.save();
  ctx.translate(2, 11);
  ctx.scale(1, 0.26);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();
  ctx.restore();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame, -20, -24, 40, 40);

  ctx.restore();
  return true;
}
