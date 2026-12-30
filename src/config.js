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
// HP do boss: com 50 ele morria em ~1 s com armas nível 2+ (ver análise de DPS).
// 120 => ~3 s de tiro contínuo no nível 2+, ~12 s no nível 0.
export const BOSS_TANK_HP = 120;

// Dano por projétil dos mísseis do jogador (balas comuns causam 1).
// Calibrados para o DPS crescer a cada nível de arma: 10 / 22 / 37 / 40 / 47 / 49.
export const WING_MISSILE_DAMAGE = 5;     // nível 3 (mísseis de asa)
export const GUIDED_MISSILE_DAMAGE = 3;   // nível 5 (teleguiado)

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


// ── Rampa de dificuldade por kills ───────────────────────────────────
// A "wave" quase não muda em 22 kills (fator ~1,1), então a dificuldade da fase
// passou a depender do PROGRESSO = kills / killTarget (0 a 1), que controla:
//   1) agressividade (velocidade e cadência de tiro dos inimigos)  -> killRampFactor()
//   2) intervalo entre spawns (dividido pelo mesmo fator)
//   3) quantos inimigos coexistem (MAX_ENEMIES_START -> MAX_ENEMIES)
//   4) quais tipos aparecem e com que frequência                    -> SPAWN_TABLE
export const RAMP_END = 1.7;          // fator ao atingir a meta de kills (dificuldade normal)
export const MAX_ENEMIES_START = 6;   // inimigos simultâneos no início da fase

// `from` = fração do progresso a partir da qual a linha vale. Pesos relativos.
export const SPAWN_TABLE = [
  { from: 0.00, weights: { soldier: 70, tank: 30, twinTank: 0 } },
  { from: 0.25, weights: { soldier: 55, tank: 30, twinTank: 15 } },
  { from: 0.50, weights: { soldier: 45, tank: 30, twinTank: 25 } },
  { from: 0.80, weights: { soldier: 35, tank: 30, twinTank: 35 } },
];

/** Progresso da fase, de 0 a 1. */
export function killProgress(kills, target) {
  return target > 0 ? Math.max(0, Math.min(1, kills / target)) : 0;
}

/**
 * Fator de agressividade (1.0 -> RAMP_END). `intensity` vem do preset de dificuldade
 * (waveSpeedScale: fácil 0.7, normal 1.0, difícil 1.35).
 */
export function killRampFactor(kills, target, intensity = 1) {
  return 1 + (RAMP_END - 1) * killProgress(kills, target) * intensity;
}

/** Pesos de spawn vigentes para um dado progresso. */
export function spawnWeights(progress) {
  let row = SPAWN_TABLE[0];
  for (const r of SPAWN_TABLE) if (progress >= r.from) row = r;
  return row.weights;
}

// ── Fases do boss ────────────────────────────────────────────────────
// A fase vigente é a última cujo `hpBelow` >= fração de HP restante.
//   aimedEvery   = frames entre tiros mirados no jogador
//   fanEvery     = frames entre leques (0 = sem leque); fanShots = tiros por leque
//   missileEvery = frames entre salvas de míssil teleguiado (0 = sem); missiles = mísseis por salva
export const BOSS_PHASES = [
  { hpBelow: 1.00, aimedEvery: 42, fanEvery: 0,   fanShots: 0, missileEvery: 0,   missiles: 0 },
  { hpBelow: 0.66, aimedEvery: 48, fanEvery: 100, fanShots: 3, missileEvery: 170, missiles: 1 },
  { hpBelow: 0.33, aimedEvery: 34, fanEvery: 80,  fanShots: 5, missileEvery: 120, missiles: 2 },
];
export const BOSS_FAN_SPREAD = 0.15;   // rad entre tiros vizinhos do leque

// Míssil inimigo (mesmos valores do lançador original, removido do roster)
export const BOSS_MISSILE = { speed: 3.1, turnRate: 0.022, seekerT: 70, wobble: 0.018, life: 220 };
