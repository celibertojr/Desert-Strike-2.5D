/**
 * Classe Game — orquestra o loop principal, estado e update/render.
 *
 * Estados possíveis (gameState):
 *   - 'intro':   tela inicial
 *   - 'map':     seleção de missão
 *   - 'playing': jogo em andamento
 *   - 'paused':  jogo pausado
 *   - 'over':    tela de game over
 *   - 'won':     missão concluída
 */

import {
  W, H, IS_TOUCH,
  PLAYER_MAX_HP, PLAYER_LIVES, RESPAWN_INVINCIBILITY,
  HSPD, ACC_RATE, DEC_RATE, MIN_SPEED, CRUISE_SPEED,
  SCROLL_MAX, PLAYER_SCREEN_TOP, PLAYER_SCREEN_BOTTOM,
  HP_PACK_SPAWN_MIN, HP_PACK_SPAWN_MAX, HP_PACK_HP,
  ARMAMENT_PACK_SPAWN_MIN, ARMAMENT_PACK_SPAWN_MAX, MAX_WEAPON_LEVEL,
  SCORE_TANK, SCORE_TWIN_TANK, SCORE_SOLDIER, SCORE_BOSS_TANK, WAVE_KILLS,
  DAMAGE_SOLDIER_BULLET, DAMAGE_TANK_BULLET, DAMAGE_MISSILE,
  PHASE_1_KILL_TARGET, BOSS_TANK_HP, BOSS_TANK_SIZE_SCALE,
  WING_MISSILE_DAMAGE, GUIDED_MISSILE_DAMAGE,
  BOSS_PHASES, BOSS_FAN_SPREAD, BOSS_MISSILE, killRampFactor,
  waveScaleFactor, DIFFICULTY_PRESETS
} from '../config.js';

import { keys, joyState, btnState, clearInputs } from './Input.js';
import { playShot, playBoom, playMissile, playIntroMusic, stopIntroMusic } from './Audio.js';

import { drawTerrain } from '../systems/Terrain.js';

import { drawStaticObjects } from '../systems/StaticObjects.js';
import { trySpawn, createTank, createTwinTank, createSoldier } from '../systems/Spawner.js';
import { acquireBullet, releaseBullet, resetBulletPool } from '../systems/Pool.js';

import { drawHealthPack } from '../entities/HealthPack.js';
import { drawArmamentPack } from '../entities/ArmamentPack.js';
import { drawHostage } from '../entities/Hostage.js';
import { drawPlane } from '../entities/Plane.js';
import { drawSoldier, drawPixelSoldier } from '../entities/Soldier.js';
import { drawBullet } from '../entities/Bullet.js';
import {
  createExplosion, updateExplosion, drawExplosion
} from '../entities/Explosion.js';

import {
  updateLivesUI, updateHUD, showRespawnMsg,
  showHUD, hideHUD, fillGameOverStats, fillPauseStats,
  fillMissionCompleteStats, setDifficultyDisplay
} from '../ui/HUD.js';
import {
  setupModalButtons, showPauseMenu, hideAllModals,
  showGameOver, showMissionComplete,
  drawPausedOverlay, isConfirmOpen, cancelMainMenu
} from '../ui/PauseMenu.js';
import {
  drawIntro, setBtnHover, isInsideStartBtn,
  getSelectedDifficulty, checkDifficultyClick, updateDifficultyHover
} from '../ui/IntroScreen.js';
import {
  drawMap, handleMapClick, updateMapHover, progress, saveProgress
} from '../ui/MapScreen.js';

