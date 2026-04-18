/**
 * Geração procedural de terreno em chunks verticais.
 *
 * O mundo do jogo é virtualmente infinito no eixo Y. Cada chunk de
 * {CHUNK_HEIGHT}px é gerado sob demanda com base em uma seed determinística
 * (Math.abs(cy) * 7 + 1), de modo que voltar para uma posição anterior
 * sempre mostra o mesmo padrão. Chunks antigos são despejados do cache
 * quando o tamanho máximo é ultrapassado.
 */

import { W, CHUNK_HEIGHT, CACHE_SIZE } from '../config.js';

const tCache = {};

/** PRNG linear congruencial simples — determinístico a partir de uma seed */
function lcg(s) {
  return ((s * 1664525 + 1013904223) & 0xffffffff) >>> 0;
}

/** Retorna um número entre 0 e 1 a partir de uma seed */
function rn(s) {
  return lcg(s) / 4294967296;
}

/**
 * Retorna (ou cria e armazena) o canvas de um chunk de terreno.
 * @param {number} cy - Índice vertical do chunk (wy / CHUNK_HEIGHT)
 */
function getChunk(cy) {
  if (tCache[cy]) return tCache[cy];

  const c = document.createElement('canvas');
  c.width = W;
  c.height = CHUNK_HEIGHT;
  const g = c.getContext('2d');

  // Fundo: gradiente diagonal de areia clara para escura
  const gr = g.createLinearGradient(0, 0, W, CHUNK_HEIGHT);
  gr.addColorStop(0, '#d49520');
  gr.addColorStop(1, '#c08018');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, CHUNK_HEIGHT);

  // Grãos de areia (120 pontos aleatórios mas determinísticos)
  const s0 = Math.abs(cy) * 7 + 1;
  for (let i = 0; i < 120; i++) {
    const s = lcg(s0 + i * 3);
    const v = 148 + Math.floor(rn(lcg(lcg(s))) * 55);
    g.fillStyle = `rgba(${v + 32},${v - 18},${v - 58},0.26)`;
    g.beginPath();
    g.arc(
      rn(s) * W,
      rn(lcg(s)) * CHUNK_HEIGHT,
      1 + rn(lcg(lcg(s))) * 4,
      0, Math.PI * 2
    );
    g.fill();
  }

  // Limpeza do cache (LRU bem simples)
  const ks = Object.keys(tCache);
  if (ks.length > CACHE_SIZE) delete tCache[ks[0]];

  tCache[cy] = c;
  return c;
}

/**
 * Desenha o terreno visível considerando a posição da câmera.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} camY - Posição Y da câmera no mundo
 */
export function drawTerrain(ctx, camY) {
  const start = Math.floor(camY / CHUNK_HEIGHT) - 1;
  const end = Math.ceil((camY + 520) / CHUNK_HEIGHT) + 1;

  for (let cy = start; cy <= end; cy++) {
    ctx.drawImage(getChunk(cy), 0, cy * CHUNK_HEIGHT - camY);
  }
}

// Expõe os helpers para uso em StaticObjects (evita duplicação)
export { lcg, rn };
