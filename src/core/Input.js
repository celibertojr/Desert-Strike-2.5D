/**
 * Gerencia inputs de teclado, joystick virtual e botão FIRE.
 * Expõe objetos `keys`, `joyState` e `btnState` que são mutados
 * pelos handlers de eventos — outros módulos apenas leem.
 */

import { W, H, IS_TOUCH } from '../config.js';
import { resumeAudio } from './Audio.js';

/** Estado do teclado: keys['ArrowLeft'] = true/false */
export const keys = {};

/** Estado do joystick virtual (-1..+1 em cada eixo) */
export const joyState = { active: false, dx: 0, dy: 0 };

/** Estado do botão FIRE (true enquanto pressionado) */
export const btnState = { shoot: false };

/**
 * Inicializa todos os listeners de input.
 * @param {HTMLCanvasElement} canvas
 * @param {object} callbacks - { onPause, onResume, onIntroClick, getGameState }
 */
export function setupInput(canvas, callbacks) {
  const { onPause, onResume, onIntroClick, getGameState } = callbacks;

  // ── Teclado ──────────────────────────────────────
  window.addEventListener('keydown', e => {
    // ESC pausa/retoma
    if (e.key === 'Escape') {
      e.preventDefault();
      const state = getGameState();
      if (state === 'playing') onPause();
      else if (state === 'paused') onResume();
      return;
    }

    // Previne scroll da página com setas/espaço
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    keys[e.key] = true;
    if (getGameState() === 'playing') resumeAudio();
  });

  window.addEventListener('keyup', e => {
    keys[e.key] = false;
  });

  // ── Mouse (tela inicial e mapa) ──────────────────
  canvas.addEventListener('click', e => {
    canvas.focus();
    const st = getGameState();
    if (st === 'intro' || st === 'map') {
      const p = screenToCanvas(canvas, e.clientX, e.clientY);
      onIntroClick(p.x, p.y);
    }
  });

  canvas.addEventListener('touchstart', e => {
    const st = getGameState();
    if (st !== 'intro' && st !== 'map') return;
    e.preventDefault();
    const t = e.touches[0];
    const p = screenToCanvas(canvas, t.clientX, t.clientY);
    onIntroClick(p.x, p.y);
  }, { passive: false });

  // ── Joystick virtual ─────────────────────────────
  if (IS_TOUCH) setupJoystick(getGameState);

  // ── Botão FIRE ───────────────────────────────────
  if (IS_TOUCH) setupShootButton(getGameState);
}

/**
 * Converte coordenadas da tela para coordenadas internas do canvas.
 * Necessário porque o canvas escala com CSS.
 */
export function screenToCanvas(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) * W / r.width,
    y: (clientY - r.top) * H / r.height
  };
}

/** Configura o joystick virtual (multi-touch aware) */
function setupJoystick(getGameState) {
  const joyBase = document.getElementById('joy-base');
  const joyStick = document.getElementById('joy-stick');
  let joyTouchId = null;

  function updateJoy(clientX, clientY) {
    const r = joyBase.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxR = r.width / 2 - 10;

    let fx = dx, fy = dy;
    if (dist > maxR) {
      fx = dx / dist * maxR;
      fy = dy / dist * maxR;
    }

    joyStick.style.transform = `translate(calc(-50% + ${fx}px), calc(-50% + ${fy}px))`;

    const nx = Math.max(-1, Math.min(1, fx / maxR));
    const ny = Math.max(-1, Math.min(1, fy / maxR));
    // Zona morta central de 15% para evitar drift
    joyState.dx = Math.abs(nx) < 0.15 ? 0 : nx;
    joyState.dy = Math.abs(ny) < 0.15 ? 0 : ny;
  }

  function releaseJoystick() {
    joyTouchId = null;
    joyState.active = false;
    joyState.dx = 0;
    joyState.dy = 0;
    joyStick.style.transform = 'translate(-50%, -50%)';
  }

  joyBase.addEventListener('touchstart', e => {
    e.preventDefault();
    if (getGameState() !== 'playing') return;
    if (joyTouchId !== null) return;
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    joyState.active = true;
    updateJoy(t.clientX, t.clientY);
    resumeAudio();
  }, { passive: false });

  document.addEventListener('touchmove', e => {
    if (joyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        updateJoy(t.clientX, t.clientY);
        break;
      }
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        releaseJoystick();
        break;
      }
    }
  });

  document.addEventListener('touchcancel', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        releaseJoystick();
        break;
      }
    }
  });
}

/** Configura o botão FIRE */
function setupShootButton(getGameState) {
  const btn = document.getElementById('btn-shoot');

  btn.addEventListener('touchstart', e => {
    e.preventDefault();
    if (getGameState() !== 'playing') return;
    btnState.shoot = true;
    btn.classList.add('btn-pressed');
    resumeAudio();
  }, { passive: false });

  btn.addEventListener('touchend', e => {
    e.preventDefault();
    btnState.shoot = false;
    btn.classList.remove('btn-pressed');
  }, { passive: false });

  btn.addEventListener('touchcancel', () => {
    btnState.shoot = false;
    btn.classList.remove('btn-pressed');
  });
}

/** Limpa todos os inputs — útil ao pausar o jogo */
export function clearInputs() {
  for (const k in keys) delete keys[k];
  joyState.active = false;
  joyState.dx = 0;
  joyState.dy = 0;
  btnState.shoot = false;
}