const ENTITY_SPRITE_CONFIG = {
  soldier: {
    url: `${new URL('../entities/pixel-art/soldier-walk-a.png', import.meta.url).href}?v=20260420-soldier-walk-a-3`,
    altUrl: `${new URL('../entities/pixel-art/soldier-walk-b.png', import.meta.url).href}?v=20260420-soldier-walk-b`,
    width: 42,
    height: 42
  },
  tank: {
    url: `${new URL('../entities/pixel-art/default-tank.png', import.meta.url).href}?v=20260420-tank-original`,
    baseUrl: `${new URL('../entities/pixel-art/tank1_base_prepped.png', import.meta.url).href}?v=20260420-tank1-base-clean`,
    turretUrl: `${new URL('../entities/pixel-art/tank1_turret_prepped.png', import.meta.url).href}?v=20260420-tank1-turret-clean`,
    width: 92,
    height: 92
  },
  twinTank: {
    url: `${new URL('../entities/pixel-art/tank2_base_prepped.png', import.meta.url).href}?v=20260420-tank2-base`,
    baseUrl: `${new URL('../entities/pixel-art/tank2_base_prepped.png', import.meta.url).href}?v=20260420-tank2-base`,
    turretUrl: `${new URL('../entities/pixel-art/tank2_turret_prepped.png', import.meta.url).href}?v=20260420-tank2-turret`,
    width: 96,
    height: 96
  },
  healthPack: {
    url: new URL('../entities/pixel-art/health-pack.png', import.meta.url).href,
    width: 44,
    height: 44
  },
  armamentPack: {
    url: new URL('../entities/pixel-art/armament-pack.png', import.meta.url).href,
    width: 44,
    height: 44
  },
  hostage: {
    url: `${new URL('../entities/pixel-art/hostage.png', import.meta.url).href}?v=20260706d`,
    altUrl: `${new URL('../entities/pixel-art/hostage_wave.png', import.meta.url).href}?v=20260706d`,
    width: 42,
    height: 42
  }
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = null;
    this.gameState = 'intro';
    this.lastT = 0;
    this.raf = null;
    // Respeita a preferência do sistema: sem screen shake para quem pediu menos movimento
    try { this._reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch { this._reduceMotion = false; }

    // Bind para usar como callback
    this.loop = this.loop.bind(this);

    this._setupModalCallbacks();
    this._loadEntitySprites();
    // Nao chamar playIntroMusic() aqui: a autoplay policy bloqueia sem gesto
    // do usuario. O unlockIntroAudio em main.js dispara no primeiro pointerdown/keydown.
  }

  _setupModalCallbacks() {
    setupModalButtons({
      onResume: () => this.resume(),
      onToMainMenu: () => this.goToMainMenu(),
      onReplay: () => this.start(this.phaseKey ?? 'saara')
    });
  }

  /** Inicia uma nova partida (reseta todo o estado) */
  start(phaseKey = 'saara') {
    // Lê dificuldade antes de criar o estado (usada em _nextHpPackInterval etc.)
    this.phaseKey = phaseKey;
    this.difficultyKey = getSelectedDifficulty();
    const diff = DIFFICULTY_PRESETS[this.difficultyKey];
    const now = performance.now();

    resetBulletPool();
    stopIntroMusic();
    hideAllModals();
    showHUD();
    setDifficultyDisplay(diff.label);
    document.getElementById('pause-btn').style.display = IS_TOUCH ? 'block' : 'none';
    document.getElementById('respawn-msg').style.display = 'none';

    this.gameState = 'playing';
    this.state = {
      score: 0, kills: 0, wave: 1,
      difficulty: this.difficultyKey,
      difficultyLabel: diff.label,
      camY: 500, scrollSpeed: 1.5,
      lives: PLAYER_LIVES,
      player: {
        wx: 350, wy: 9999,
        vx: 0, vy: 0,
        lean: 0, hp: PLAYER_MAX_HP,
        speed: 0.3, thrust: 0,
        screenY: this._getPlayerScreenYForSpeed(0.3),
        weaponLevel: 0,
        shootT: 0, auxShootT: 0, heavyShootT: 0,
        blinkT: 0, flash: 0, hitFlash: 0
      },
      bullets: [],
      enemies: [],
      hpPacks: [],
      armamentPacks: [],
      hostages: [],
      exps: [],
      lastSpawn: now,
      spawnInterval: 1000,
      lastHpPackSpawn: now,
      hpPackSpawnInterval: this._nextHpPackInterval(),
      lastArmamentPackSpawn: now,
      armamentPackSpawnInterval: this._nextArmamentPackInterval(),
      phase: {
        key: phaseKey,
        label: 'SAARA',
        killTarget: PHASE_1_KILL_TARGET,
        bossSpawned: false,
        bossDefeated: false,
        rescueAvailable: false,
        complete: false
      },
      shake: 0,   // intensidade atual do screen shake (px)
      ramp: 1,    // fator de agressividade por kills (ver killRampFactor)
      tick: 0,
      over: false
    };

    // Alinha a posicao do jogador ao mundo antes de posicionar os inimigos iniciais.
    this.state.player.wy = this.state.camY + this.state.player.screenY;

    // Inimigos iniciais
    for (let i = 0; i < 2; i++) {
      this.state.enemies.push(createSoldier(160 + i * 280, this.state.player.wy - 280));
    }
    this.state.enemies.push(createTank(350, this.state.player.wy - 480));

    updateLivesUI(this.state.lives);
    this.canvas.focus();
  }

  /** Pausa o jogo (chamado via ESC ou botão) */
  pause() {
    if (this.gameState !== 'playing' || this.state.over) return;
    this._pausedAt = performance.now();
    this.gameState = 'paused';
    clearInputs();
    fillPauseStats(this.state);
    showPauseMenu();
  }

  /** Retoma o jogo após pausa */
  resume() {
    // Os timers de spawn usam performance.now() (relógio real, não pausa).
    // Desloca-os pelo tempo parado para não nascer inimigo/pickup de uma vez ao retomar.
    if (this._pausedAt && this.state) {
      const paused = performance.now() - this._pausedAt;
      this.state.lastSpawn += paused;
      this.state.lastHpPackSpawn += paused;
      this.state.lastArmamentPackSpawn += paused;
    }
    this._pausedAt = 0;
    hideAllModals();
    this.gameState = 'playing';
    this.canvas.focus();
  }

  /** Volta ao mapa de seleção de missões */
  goToMainMenu() {
    hideAllModals();
    hideHUD();
    document.getElementById('pause-btn').style.display = 'none';
    document.getElementById('respawn-msg').style.display = 'none';
    this.gameState = 'map';
    this.state = null;
    playIntroMusic();
  }

  /** Handler para tecla ESC — comportamento depende do estado atual */
  handleEscape() {
    if (this.gameState === 'playing') {
      this.pause();
    } else if (this.gameState === 'paused') {
      if (isConfirmOpen()) cancelMainMenu();
      else this.resume();
    }
  }

  /** Handler para clique — funciona na intro e no mapa */
  handleIntroClick(x, y) {
    if (this.gameState === 'map') {
      const phaseKey = handleMapClick(x, y);
      if (phaseKey) this.start(phaseKey);
      return;
    }
    // Intro: seleção de dificuldade ou ir para o mapa
    if (checkDifficultyClick(x, y)) return;
    if (isInsideStartBtn(x, y)) {
      this.gameState = 'map';
    }
  }

  /** Atualiza hover — funciona na intro e no mapa */
  updateIntroHover(x, y) {
    if (this.gameState === 'map') {
      const hasHover = updateMapHover(x, y);
      this.canvas.style.cursor = hasHover ? 'pointer' : 'default';
      return;
    }
    updateDifficultyHover(x, y);
    setBtnHover(isInsideStartBtn(x, y));
    this.canvas.style.cursor = isInsideStartBtn(x, y) ? 'pointer' : 'default';
  }

  /** Retorna o estado atual (usado pelos handlers de input) */
  getGameState() {
    return this.gameState;
  }

  _loadEntitySprites() {
    this.entitySprites = {};
    for (const [key, cfg] of Object.entries(ENTITY_SPRITE_CONFIG)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = cfg.url;
      const entry = { img, ...cfg };
      if (cfg.altUrl) {
        const altImg = new Image();
        altImg.decoding = 'async';
        altImg.src = cfg.altUrl;
        entry.altImg = altImg;
      }
      if (cfg.baseUrl) {
        const baseImg = new Image();
        baseImg.decoding = 'async';
        baseImg.src = cfg.baseUrl;
        entry.baseImg = baseImg;
      }
      if (cfg.turretUrl) {
        const turretImg = new Image();
        turretImg.decoding = 'async';
        turretImg.src = cfg.turretUrl;
        entry.turretImg = turretImg;
      }
      this.entitySprites[key] = entry;
    }
  }

  _getEntitySprite(key) {
    const sprite = this.entitySprites?.[key];
    if (!sprite) return null;
    if (!sprite.img.complete || !sprite.img.naturalWidth) return null;
    return sprite;
  }

  _drawEntitySprite(key, x, y, opts = {}) {
    const sprite = this._getEntitySprite(key);
    if (!sprite) return false;

    const {
      width = sprite.width,
      height = sprite.height,
      rotation = 0,
      yOffset = 0
    } = opts;

    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y + yOffset);
    if (rotation) ctx.rotate(rotation);
    ctx.drawImage(sprite.img, -width / 2, -height / 2, width, height);
    ctx.restore();
    return true;
  }

  _drawTankComposite(x, y, angle, sizeScale = 1) {
    const sprite = this.entitySprites?.tank;
    if (!sprite?.baseImg?.complete || !sprite.baseImg.naturalWidth) {
      return this._drawEntitySprite('tank', x, y - 2);
    }
    if (!sprite?.turretImg?.complete || !sprite.turretImg.naturalWidth) {
      return this._drawEntitySprite('tank', x, y - 2);
    }

    const ctx = this.ctx;
    const drawSize = 122 * sizeScale;
    const scale = drawSize / 256;
    const pivotX = 128 * scale;
    const pivotY = 96 * scale;
    const pivotScreenX = x;
    const pivotScreenY = y - 6;
    const drawX = pivotScreenX - pivotX;
    const drawY = pivotScreenY - pivotY;

    // e.angle convencao: 0 = aviao ao norte (cima da tela), cresce CW.
    // A imagem da torre tem o canhao apontando pro SUL na pose default,
    // entao somamos PI pra alinhar (canhao aponta onde e.angle manda).
    const turretAngle = angle + Math.PI;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite.baseImg, drawX, drawY, drawSize, drawSize);
    ctx.translate(pivotScreenX, pivotScreenY);
    ctx.rotate(turretAngle);
    ctx.drawImage(sprite.turretImg, -pivotX, -pivotY, drawSize, drawSize);
    ctx.restore();
    return true;
  }

  _drawTwinTankComposite(x, y, angle) {
    const sprite = this.entitySprites?.twinTank;
    if (!sprite?.baseImg?.complete || !sprite.baseImg.naturalWidth) return false;
    if (!sprite?.turretImg?.complete || !sprite.turretImg.naturalWidth) return false;

    const ctx = this.ctx;
    const drawSize = 128;
    const scale = drawSize / 256;
    const pivotX = 128 * scale;
    const pivotY = 100 * scale;
    const pivotScreenX = x;
    const pivotScreenY = y - 4;
    const drawX = pivotScreenX - pivotX;
    const drawY = pivotScreenY - pivotY;

    // Torre do tank2 tem os canhoes apontando pro SUL na pose default → + PI
    const turretAngle = angle + Math.PI;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite.baseImg, drawX, drawY, drawSize, drawSize);
    ctx.translate(pivotScreenX, pivotScreenY);
    ctx.rotate(turretAngle);
    ctx.drawImage(sprite.turretImg, -pivotX, -pivotY, drawSize, drawSize);
    ctx.restore();
    return true;
  }

  // ══════════════════════════════════════════════════════════════
  //  UPDATE (física e lógica de jogo)
  // ══════════════════════════════════════════════════════════════
  update(dt) {
    const s = this.state;
    const p = s.player;
    s.tick++;

    // Rampa de dificuldade por progresso da fase (kills / meta)
    const diffPreset = DIFFICULTY_PRESETS[this.difficultyKey ?? 'normal'];
    s.ramp = killRampFactor(s.kills, s.phase.killTarget, diffPreset.waveSpeedScale);

    // Screen shake decai exponencialmente
    s.shake *= Math.pow(0.86, dt);
    if (s.shake < 0.25) s.shake = 0;

    // Limpeza de balas inimigas pedida durante o loop de balas (ex.: boss morreu)
    if (s.pendingClearEnemyBullets) {
      this._clearEnemyBullets(s);
      s.pendingClearEnemyBullets = false;
    }

    this._updatePlayerSpeed(p, dt);
    this._updatePlayerPosition(p, s, dt);
    this._updatePlayerShoot(p, s, dt);
    this._updatePhaseProgress(s);
    this._trySpawnHpPack(s);
    this._trySpawnArmamentPack(s);

    if (!s.phase.bossSpawned && !s.phase.complete) {
      trySpawn(s);
    }
    this._updateHpPacks(s);
    this._updateArmamentPacks(s);
    this._updateHostages(s);
    if (s.phase.complete) return;
    this._cleanupOffscreenEnemies(s);
    this._cleanupOffscreenHpPacks(s);
    this._cleanupOffscreenArmamentPacks(s);

    this._updateEnemies(s, dt);
    this._updateBullets(s, dt);
    this._updateExplosions(s, dt);

    s.wave = 1 + Math.floor(s.kills * diffPreset.waveSpeedScale / WAVE_KILLS);
    updateHUD(s);
  }

  _updatePhaseProgress(s) {
    if (!s.phase.bossSpawned && s.kills >= s.phase.killTarget) {
      this._spawnBossTank(s);
    }
  }

  _updatePlayerSpeed(p, dt) {
    const upHeld = keys['ArrowUp'] || keys['w'] || keys['W'];
    const downHeld = keys['ArrowDown'] || keys['s'] || keys['S'];
    const joyUp = joyState.dy < -0.3;
    const joyDown = joyState.dy > 0.3;

    const ACC = ACC_RATE * dt;
    const DEC = DEC_RATE * dt;

    if (upHeld || joyUp) {
      p.speed = Math.min(1, p.speed + ACC);
    } else if (downHeld || joyDown) {
      p.speed = Math.max(MIN_SPEED, p.speed - DEC);
    } else {
      // Sem input: deriva suavemente para velocidade cruzeiro
      p.speed += (CRUISE_SPEED - p.speed) * 0.006 * dt;
    }

    // Chama da turbina: acima de 55% a velocidade
    const thrustTarget = p.speed > 0.55 ? (p.speed - 0.55) / 0.45 : 0;
    p.thrust += (thrustTarget - p.thrust) * 0.14;
  }

  _updatePlayerPosition(p, s, dt) {
    // Scroll proporcional à velocidade, com inércia
    const targetScroll = p.speed * SCROLL_MAX;
    s.scrollSpeed += (targetScroll - s.scrollSpeed) * 0.05 * dt;

    const scrollStep = s.scrollSpeed * dt;
    s.camY -= scrollStep;
    p.wy -= scrollStep;

    // Inimigos acoplados 50% à câmera: passam mais devagar quando jogador freia
    // Boss excluído: tem lockScreenY próprio
    for (const e of s.enemies) {
      if (e.type !== 'bossTank') e.wy -= scrollStep * 0.5;
    }

    // O piso de velocidade ainda leva o aviao ate o fundo util da tela.
    const targetScreenY = this._getPlayerScreenYForSpeed(p.speed);
    p.screenY += (targetScreenY - p.screenY) * 0.025 * dt;
    p.wy = s.camY + p.screenY;

    // Boss vivo: jogador não consegue ultrapassar o boss na tela
    if (s.phase.bossSpawned && !s.phase.bossDefeated) {
      const boss = s.enemies.find(e => e.type === 'bossTank');
      if (boss) {
        const bossScreenY = boss.wy - s.camY;
        const minPlayerScreenY = bossScreenY + 55;
        if (p.screenY < minPlayerScreenY) {
          p.screenY = minPlayerScreenY;
          p.wy = s.camY + p.screenY;
        }
      }
    }

    // Movimento horizontal
    let dx = 0;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) dx = -1;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) dx = 1;
    if (joyState.active) dx = joyState.dx;

    if (Math.abs(dx) > 0.1) {
      p.vx += (dx * HSPD - p.vx) * 0.13 * dt;
    } else {
      p.vx *= Math.pow(0.78, dt);
    }
    p.lean += (Math.max(-1, Math.min(1, p.vx / HSPD)) - p.lean) * 0.14 * dt;
    p.wx = Math.max(28, Math.min(W - 28, p.wx + p.vx * dt));
  }

  _updatePlayerShoot(p, s, dt) {
    if (p.shootT > 0) p.shootT -= dt;
    if (p.auxShootT > 0) p.auxShootT -= dt;
    if (p.heavyShootT > 0) p.heavyShootT -= dt;
    if (p.flash > 0) p.flash -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;

    const shootHeld = keys[' '] || btnState.shoot;
    if (shootHeld) {
      this._firePrimaryWeapons(p, s);
      this._fireAuxWeapons(p, s);
    }

    if (p.blinkT > 0) p.blinkT -= dt;
  }

  _firePrimaryWeapons(p, s) {
    let cadence = 6;
    let barrels = [{ x: 0, y: -26 }];

    if (p.weaponLevel === 1) {
      cadence = 5.5;
      barrels = [{ x: -16, y: -10 }, { x: 16, y: -10 }];
    } else if (p.weaponLevel === 2) {
      cadence = 3.2;
      barrels = [{ x: -16, y: -10 }, { x: 16, y: -10 }];
    } else if (p.weaponLevel === 3) {
      cadence = 2.8;
      barrels = [{ x: 0, y: -26 }];
    } else if (p.weaponLevel >= 4) {
      cadence = 2.7;
      barrels = [{ x: -16, y: -10 }, { x: 16, y: -10 }];
    }

    if (p.shootT > 0) return;
    p.shootT = cadence;
    p.flash = 4;
    playShot();

    for (const barrel of barrels) {
      s.bullets.push(acquireBullet({
        wx: p.wx + barrel.x,
        wy: p.wy + barrel.y,
        vx: p.vx * 0.18,
        vy: -11.5,
        life: 58,
        own: 'p'
      }));
    }
  }

  _fireAuxWeapons(p, s) {
    if (p.weaponLevel === 3) {
      if (p.auxShootT > 0) return;
      p.auxShootT = 32;
      s.bullets.push(this._createPlayerWingMissile(p, -18));
      s.bullets.push(this._createPlayerWingMissile(p, 18));
      playMissile('wing');
      return;
    }

    if (p.weaponLevel === 4 && p.heavyShootT <= 0) {
      p.heavyShootT = 80;
      s.bullets.push(acquireBullet({
        wx: p.wx,
        wy: p.wy + 10,
        vx: p.vx * 0.12,
        vy: -7.2,
        life: 46,
        own: 'p',
        heavyPlayerMissile: true,
        blastRadius: 125
      }));
      playMissile('heavy');
      return;
    }

    if (p.weaponLevel >= 5 && p.auxShootT <= 0) {
      const target = this._findNearestEnemy(s, p.wx, p.wy);
      if (!target) return;
      p.auxShootT = 42;
      s.bullets.push(this._createPlayerGuidedMissile(p, target));
      playMissile('guided');
    }
  }

  _createPlayerWingMissile(player, offsetX) {
    return acquireBullet({
      wx: player.wx + offsetX,
      wy: player.wy - 8,
      vx: player.vx * 0.1 + (offsetX < 0 ? -0.35 : 0.35),
      vy: -7.8,
      life: 48,
      own: 'p',
      playerMissile: true,
      damage: WING_MISSILE_DAMAGE
    });
  }

  _createPlayerGuidedMissile(player, target) {
    return acquireBullet({
      wx: player.wx,
      wy: player.wy - 2,
      vx: player.vx * 0.08,
      vy: -6.4,
      angle: 0,
      speed: 6.4,
      turnRate: 0.075,
      life: 85,
      own: 'p',
      playerMissile: true,
      damage: GUIDED_MISSILE_DAMAGE,
      guidedPlayerMissile: true,
      targetId: target
    });
  }

  _cleanupOffscreenEnemies(s) {
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      if (s.enemies[i].wy > s.camY + H * 1.6) {
        s.enemies.splice(i, 1);
      }
    }
  }

  _cleanupOffscreenHpPacks(s) {
    for (let i = s.hpPacks.length - 1; i >= 0; i--) {
      if (s.hpPacks[i].wy > s.camY + H * 1.7) {
        s.hpPacks.splice(i, 1);
      }
    }
  }

  _cleanupOffscreenArmamentPacks(s) {
    for (let i = s.armamentPacks.length - 1; i >= 0; i--) {
      if (s.armamentPacks[i].wy > s.camY + H * 1.7) {
        s.armamentPacks.splice(i, 1);
      }
    }
  }

  _updateEnemies(s, dt) {
    const p = s.player;
    for (const e of s.enemies) {
      const ex = p.wx - e.wx;
      const ey = p.wy - e.wy;
      const dist = Math.sqrt(ex * ex + ey * ey);

      e.shootT -= dt;
      e.moveT -= dt;
      if (e.blinkT > 0) e.blinkT -= dt;

      if (e.type === 'soldier') {
        this._updateSoldier(e, ex, ey, dist, dt, s);
      } else if (e.type === 'bossTank') {
        this._updateBossTank(e, ex, ey, dist, dt, s);
      } else if (e.type === 'twinTank') {
        this._updateTwinTank(e, ex, ey, dist, dt, s);
      } else {
        this._updateTank(e, ex, ey, dist, dt, s);
      }
    }
  }

  _updateHpPacks(s) {
    const p = s.player;
    for (let i = s.hpPacks.length - 1; i >= 0; i--) {
      const pack = s.hpPacks[i];
      if (p.hp < PLAYER_MAX_HP && Math.hypot(pack.wx - p.wx, pack.wy - p.wy) < 28) {
        p.hp = PLAYER_MAX_HP;
        s.hpPacks.splice(i, 1);
      }
    }
  }

  _updateArmamentPacks(s) {
    const p = s.player;
    for (let i = s.armamentPacks.length - 1; i >= 0; i--) {
      const pack = s.armamentPacks[i];
      if (Math.hypot(pack.wx - p.wx, pack.wy - p.wy) < 28) {
        p.weaponLevel = Math.min(MAX_WEAPON_LEVEL, p.weaponLevel + 1);
        s.armamentPacks.splice(i, 1);
      }
    }
  }

  _updateHostages(s) {
    const p = s.player;
    for (let i = s.hostages.length - 1; i >= 0; i--) {
      const hostage = s.hostages[i];
      hostage.wave = (hostage.wave || 0) + 0.08;
      // O refém é fixo no mundo e a câmera sobe; sem este limite ele podia sair
      // pela parte de baixo da tela e a fase ficava sem solução. Mantém-no
      // alcançável (o avião chega no máximo a 0.9*H de screenY).
      hostage.wy = Math.min(hostage.wy, s.camY + H - 60);
      if (Math.hypot(hostage.wx - p.wx, hostage.wy - p.wy) < 34) {
        s.hostages.splice(i, 1);
        s.phase.complete = true;
        this._completeMission();
      }
    }
  }

  _updateSoldier(e, ex, ey, dist, dt, s) {
    const wf = s.ramp ?? 1;
    // Velocidade de movimento cresce 50% do fator de wave
    const mv = 1 + (wf - 1) * 0.5;
    if (e.moveT <= 0) {
      e.moveT = 22 + Math.random() * 28;
      if (dist < 320) {
        e.vx = (ex > 0 ? 1 : -1) * (0.5 + Math.random() * 0.45) * mv;
        e.vy = ey / dist * 0.35 * mv;
      } else {
        e.vx = (Math.random() - 0.5) * 0.8 * mv;
        e.vy = (Math.random() - 0.5) * 0.35 * mv;
      }
    }
    e.wx += e.vx * dt;
    e.wy += e.vy * dt;
    e.dir = e.vx >= 0 ? 1 : -1;
    e.legPhase += 0.15 * dt * (Math.abs(e.vx) + 0.2);
    e.wx = Math.max(12, Math.min(W - 12, e.wx));

    if (e.shootT <= 0 && dist < 320) {
      // Cooldown de tiro reduz com a wave (divide pelo fator completo)
      e.shootT = (55 + Math.random() * 35) / wf;
      const ba = Math.atan2(ex, -ey);
      // Ponta do rifle: ~16px na direção de tiro
      const rifleLen = 16;
      s.bullets.push(acquireBullet({
        wx: e.wx + Math.sin(ba) * rifleLen,
        wy: e.wy - Math.cos(ba) * rifleLen,
        vx: Math.sin(ba) * 4.5 + (Math.random() - 0.5),
        vy: -Math.cos(ba) * 4.5 + (Math.random() - 0.5),
        life: 60, own: 'e'
      }));
    }
  }

  _updateTank(e, ex, ey, dist, dt, s) {
    e.angle = Math.atan2(ex, -ey);
    const wf = s.ramp ?? 1;
    const mv = 1 + (wf - 1) * 0.5;

    if (e.moveT <= 0) {
      e.moveT = 70 + Math.random() * 60;
      const sp = (dist < 300 ? 0.45 : 0.25) * mv;
      e.vx = Math.sin(e.angle) * sp;
      e.vy = -Math.cos(e.angle) * sp;
    }
    e.wx += e.vx * dt;
    e.wy += e.vy * dt;
    e.wx = Math.max(22, Math.min(W - 22, e.wx));

    if (e.shootT <= 0 && dist < 380) {
      e.shootT = (80 + Math.random() * 40) / wf;
      // Ponta do canhão: offset 62px na direção da torre (pivot y=96, tip ~y=225 na imagem 256×256, scale 122/256)
      const cannonLen = 62;
      s.bullets.push(acquireBullet({
        wx: e.wx + Math.sin(e.angle) * cannonLen,
        wy: e.wy - Math.cos(e.angle) * cannonLen,
        vx: Math.sin(e.angle) * 5.2,
        vy: -Math.cos(e.angle) * 5.2,
        life: 68, own: 'e', big: true
      }));
    }
  }

  _updateTwinTank(e, ex, ey, dist, dt, s) {
    e.angle = Math.atan2(ex, -ey);
    const wf = s.ramp ?? 1;
    const mv = 1 + (wf - 1) * 0.5;

    if (e.moveT <= 0) {
      e.moveT = 85 + Math.random() * 70;
      const sp = (dist < 320 ? 0.4 : 0.22) * mv;
      e.vx = Math.sin(e.angle) * sp;
      e.vy = -Math.cos(e.angle) * sp;
    }
    e.wx += e.vx * dt;
    e.wy += e.vy * dt;
    e.wx = Math.max(24, Math.min(W - 24, e.wx));

    if (e.shootT <= 0 && dist < 420) {
      e.shootT = (95 + Math.random() * 45) / wf;
      // Dois tiros, um de cada canhao. Offsets do meta (tank2_parts_meta.txt):
      // cannon_left=(-11, 105), cannon_right=(10, 105) relativos ao pivo (128,100)
      // em imagem 256x256; escalamos p/ drawSize=128 (scale=0.5).
      const drawSize = 128;
      const scale = drawSize / 256;
      // Rotacao da torre = angle + PI (mesma convencao do draw).
      const ta = e.angle + Math.PI;
      const cos = Math.cos(ta);
      const sin = Math.sin(ta);
      const cannons = [
        { ox: -11 * scale, oy: 105 * scale },
        { ox: 10 * scale, oy: 105 * scale }
      ];
      for (const c of cannons) {
        // Rotaciona o offset local pelo angulo da torre (cannon aponta p/ sul no default,
        // entao a ponta no mundo e o offset rotacionado somado ao centro do tanque).
        const rx = c.ox * cos - c.oy * sin;
        const ry = c.ox * sin + c.oy * cos;
        s.bullets.push(acquireBullet({
          wx: e.wx + rx,
          wy: e.wy + ry,
          vx: Math.sin(e.angle) * 5.4,
          vy: -Math.cos(e.angle) * 5.4,
          life: 70,
          own: 'e',
          big: true
        }));
      }
    }
  }

  _spawnBossTank(s) {
    s.phase.bossSpawned = true;
    s.enemies.length = 0;
    for (const bullet of s.bullets) {
      if (bullet.own === 'e') releaseBullet(bullet);
    }
    s.bullets = s.bullets.filter(bullet => bullet.own !== 'e');
    const spawnScreenY = 110;
    s.enemies.push({
      type: 'bossTank',
      wx: s.player.wx,
      wy: s.camY + spawnScreenY,
      hp: BOSS_TANK_HP,
      maxHp: BOSS_TANK_HP,
      angle: Math.PI,
      vx: 0,
      vy: 0,
      moveT: 0,
      shootT: 25,
      blinkT: 0,
      dir: 1,
      legPhase: 0,
      lockScreenY: spawnScreenY,
      sizeScale: BOSS_TANK_SIZE_SCALE,
      phaseIdx: 0,
      fanT: 0,
      missileT: 0
    });
  }

  _updateBossTank(e, ex, ey, dist, dt, s) {
    e.angle = Math.atan2(ex, -ey);

    const targetX = Math.max(90, Math.min(W - 90, s.player.wx));
    e.wx += (targetX - e.wx) * 0.035 * dt;

    const targetWy = s.camY + e.lockScreenY;
    e.wy += (targetWy - e.wy) * 0.14 * dt;

    // Fase atual = última cujo limiar de HP já foi cruzado
    const frac = e.hp / (e.maxHp ?? BOSS_TANK_HP);
    let idx = 0;
    for (let i = 0; i < BOSS_PHASES.length; i++) if (frac <= BOSS_PHASES[i].hpBelow) idx = i;
    if (idx > e.phaseIdx) this._enterBossPhase(e, idx, s);
    const ph = BOSS_PHASES[e.phaseIdx];

    // 1) Tiro mirado (todas as fases)
    if (e.shootT <= 0) {
      e.shootT = ph.aimedEvery;
      const cannonLen = 110;
      s.bullets.push(acquireBullet({
        wx: e.wx + Math.sin(e.angle) * cannonLen,
        wy: e.wy - Math.cos(e.angle) * cannonLen,
        vx: Math.sin(e.angle) * 5.8,
        vy: -Math.cos(e.angle) * 5.8,
        life: 82,
        own: 'e',
        big: true
      }));
    }

    // 2) Leque de tiros (fases 2 e 3)
    if (ph.fanEvery) {
      e.fanT -= dt;
      if (e.fanT <= 0) {
        e.fanT = ph.fanEvery;
        this._fireBossFan(e, s, ph.fanShots);
      }
    }

    // 3) Salva de mísseis teleguiados (fases 2 e 3) — abatíveis a tiro
    if (ph.missileEvery) {
      e.missileT -= dt;
      if (e.missileT <= 0) {
        e.missileT = ph.missileEvery;
        for (let k = 0; k < ph.missiles; k++) {
          this._fireBossMissile(e, s, (k - (ph.missiles - 1) / 2) * 0.55);
        }
        playMissile('enemy');
      }
    }
  }

  /** Transição de fase: respiro de ~1 s, flash, shake e limpeza das balas inimigas. */
  _enterBossPhase(e, idx, s) {
    e.phaseIdx = idx;
    e.blinkT = 30;     // flash prolongado = "power-up" visível
    e.shootT = 60;     // respiro antes do próximo ataque
    e.fanT = 70;
    e.missileT = 100;
    this._clearEnemyBullets(s);
    s.exps.push(createExplosion(e.wx, e.wy, true));
    this._addShake(8);
    playBoom();
  }

  /** Leque de `n` tiros grandes centrado na direção do jogador. */
  _fireBossFan(e, s, n) {
    const cannonLen = 100;
    for (let k = 0; k < n; k++) {
      const a = e.angle + (k - (n - 1) / 2) * BOSS_FAN_SPREAD;
      s.bullets.push(acquireBullet({
        wx: e.wx + Math.sin(a) * cannonLen,
        wy: e.wy - Math.cos(a) * cannonLen,
        vx: Math.sin(a) * 5.0,
        vy: -Math.cos(a) * 5.0,
        life: 80,
        own: 'e',
        big: true
      }));
    }
  }

  /** Míssil teleguiado do boss — mesma física do míssil do lançador antigo (_updateMissile). */
  _fireBossMissile(e, s, angleOffset) {
    const a = e.angle + angleOffset;
    const m = BOSS_MISSILE;
    s.bullets.push(acquireBullet({
      wx: e.wx + Math.sin(a) * 70,
      wy: e.wy - Math.cos(a) * 70,
      vx: Math.sin(a) * m.speed,
      vy: -Math.cos(a) * m.speed,
      angle: a,
      speed: m.speed,
      turnRate: m.turnRate,
      seekerT: m.seekerT,
      wobble: (Math.random() * 2 - 1) * m.wobble,
      life: m.life,
      own: 'e',
      missile: true
    }));
  }

  /** Remove todas as balas e mísseis inimigos (não chamar de dentro do loop de balas). */
  _clearEnemyBullets(s) {
    for (const b of s.bullets) { if (b.own === 'e') releaseBullet(b); }
    s.bullets = s.bullets.filter(b => b.own !== 'e');
  }

  _updateBullets(s, dt) {
    const p = s.player;
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      const b = s.bullets[i];
      if (b.guidedPlayerMissile) this._updatePlayerGuidedMissile(b, s, dt);
      if (b.missile) this._updateMissile(b, p, dt);
      b.wx += b.vx * dt;
      b.wy += b.vy * dt;
      b.life -= dt;

      // Fora da tela ou expirou
      if (b.life <= 0 || b.wx < -10 || b.wx > W + 10 || b.wy < s.camY - 40 || b.wy > s.camY + H + 80) {
        if (b.heavyPlayerMissile) {
          this._detonateHeavyMissile(b, s);
        }
        if (b.missile) {
          s.exps.push(createExplosion(b.wx, b.wy, false));
        }
        this._removeBulletAt(s, i, b);
        continue;
      }

      if (b.own === 'p') {
        for (let j = s.hpPacks.length - 1; j >= 0; j--) {
          const pack = s.hpPacks[j];
          if (Math.hypot(b.wx - pack.wx, b.wy - pack.wy) < 20) {
            pack.hp--;
            this._removeBulletAt(s, i, b);
            if (pack.hp <= 0) {
              s.exps.push(createExplosion(pack.wx, pack.wy, false));
              s.hpPacks.splice(j, 1);
            }
            break;
          }
        }
        if (s.bullets[i] !== b) continue;

        for (let j = s.armamentPacks.length - 1; j >= 0; j--) {
          const pack = s.armamentPacks[j];
          if (Math.hypot(b.wx - pack.wx, b.wy - pack.wy) < 20) {
            pack.hp--;
            this._removeBulletAt(s, i, b);
            if (pack.hp <= 0) {
              s.exps.push(createExplosion(pack.wx, pack.wy, false));
              s.armamentPacks.splice(j, 1);
            }
            break;
          }
        }
      }
      if (s.bullets[i] !== b) continue;

      if (b.own === 'p') {
        // Bala do jogador × míssil inimigo: dá para abater o míssil a tiro (+50 pts).
        // O míssil só é marcado (life=0) e some na própria iteração, com explosão.
        let shotDown = false;
        for (const m of s.bullets) {
          if (m.own === 'e' && m.missile && !m.shotDown &&
              Math.hypot(b.wx - m.wx, b.wy - m.wy) < 16) {
            m.shotDown = true;
            m.life = 0;
            s.score += 50;
            this._addShake(2);
            shotDown = true;
            break;
          }
        }
        if (shotDown) {
          if (b.heavyPlayerMissile) this._detonateHeavyMissile(b, s);
          this._removeBulletAt(s, i, b);
          continue;
        }

        // Colisão bala-do-jogador × inimigo
        for (let j = s.enemies.length - 1; j >= 0; j--) {
          const e = s.enemies[j];
          const r = this._getEnemyRadius(e);
          if (Math.hypot(b.wx - e.wx, b.wy - e.wy) < r) {
            if (b.heavyPlayerMissile) {
              this._detonateHeavyMissile(b, s);
              this._removeBulletAt(s, i, b);
              break;
            }
            e.hp -= b.damage ?? 1;
            e.blinkT = 10;
            this._removeBulletAt(s, i, b);
            if (e.hp <= 0) {
              s.exps.push(createExplosion(e.wx, e.wy, e.type !== 'soldier'));
              if (e.type === 'tank' || e.type === 'twinTank') this._addShake(3);
              s.score += this._getEnemyScore(e);
              if (e.type !== 'bossTank') {
                s.kills++;
              }
              if (e.type === 'bossTank') {
                s.phase.bossDefeated = true;
                s.phase.rescueAvailable = true;
                this._spawnHostageRescue(s, e.wx, e.wy);
              }
              s.enemies.splice(j, 1);
            }
            break;
          }
        }
      } else {
        // Colisão bala-inimiga × jogador
        const hitRadius = b.missile ? 28 : 24;
        if (Math.hypot(b.wx - p.wx, b.wy - p.wy) < hitRadius) {
          if (this.difficultyKey === 'god') {
            // God mode: bala some sem causar dano
            this._removeBulletAt(s, i, b);
            continue;
          }
          if (p.blinkT <= 0) {
            const dmgScale = DIFFICULTY_PRESETS[this.difficultyKey ?? 'normal'].damageScale;
            const rawDmg = b.missile ? DAMAGE_MISSILE : (b.big ? DAMAGE_TANK_BULLET : DAMAGE_SOLDIER_BULLET);
            p.hp -= rawDmg * dmgScale;
            p.weaponLevel = Math.max(0, p.weaponLevel - 1);
            p.blinkT = 30;
            p.hitFlash = 7;
            this._addShake(b.missile ? 9 : 5);
            this._removeBulletAt(s, i, b);
            s.exps.push(createExplosion(b.wx, b.wy, !!b.missile));

            if (p.hp <= 0) {
              this._handlePlayerDeath();
              break;
            }
          }
        }
      }
    }
  }

  _updateMissile(b, player, dt) {
    const targetAngle = Math.atan2(player.wx - b.wx, -(player.wy - b.wy));
    let delta = targetAngle - b.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;

    if (b.seekerT > 0) {
      b.seekerT -= dt;
    }

    const lockLost = Math.abs(delta) > 0.75;
    if (b.seekerT > 0 && !lockLost) {
      const steer = Math.max(-b.turnRate * dt, Math.min(b.turnRate * dt, delta));
      b.angle += steer;
    } else {
      b.angle += (b.wobble || 0) * dt;
    }

    b.speed = Math.min(4.1, b.speed + 0.012 * dt);
    b.vx = Math.sin(b.angle) * b.speed;
    b.vy = -Math.cos(b.angle) * b.speed;
  }

  _updatePlayerGuidedMissile(b, s, dt) {
    let target = this._findNearestEnemy(s, b.wx, b.wy);
    if (!target) return;

    const targetAngle = Math.atan2(target.wx - b.wx, -(target.wy - b.wy));
    let delta = targetAngle - b.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;

    const steer = Math.max(-b.turnRate * dt, Math.min(b.turnRate * dt, delta));
    b.angle += steer;
    b.speed = Math.min(7.2, b.speed + 0.02 * dt);
    b.vx = Math.sin(b.angle) * b.speed;
    b.vy = -Math.cos(b.angle) * b.speed;
  }

  _detonateHeavyMissile(b, s) {
    s.exps.push(createExplosion(b.wx, b.wy, true));
    this._addShake(6);
    playBoom();
    for (let j = s.enemies.length - 1; j >= 0; j--) {
      const enemy = s.enemies[j];
      if (Math.hypot(enemy.wx - b.wx, enemy.wy - b.wy) <= (b.blastRadius || 125)) {
        if (enemy.type === 'bossTank') {
          enemy.hp -= 3;
          enemy.blinkT = 12;
          if (enemy.hp > 0) continue;
          s.phase.bossDefeated = true;
          s.phase.rescueAvailable = true;
          this._spawnHostageRescue(s, enemy.wx, enemy.wy);
        }
        s.exps.push(createExplosion(enemy.wx, enemy.wy, enemy.type !== 'soldier'));
        s.score += this._getEnemyScore(enemy);
        if (enemy.type !== 'bossTank') {
          s.kills++;
        }
        s.enemies.splice(j, 1);
      }
    }
  }

  _spawnHostageRescue(s, wx, wy) {
    // Chamado de dentro do loop de balas: a limpeza fica pendente p/ o próximo update
    s.pendingClearEnemyBullets = true;
    this._addShake(14);
    playBoom();
    s.hostages = [{
      wx,
      wy: s.camY + 150,
      wave: 0
    }];
  }

  _removeBulletAt(state, index, bullet) {
    if (state.bullets[index] !== bullet) return false;
    releaseBullet(bullet);
    state.bullets.splice(index, 1);
    return true;
  }

  _handlePlayerDeath() {
    const s = this.state;
    const p = s.player;

    s.exps.push(createExplosion(p.wx, p.wy, true));
    playBoom();
    this._addShake(12);
    s.lives--;
    updateLivesUI(s.lives);

    if (s.lives <= 0) {
      s.over = true;
    } else {
      this._respawnPlayer();
    }
  }

  _completeMission() {
    const s = this.state;
    if (!progress.completed.includes(s.phase.key)) {
      progress.completed.push(s.phase.key);
      saveProgress(); // persiste em localStorage — sobrevive ao reload
    }
    fillMissionCompleteStats(s);
    hideHUD();
    document.getElementById('pause-btn').style.display = 'none';
    this.gameState = 'won';
    showMissionComplete();
  }

  _respawnPlayer() {
    const s = this.state;
    const p = s.player;
    p.hp = PLAYER_MAX_HP;
    p.speed = 0.3;
    p.thrust = 0;
    p.vx = 0;
    p.vy = 0;
    p.blinkT = RESPAWN_INVINCIBILITY;
    p.screenY = this._getPlayerScreenYForSpeed(p.speed);
    p.wy = s.camY + p.screenY;
    p.wx = 350;
    // Remove balas inimigas para dar um respiro ao jogador
    for (const b of s.bullets) { if (b.own === 'e') releaseBullet(b); }
    s.bullets = s.bullets.filter(b => b.own !== 'e');
    showRespawnMsg(s.lives);
  }

  _getPlayerScreenYForSpeed(speed) {
    const normalizedSpeed = Math.max(0, Math.min(1, (speed - MIN_SPEED) / (1 - MIN_SPEED)));
    const screenRange = PLAYER_SCREEN_BOTTOM - PLAYER_SCREEN_TOP;
    return H * (PLAYER_SCREEN_BOTTOM - normalizedSpeed * screenRange);
  }

  _updateExplosions(s, dt) {
    for (let i = s.exps.length - 1; i >= 0; i--) {
      if (!updateExplosion(s.exps[i], dt)) {
        s.exps.splice(i, 1);
      }
    }
  }

  _trySpawnHpPack(s) {
    if (s.phase.bossSpawned || s.phase.complete) return;
    const now = performance.now();
    if (now - s.lastHpPackSpawn < s.hpPackSpawnInterval) return;
    if (s.hpPacks.length >= 1) return;

    const margin = 70;
    const wx = margin + Math.random() * (W - margin * 2);
    const wy = s.camY - 560 - Math.random() * 260;
    s.hpPacks.push({ wx, wy, hp: 1 });
    s.lastHpPackSpawn = now;
    s.hpPackSpawnInterval = this._nextHpPackInterval();
  }

  _nextHpPackInterval() {
    const scale = DIFFICULTY_PRESETS[this.difficultyKey ?? 'normal'].pickupScale;
    return (HP_PACK_SPAWN_MIN + Math.random() * (HP_PACK_SPAWN_MAX - HP_PACK_SPAWN_MIN)) * scale;
  }

  _trySpawnArmamentPack(s) {
    if (s.phase.bossSpawned || s.phase.complete) return;
    const now = performance.now();
    if (now - s.lastArmamentPackSpawn < s.armamentPackSpawnInterval) return;
    if (s.armamentPacks.length >= 1) return;
    if (s.player.weaponLevel >= MAX_WEAPON_LEVEL) return;

    const margin = 70;
    const wx = margin + Math.random() * (W - margin * 2);
    const wy = s.camY - 620 - Math.random() * 260;
    s.armamentPacks.push({ wx, wy, hp: 1 });
    s.lastArmamentPackSpawn = now;
    s.armamentPackSpawnInterval = this._nextArmamentPackInterval();
  }

  _nextArmamentPackInterval() {
    const scale = DIFFICULTY_PRESETS[this.difficultyKey ?? 'normal'].pickupScale;
    return (ARMAMENT_PACK_SPAWN_MIN + Math.random() * (ARMAMENT_PACK_SPAWN_MAX - ARMAMENT_PACK_SPAWN_MIN)) * scale;
  }

  // ══════════════════════════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════════════════════════
  render() {
    const s = this.state;
    const ctx = this.ctx;
    const camY = s.camY;

    // Screen shake: translada e amplia levemente (zoom ~ shake/H) para as bordas
    // nunca mostrarem o fundo da página. Só em jogo ativo (não na pausa).
    const shake = (this.gameState === 'playing' && s.shake > 0) ? s.shake : 0;
    ctx.save();
    if (shake) {
      const k = 1 + (shake * 2) / Math.min(W, H);
      ctx.translate(W / 2 + (Math.random() * 2 - 1) * shake, H / 2 + (Math.random() * 2 - 1) * shake);
      ctx.scale(k, k);
      ctx.translate(-W / 2, -H / 2);
    }

    drawTerrain(ctx, camY);
    drawStaticObjects(ctx, camY);

    // Inimigos ordenados por Y (quem está mais atrás é desenhado primeiro)
    const sorted = [...s.enemies].sort((a, b) => a.wy - b.wy);
    for (const e of sorted) {
      const sx = e.wx;
      const sy = e.wy - camY;
      if (sy < -90 || sy > H + 90) continue;
      const fadeAlpha = this._edgeFadeAlpha(sy, 60, 70);
      if (fadeAlpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fadeAlpha;
      this._drawEnemyFlashed(e, sx, sy);

      // Barra de HP do tanque
      if (e.type === 'tank' || e.type === 'twinTank' || e.type === 'bossTank') {
        const maxHp = e.type === 'bossTank' ? (e.maxHp ?? BOSS_TANK_HP) : (e.type === 'twinTank' ? 5 : 3);
        const barWidth = e.type === 'bossTank' ? 88 : 34;
        const barX = sx - barWidth / 2;
        const barY = e.type === 'bossTank' ? sy - 86 : sy - 46;
        if (e.hp < maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.5)';
          ctx.fillRect(barX, barY, barWidth, 6);
          ctx.fillStyle = e.type === 'bossTank' ? '#f66' : (e.type === 'twinTank' ? '#fd7' : '#4f4');
          ctx.fillRect(barX, barY, barWidth * (e.hp / maxHp), 6);
          if (e.type === 'bossTank') {
            // Marcas dos limiares de fase (66% / 33%)
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            for (const ph of BOSS_PHASES.slice(1)) ctx.fillRect(barX + barWidth * ph.hpBelow - 1, barY - 1, 2, 8);
          }
        }
      }
      ctx.restore();
    }

    // Balas
    for (const b of s.bullets) drawBullet(ctx, b, camY);

    // Pickups de vida
    for (const pack of s.hpPacks) {
      const sy = pack.wy - camY;
      if (sy < -80 || sy > H + 80) continue;
      const fadeAlpha = this._edgeFadeAlpha(sy, 60, 70);
      if (fadeAlpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fadeAlpha;
      if (!this._drawEntitySprite('healthPack', pack.wx, sy)) {
        drawHealthPack(ctx, pack.wx, sy);
      }
      ctx.restore();
    }

    // Pickups de armamento
    for (const pack of s.armamentPacks) {
      const sy = pack.wy - camY;
      if (sy < -80 || sy > H + 80) continue;
      const fadeAlpha = this._edgeFadeAlpha(sy, 60, 70);
      if (fadeAlpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fadeAlpha;
      if (!this._drawEntitySprite('armamentPack', pack.wx, sy)) {
        drawArmamentPack(ctx, pack.wx, sy);
      }
      ctx.restore();
    }

    for (const hostage of s.hostages) {
      const sy = hostage.wy - camY;
      if (sy < -80 || sy > H + 80) continue;
      drawHostage(
        ctx,
        hostage.wx,
        sy,
        hostage.wave || 0,
        this._getEntitySprite('hostage')?.img,
        this._getEntitySprite('hostage')?.altImg
      );
    }

    // Explosões
    for (const e of s.exps) drawExplosion(ctx, e, camY);

    this._drawSpeedLines(s.player.speed);
    this._drawPhaseBanner(s);

    // Avião do jogador (pisca quando invencível)
    const p = s.player;
    const pBlink = p.blinkT > 0 && Math.floor(p.blinkT / 4) % 2 === 0;
    if (p.hitFlash > 0) {
      // Flash vermelho curto ao levar dano; a invencibilidade seguinte continua piscando
      this._drawTinted(
        () => drawPlane(this.ctx, p.wx, p.screenY, p.lean, p.flash > 0, p.thrust),
        p.wx, p.screenY, 'rgb(255,50,30)', 0.75, 200
      );
    } else if (!pBlink) {
      drawPlane(ctx, p.wx, p.screenY, p.lean, p.flash > 0, p.thrust);
    }

    ctx.restore(); // fecha o save() do screen shake
  }

  // ── Helpers de render: flash e shake ───────────────────────────────

  /** Soma intensidade ao shake (mantém o maior valor em vigor). */
  _addShake(mag) {
    if (this._reduceMotion || !this.state) return;
    this.state.shake = Math.max(this.state.shake || 0, mag);
  }

  /** Corpo do inimigo sem efeitos (usa this.ctx, que pode estar apontando p/ o buffer de flash). */
  _drawEnemyBody(e, sx, sy) {
    const ctx = this.ctx;
    if (e.type === 'bossTank') {
      this._drawTankComposite(sx, sy, e.angle, e.sizeScale ?? BOSS_TANK_SIZE_SCALE);
    } else if (e.type === 'tank') {
      this._drawTankComposite(sx, sy, e.angle);
    } else if (e.type === 'twinTank') {
      this._drawTwinTankComposite(sx, sy, e.angle);
    } else if (!drawPixelSoldier(
      ctx,
      this._getEntitySprite('soldier')?.img,
      this._getEntitySprite('soldier')?.altImg,
      sx, sy, e.dir, e.legPhase, false
    )) {
      drawSoldier(ctx, sx, sy, e.dir, e.legPhase, false);
    }
  }

  /** Desenha o inimigo; ao ser atingido, ele recebe um flash branco que decai (não some mais). */
  _drawEnemyFlashed(e, sx, sy) {
    if (!(e.blinkT > 0)) { this._drawEnemyBody(e, sx, sy); return; }
    const size = e.type === 'bossTank' ? 440 : (e.type === 'soldier' ? 128 : 256);
    const alpha = 0.55 * Math.min(1, e.blinkT / 10);
    this._drawTinted(() => this._drawEnemyBody(e, sx, sy), sx, sy, 'rgb(255,255,255)', alpha, size);
  }

  /**
   * Executa drawFn num buffer offscreen e pinta de `color` (alpha) apenas os pixels já
   * desenhados (source-atop) — assim o flash respeita a silhueta do sprite.
   * drawFn deve desenhar usando this.ctx (que é trocado temporariamente pelo buffer).
   */
  _drawTinted(drawFn, x, y, color, alpha, size = 256) {
    if (!this._tintCanvas) {
      this._tintCanvas = document.createElement('canvas');
      this._tintCanvas.width = this._tintCanvas.height = 440;
      this._tintCtx = this._tintCanvas.getContext('2d');
    }
    const main = this.ctx;
    const t = this._tintCtx;
    t.clearRect(0, 0, size, size);
    t.save();
    t.translate(size / 2 - x, size / 2 - y);   // (x,y) vira o centro do buffer
    this.ctx = t;
    try { drawFn(); } finally { this.ctx = main; }
    t.restore();
    t.globalCompositeOperation = 'source-atop';
    t.globalAlpha = alpha;
    t.fillStyle = color;
    t.fillRect(0, 0, size, size);
    t.globalAlpha = 1;
    t.globalCompositeOperation = 'source-over';
    main.drawImage(this._tintCanvas, 0, 0, size, size, x - size / 2, y - size / 2, size, size);
  }

  _drawSpeedLines(speed) {
    if (speed < 0.65) return;
    const intensity = (speed - 0.65) / 0.35;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = intensity * 0.18;
    ctx.strokeStyle = 'rgba(255,255,220,0.9)';
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * W;
      const len = 20 + Math.random() * 50 * intensity;
      ctx.lineWidth = 0.5 + Math.random() * 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + Math.random() * 6 - 3, len);
      ctx.stroke();
    }
    ctx.restore();
  }

  _getEnemyRadius(enemy) {
    if (enemy.type === 'bossTank') return 42;
    return enemy.type === 'soldier' ? 13 : 21;
  }

  _getEnemyScore(enemy) {
    if (enemy.type === 'bossTank') return SCORE_BOSS_TANK;
    if (enemy.type === 'twinTank') return SCORE_TWIN_TANK;
    if (enemy.type === 'tank') return SCORE_TANK;
    return SCORE_SOLDIER;
  }

  _drawPhaseBanner(s) {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px monospace';

    let text = `SAARA ${Math.min(s.kills, s.phase.killTarget)}/${s.phase.killTarget}`;
    let fill = 'rgba(255, 220, 120, 0.88)';

    if (s.phase.bossSpawned && !s.phase.bossDefeated) {
      const boss = s.enemies.find(en => en.type === 'bossTank');
      text = `SUPER TANQUE · FASE ${(boss?.phaseIdx ?? 0) + 1}/${BOSS_PHASES.length}`;
      fill = 'rgba(255, 120, 120, 0.95)';
    } else if (s.phase.rescueAvailable && !s.phase.complete) {
      text = 'RESGATE O PRISIONEIRO';
      fill = 'rgba(150, 255, 180, 0.95)';
    }

    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath();
    const bw = Math.max(192, ctx.measureText(text).width + 24);
    // Começa à direita dos corações do HUD (DOM): ele cresce com os dígitos da pontuação,
    // então a borda direita é lida do elemento e convertida para coordenadas do canvas
    let hudRight = 334;
    const livesEl = document.getElementById('lives');
    if (livesEl && livesEl.offsetParent) {
      const cr = this.canvas.getBoundingClientRect();
      hudRight = (livesEl.getBoundingClientRect().right - cr.left) * (W / cr.width) + 10;
    }
    const bx = Math.max(W / 2 - bw / 2, hudRight);
    ctx.roundRect(bx, 6, bw, 22, 5);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.fillText(text, bx + bw / 2, 21);
    ctx.restore();
  }

  _findNearestEnemy(s, wx, wy) {
    let best = null;
    let bestDist = Infinity;
    for (const enemy of s.enemies) {
      const dist = Math.hypot(enemy.wx - wx, enemy.wy - wy);
      if (dist < bestDist) {
        best = enemy;
        bestDist = dist;
      }
    }
    return best;
  }

  _edgeFadeAlpha(screenY, topFade, bottomFade) {
    if (screenY < -topFade || screenY > H + bottomFade) return 0;
    if (screenY < 0) return 1 + screenY / topFade;
    if (screenY > H) return 1 - (screenY - H) / bottomFade;
    return 1;
  }

  // ══════════════════════════════════════════════════════════════
  //  MAIN LOOP
  // ══════════════════════════════════════════════════════════════
  loop(ts) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    const dt = Math.min((ts - this.lastT) / 16.67, 3);
    this.lastT = ts;

    if (this.gameState === 'intro') {
      drawIntro(ctx, ts);
    } else if (this.gameState === 'map') {
      drawMap(ctx, ts);
    } else if (this.gameState === 'playing') {
      if (!this.state.over) {
        this.update(dt);
        this.render();
      } else {
        this.render();
        fillGameOverStats(this.state);
        showGameOver();
        hideHUD();
        document.getElementById('pause-btn').style.display = 'none';
        this.gameState = 'over';
      }
    } else if (this.gameState === 'paused') {
      this.render();
      drawPausedOverlay(ctx, W, H);
    } else if (this.gameState === 'won') {
      this.render();
    } else if (this.gameState === 'over') {
      this.render();
    }

    this.raf = requestAnimationFrame(this.loop);
  }

  /** Inicia o loop do jogo */
  run() {
    this.raf = requestAnimationFrame(this.loop);
  }
}
