/**
 * Configurações globais do jogo.
 * Ajuste aqui para mudar dificuldade, tamanho, etc.
 */

// Dimensões do canvas (área de jogo em coordenadas internas)
export const W = 700;
export const H = 520;

// ── Chave de release ──────────────────────────────────────
// true  = botão "★ GOD" (invencibilidade para testes) sempre visível na intro.
// false = botão oculto; ainda pode ser liberado abrindo o jogo com `?debug=1` na URL.
// >>> Mude para false antes de distribuir o jogo. <<<
export const SHOW_GOD_MODE = true;

// Limites de spawn de inimigos
export const MAX_ENEMIES = 10;
export const MAX_TANKS = 3;
export const MAX_TWIN_TANKS = 2;
export const MAX_SOLDIERS = 7;
export const SPAWN_DIST = 420;          // Distancia minima acima da camera para spawnar
export const SPAWN_DIST_VARIANCE = 260; // Faixa extra para distribuir spawns em zonas

// Intervalo entre spawns (ms)
export const SPAWN_INTERVAL_MIN = 2500;
export const SPAWN_INTERVAL_MAX = 5500;
export const HP_PACK_SPAWN_MIN = 8000;
export const HP_PACK_SPAWN_MAX = 14000;
export const ARMAMENT_PACK_SPAWN_MIN = 12000;
export const ARMAMENT_PACK_SPAWN_MAX = 18000;

// Jogador
export const PLAYER_MAX_HP = 100;
export const PLAYER_LIVES = 3;
export const RESPAWN_INVINCIBILITY = 120; // Em frames (~2s a 60fps)
export const HSPD = 3.5;                  // Velocidade horizontal máxima

// Física de voo
export const ACC_RATE = 0.022;            // Aceleração por frame
export const DEC_RATE = 0.026;            // Desaceleração por frame
export const MIN_SPEED = 0.18;            // Velocidade mínima ao frear
export const CRUISE_SPEED = 0.45;         // Velocidade cruzeiro (quando sem input)
export const SCROLL_MIN = 0.5;            // Scroll mínimo (speed=0)
export const SCROLL_MAX = 5.0;            // Scroll máximo (speed=1)
export const PLAYER_SCREEN_TOP = 0.12;    // Fração da tela ocupada no voo mais rápido
export const PLAYER_SCREEN_BOTTOM = 0.9;  // Fração da tela ocupada no voo mais lento

// Terreno
export const CHUNK_HEIGHT = 200;          // Altura de cada chunk de terreno
export const CACHE_SIZE = 25;             // Máximo de chunks em cache
export const OBJECT_DENSITY = 0.38;       // 0-1, densidade de árvores/pedras
export const OBJECT_GRID_X = 120;         // Espaçamento da grade de objetos
export const OBJECT_GRID_Y = 90;

// Scoring
export const SCORE_TANK = 200;
export const SCORE_TWIN_TANK = 350;
export const SCORE_SOLDIER = 100;
export const WAVE_KILLS = 8;              // Kills para subir 1 wave
export const PHASE_1_KILL_TARGET = 22;
export const BOSS_TANK_SIZE_SCALE = 2;
export const SCORE_BOSS_TANK = 1500;

// HP dos inimigos
export const TANK_HP = 3;
export const TWIN_TANK_HP = 5;
export const SOLDIER_HP = 1;
export const BOSS_TANK_HP = 50;

// Dano nas balas
export const DAMAGE_SOLDIER_BULLET = 9;
export const DAMAGE_TANK_BULLET = 18;
export const DAMAGE_MISSILE = 26;

// Pickup de vida
export const HP_PACK_HP = 6;

// Upgrade de armamento
export const MAX_WEAPON_LEVEL = 5;

// Detecção de toque
export const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

/**
 * Presets de dificuldade selecionados na tela inicial.
 *   damageScale   — multiplicador do dano que inimigos causam ao jogador
 *   waveSpeedScale — multiplicador da velocidade de progressão de waves
 *                    (< 1 = waves sobem mais devagar; > 1 = mais rápido)
 *   pickupScale   — multiplicador dos intervalos entre pickups
 *                    (< 1 = pickups mais frequentes; > 1 = menos frequentes)
 */
export const DIFFICULTY_PRESETS = {
  facil: {
    label: 'FÁCIL',
    damageScale: 0.6,
    waveSpeedScale: 0.7,
    pickupScale: 0.65,
  },
  normal: {
    label: 'NORMAL',
    damageScale: 1.0,
    waveSpeedScale: 1.0,
    pickupScale: 1.0,
  },
  dificil: {
    label: 'DIFÍCIL',
    damageScale: 1.5,
    waveSpeedScale: 1.35,
    pickupScale: 1.55,
  },
  // Apenas para testes — visibilidade controlada por SHOW_GOD_MODE (acima) ou `?debug=1`
  god: {
    label: 'GOD',
    damageScale: 0,
    waveSpeedScale: 0.5,
    pickupScale: 0.3,
  },
};

/**
 * Fator de escalonamento de dificuldade por wave.
 * Wave 1 = 1.0. Cresce 5% por wave, cap em 2.5 (~wave 31).
 * Curva mais suave que a anterior (+8%, cap 2.2 na wave ~16).
 *
 * Uso: dividir cooldowns de tiro / spawn interval pelo fator (ficam menores)
 *       multiplicar velocidades pelo fator (ficam maiores)
 */
export function waveScaleFactor(wave) {
  return Math.min(1 + (wave - 1) * 0.05, 2.5);
}
