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
  W, MAX_ENEMIES, MAX_TANKS, MAX_MISSILE_LAUNCHERS, MAX_SOLDIERS,
  SPAWN_DIST, SPAWN_DIST_VARIANCE, SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_MAX,
  TANK_HP, MISSILE_LAUNCHER_HP, SOLDIER_HP
} from '../config.js';

/**
 * Tenta spawnar um inimigo. Não faz nada se os limites foram atingidos.
 * @param {object} state - Estado do jogo (game.state)
 */
export function trySpawn(state) {
  const now = performance.now();
  if (now - state.lastSpawn < state.spawnInterval) return;

  const tanks = state.enemies.filter(e => e.type === 'tank').length;
  const missileLaunchers = state.enemies.filter(e => e.type === 'missileLauncher').length;
  const soldiers = state.enemies.filter(e => e.type === 'soldier').length;

  if (state.enemies.length >= MAX_ENEMIES) return;

  // Decide o tipo respeitando os caps individuais
  const candidates = [];
  if (soldiers < MAX_SOLDIERS) {
    for (let i = 0; i < 55; i++) candidates.push('soldier');
  }
  if (tanks < MAX_TANKS) {
    for (let i = 0; i < 30; i++) candidates.push('tank');
  }
  if (missileLaunchers < MAX_MISSILE_LAUNCHERS) {
    for (let i = 0; i < 15; i++) candidates.push('missileLauncher');
  }

  if (candidates.length === 0) {
    return;
  }
  const type = candidates[Math.floor(Math.random() * candidates.length)];

  // Posição: nasce bem acima da câmera, para entrar voando pela área do jogo.
  const margin = 55;
  const wx = margin + Math.random() * (W - margin * 2);
  const wy = state.camY - SPAWN_DIST - Math.random() * SPAWN_DIST_VARIANCE;

  if (type === 'tank') {
    state.enemies.push(createTank(wx, wy));
  } else if (type === 'missileLauncher') {
    state.enemies.push(createMissileLauncher(wx, wy));
  } else {
    state.enemies.push(createSoldier(wx, wy));
  }

  state.lastSpawn = now;
  // Intervalo aleatório para o próximo spawn
  state.spawnInterval = SPAWN_INTERVAL_MIN + Math.random() * (SPAWN_INTERVAL_MAX - SPAWN_INTERVAL_MIN);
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

/** Cria um novo tanque lançador de míssil */
export function createMissileLauncher(wx, wy) {
  return {
    type: 'missileLauncher',
    wx, wy,
    hp: MISSILE_LAUNCHER_HP,
    angle: Math.PI,
    vx: 0, vy: 0,
    moveT: 80 + Math.random() * 80,
    shootT: 45 + Math.random() * 35,
    reloadT: 0,
    hasMissile: true,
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
