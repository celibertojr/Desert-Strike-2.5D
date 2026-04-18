/**
 * Tela inicial animada — fundo noturno com estrelas, avião voando em
 * círculos, título em dourado e botão "Começar".
 */

import { W, H, IS_TOUCH } from '../config.js';
import { drawPlane } from '../entities/Plane.js';

// Posição do botão "Começar" (coordenadas internas do canvas)
export const START_BTN = { x: W / 2 - 90, y: 300, w: 180, h: 48 };

// Estado persistente da animação
const state = {
  angle: 0,
  planeY: H + 60,
  btnHover: false
};

/**
 * Desenha toda a tela inicial.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} ts - Timestamp do requestAnimationFrame
 */
export function drawIntro(ctx, ts) {
  drawSky(ctx, ts);
  drawStars(ctx, ts);
  drawDunes(ctx);
  drawFlyingPlane(ctx, ts);
  drawTitle(ctx);
  drawLivesIndicator(ctx);
  drawStartButton(ctx);
  drawControlsHint(ctx);
}

/** Atualiza se o mouse está sobre o botão "Começar" */
export function setBtnHover(hovering) {
  state.btnHover = hovering;
}

/** Verifica se coordenada canvas está dentro do botão "Começar" */
export function isInsideStartBtn(x, y) {
  return x >= START_BTN.x && x <= START_BTN.x + START_BTN.w
      && y >= START_BTN.y && y <= START_BTN.y + START_BTN.h;
}

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a0e1a');
  sky.addColorStop(0.5, '#1a2840');
  sky.addColorStop(1, '#c08018');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
}

function drawStars(ctx, ts) {
  const stars = [
    [60,30],[120,80],[200,20],[300,55],[400,15],[500,70],[620,35],
    [680,90],[80,150],[250,110],[450,130],[600,100]
  ];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = (0.5 + 0.5 * Math.sin(ts * 0.002 + sx)) * 0.8;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawDunes(ctx) {
  ctx.fillStyle = '#c08018';
  ctx.fillRect(0, H * 0.62, W, H);

  ctx.fillStyle = '#b07010';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.65);
  for (let x = 0; x <= W; x += 60) {
    ctx.quadraticCurveTo(
      x + 30, H * 0.58 + Math.sin(x * 0.02) * 20,
      x + 60, H * 0.65 + Math.sin(x * 0.015) * 15
    );
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
}

function drawFlyingPlane(ctx, ts) {
  state.planeY = Math.max(H * 0.38, state.planeY - 1.2);
  state.angle += 0.003;
  const ix = W / 2 + Math.sin(state.angle) * 120;
  drawPlane(
    ctx, ix, state.planeY,
    Math.cos(state.angle) * 0.6,
    false,
    0.6 + 0.4 * Math.sin(ts * 0.008)
  );
}

function drawTitle(ctx) {
  ctx.save();
  ctx.textAlign = 'center';

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.font = 'bold 52px monospace';
  ctx.fillText('DESERT STRIKE', W / 2 + 3, 133);

  // Título dourado
  const tg = ctx.createLinearGradient(W / 2 - 200, 100, W / 2 + 200, 150);
  tg.addColorStop(0, '#f90');
  tg.addColorStop(0.5, '#ffe066');
  tg.addColorStop(1, '#f90');
  ctx.fillStyle = tg;
  ctx.fillText('DESERT STRIKE', W / 2, 130);

  // Subtítulo
  ctx.font = '16px monospace';
  ctx.fillStyle = 'rgba(200,220,255,0.85)';
  ctx.fillText('MISSÃO DE COMBATE AÉREO', W / 2, 158);

  ctx.restore();
}

function drawLivesIndicator(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '24px monospace';
  ctx.fillStyle = '#ff3040';
  ctx.fillText('\u2764  \u2764  \u2764', W / 2, 195);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(255,200,200,0.7)';
  ctx.fillText('3 VIDAS', W / 2, 215);
  ctx.restore();
}

function drawStartButton(ctx) {
  const h = state.btnHover;
  ctx.save();

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.roundRect(START_BTN.x + 3, START_BTN.y + 3, START_BTN.w, START_BTN.h, 8);
  ctx.fill();

  // Corpo do botão (gradiente laranja)
  const bg = ctx.createLinearGradient(
    START_BTN.x, START_BTN.y,
    START_BTN.x, START_BTN.y + START_BTN.h
  );
  bg.addColorStop(0, h ? '#ffb300' : '#f90');
  bg.addColorStop(1, h ? '#e65000' : '#c55000');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(START_BTN.x, START_BTN.y, START_BTN.w, START_BTN.h, 8);
  ctx.fill();

  // Borda
  ctx.strokeStyle = h ? '#fff' : 'rgba(255,255,200,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(START_BTN.x, START_BTN.y, START_BTN.w, START_BTN.h, 8);
  ctx.stroke();

  // Texto
  ctx.fillStyle = '#000';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('\u25BA  COMEÇAR', W / 2, START_BTN.y + 31);

  ctx.restore();
}

function drawControlsHint(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200,200,200,0.5)';
  ctx.font = '11px monospace';
  const msg = IS_TOUCH
    ? 'Joystick para mover, FIRE para atirar'
    : '← → mover  |  ↑ acelerar  |  ↓ frear  |  ESPAÇO atirar  |  ESC pausar';
  ctx.fillText(msg, W / 2, 390);
  ctx.restore();
}
