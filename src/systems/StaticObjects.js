/**
 * Árvores e pedras espalhadas pelo mapa.
 *
 * Ao invés de armazenar os objetos em um array (que cresceria sem parar),
 * geramos a cena a cada frame a partir de uma grade invisível de
 * {OBJECT_GRID_X} x {OBJECT_GRID_Y} células. Cada célula tem probabilidade
 * {OBJECT_DENSITY} de conter um objeto, determinada pela seed da posição.
 * Resultado: mapa "infinito" sem consumo crescente de memória.
 */

import { W, H, OBJECT_DENSITY, OBJECT_GRID_X, OBJECT_GRID_Y } from '../config.js';
import { lcg, rn } from './Terrain.js';

/**
 * Desenha árvores e pedras dentro da janela visível da câmera.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} camY - Posição Y da câmera no mundo
 */
export function drawStaticObjects(ctx, camY) {
  const GX = OBJECT_GRID_X;
  const GY = OBJECT_GRID_Y;
  const c0y = Math.floor((camY - 80) / GY) - 1;
  const c1y = Math.ceil((camY + H + 80) / GY) + 1;

  for (let gy = c0y; gy <= c1y; gy++) {
    for (let gx = 0; gx <= Math.ceil(W / GX); gx++) {
      const seed = lcg(gy * 997 + gx * 31 + 12345);

      // Só uma fração das células tem objeto
      if (rn(seed) > OBJECT_DENSITY) continue;

      // Posição dentro da célula (aleatória mas determinística)
      const wx = gx * GX + rn(lcg(seed)) * GX;
      const wy = gy * GY + rn(lcg(lcg(seed))) * GY;
      const sy = wy - camY;

      // Tipo e escala variam por seed
      const kind = rn(lcg(lcg(lcg(seed)))) < 0.45 ? 'tree' : 'rock';
      const scale = 0.7 + rn(lcg(lcg(lcg(lcg(seed))))) * 0.6;
      const alpha = edgeFadeAlpha(sy, 48, 88);
      if (alpha <= 0) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(wx, sy);
      ctx.scale(scale, scale);

      if (kind === 'tree') drawTree(ctx);
      else drawRock(ctx, rn(lcg(seed + 1)) * 0.4);

      ctx.restore();
    }
  }
}

function edgeFadeAlpha(screenY, topFade, bottomFade) {
  if (screenY < -topFade || screenY > H + bottomFade) return 0;
  if (screenY < 0) return 1 + screenY / topFade;
  if (screenY > H) return 1 - (screenY - H) / bottomFade;
  return 1;
}

/** Desenha uma árvore (centrada no origem) */
function drawTree(ctx) {
  // Sombra elipsoidal
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(5, 18, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco
  ctx.fillStyle = '#7c3f10';
  ctx.fillRect(-3, 4, 6, 16);

  // Copa base (verde escuro)
  ctx.fillStyle = '#2a7020';
  ctx.beginPath();
  ctx.arc(0, -2, 16, 0, Math.PI * 2);
  ctx.fill();

  // Copa topo (verde mais escuro para profundidade)
  ctx.fillStyle = '#1e5a18';
  ctx.beginPath();
  ctx.arc(-2, -10, 11, 0, Math.PI * 2);
  ctx.fill();

  // Highlight sutil
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.arc(-5, -14, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** Desenha uma pedra (centrada no origem) */
function drawRock(ctx, rot) {
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(4, 6, 18, 8, rot, 0, Math.PI * 2);
  ctx.fill();

  // Corpo principal
  ctx.fillStyle = '#8B7355';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 10, rot, 0, Math.PI * 2);
  ctx.fill();

  // Lado iluminado
  ctx.fillStyle = '#a08060';
  ctx.beginPath();
  ctx.ellipse(-4, -3, 10, 5, rot + 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.ellipse(-6, -5, 5, 3, rot + 0.3, 0, Math.PI * 2);
  ctx.fill();
}
