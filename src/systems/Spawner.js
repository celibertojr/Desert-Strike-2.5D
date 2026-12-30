/**
 * Sistema de spawn balanceado de inimigos.
 *
 * Regras:
 *   - Máximo {MAX_ENEMIES} simultâneos na tela
 *   - Máximo {MAX_TANKS} tanques e {MAX_SOLDIERS} soldados
 *   - Intervalo aleatório entre {SPAWN_INTERVAL_MIN}ms e {SPAWN_INTERVAL_MAX}ms
 *   - Spawn à frente do avião (fora da tela), nunca em cima
 */

import {
  W, MAX_ENEMIES, MAX_ENEMIES_START, MAX_TANKS, MAX_TWIN_TANKS, MAX_SOLDIERS,
  SPAWN_DIST, SPAWN_DIST_VARIANCE, SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_MAX,
  TANK_HP, TWIN_TANK_HP, SOLDIER_HP, PHASE_1_KILL_TARGET,
  killProgress, spawnWeights
} from '../config.js';

/**
 * Tenta spawnar um inimigo. Não faz nada se os limites foram atingidos.
 * A rampa de dificuldade (ver config.js) usa o progresso kills/killTarget:
 *   - teto de inimigos simultâneos sobe de MAX_ENEMIES_START até MAX_ENEMIES
 *   - tipos e pesos vêm de SPAWN_TABLE (twinTank só aparece depois de ~25% da fase)
 *   - intervalo entre spawns é dividido por state.ramp (fator de agressividade)
 * @param {object} state - Estado do jogo (game.state)
 */
export function trySpawn(state) {
  const now = performance.now();
  if (now - state.lastSpawn < state.spawnInterval) return;

  const target = state.phase?.killTarget ?? PHASE_1_KILL_TARGET;
  const progress = killProgress(state.kills, target);
  const maxEnemies = Math.round(MAX_ENEMIES_START + (MAX_ENEMIES - MAX_ENEMIES_START) * progress);
  if (state.enemies.length >= maxEnemies) return;

  const count = t => state.enemies.filter(e => e.type === t).length;
  const caps = { soldier: MAX_SOLDIERS, tank: MAX_TANKS, twinTank: MAX_TWIN_TANKS };
  const weights = spawnWeights(progress);

  // Sorteio ponderado respeitando o teto de cada tipo
  let total = 0;
  const pool = [];
  for (const [type, w] of Object.entries(weights)) {
    if (w > 0 && count(type) < caps[type]) { pool.push([type, w]); total += w; }
  }
  if (total === 0) return;
  let r = Math.random() * total;
  let type = pool[pool.length - 1][0];
  for (const [t, w] of pool) { if ((r -= w) < 0) { type = t; break; } }

  // Posição: nasce bem acima da câmera, para entrar voando pela área do jogo.
  const margin = 55;
  const wx = margin + Math.random() * (W - margin * 2);
  const wy = state.camY - SPAWN_DIST - Math.random() * SPAWN_DIST_VARIANCE;

  if (type === 'tank') {
    state.enemies.push(createTank(wx, wy));
  } else if (type === 'twinTank') {
    state.enemies.push(createTwinTank(wx, wy));
  } else {
    state.enemies.push(createSoldier(wx, wy));
  }

  state.lastSpawn = now;
  // Intervalo encurta conforme a fase avança (até 1/RAMP_END do original)
  const factor = state.ramp ?? 1;
  const iMin = SPAWN_INTERVAL_MIN / factor;
  const iMax = SPAWN_INTERVAL_MAX / factor;
  state.spawnInterval = iMin + Math.random() * (iMax - iMin);
}

/** Cria um novo tanque */
export function createTank(wx, wy) {
  return {
    type: 'tank',
    wx, wy,
    hp: TANK_HP,
    angle: Math.PI,
    vx: 0, vy: 0,
    moveT: 60 + Math.random() * 80,
    shootT: 40 + Math.random() * 35,
    blinkT: 0,
    dir: 1,
    legPhase: 0
  };
}

/** Cria um novo tanque de dois canhoes (twinTank) */
export function createTwinTank(wx, wy) {
  return {
    type: 'twinTank',
    wx, wy,
    hp: TWIN_TANK_HP,
    angle: Math.PI,
    vx: 0, vy: 0,
    moveT: 80 + Math.random() * 80,
    shootT: 55 + Math.random() * 40,
    blinkT: 0,
    dir: 1,
    legPhase: 0
  };
}

/** Cria um novo soldado */
export function createSoldier(wx, wy) {
  const d = Math.random() < 0.5 ? -1 : 1;
  return {
    type: 'soldier',
    wx, wy,
    hp: SOLDIER_HP,
    angle: 0,
    vx: d * (0.4 + Math.random() * 0.5),
    vy: (Math.random() - 0.5) * 0.4,
    moveT: 20 + Math.random() * 30,
    shootT: 28 + Math.random() * 28,
    blinkT: 0,
    dir: d,
    legPhase: 0
  };
}
