/**
 * HUD — atualiza os elementos HTML com os dados do estado do jogo.
 * Não desenha nada no canvas, só manipula DOM.
 */

const WEAPON_NAMES = [
  'METRALHADORA',
  'ASAS DUPLAS',
  'ASAS RÁPIDAS',
  'MÍS. LATERAIS',
  'MÍS. PESADO',
  'MÍS. GUIADO'
];

let _lastWeaponLevel = -1;

function _initWeaponPips(total) {
  const container = document.getElementById('wpips');
  if (container.children.length === total) return;
  container.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const pip = document.createElement('div');
    pip.className = 'wpip';
    container.appendChild(pip);
  }
}

/**
 * Atualiza o display de vidas (3 corações).
 * @param {number} lives - Número atual de vidas (0..3)
 */
export function updateLivesUI(lives) {
  for (let i = 1; i <= 3; i++) {
    const h = document.getElementById('h' + i);
    if (lives >= i) h.classList.remove('lost');
    else h.classList.add('lost');
  }
}

/**
 * Atualiza todos os widgets do HUD.
 * @param {object} state - Estado do jogo
 */
export function updateHUD(state) {
  const p = state.player;
  const hpPct = Math.max(0, p.hp / 100);

  const hpFill = document.getElementById('hpfill');
  hpFill.style.width = (hpPct * 100) + '%';
  hpFill.style.background = hpPct > 0.5 ? '#4f4' : (hpPct > 0.25 ? '#fa0' : '#f44');

  document.getElementById('hptxt').textContent = Math.max(0, p.hp);
  document.getElementById('sc').textContent = state.score;
  document.getElementById('kl').textContent = state.kills;
  document.getElementById('wv').textContent = state.wave;
  document.getElementById('spdtxt').textContent = Math.round(p.speed * 100);

  const wl = p.weaponLevel;
  const total = WEAPON_NAMES.length;
  _initWeaponPips(total);

  if (wl !== _lastWeaponLevel) {
    document.getElementById('wname').textContent = WEAPON_NAMES[wl] ?? `NÍVEL ${wl}`;

    const pips = document.getElementById('wpips').children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('active', i <= wl);
    }

    if (_lastWeaponLevel >= 0) {
      const hud = document.getElementById('weapon-hud');
      const cls = wl > _lastWeaponLevel ? 'wflash-up' : 'wflash-down';
      hud.classList.remove('wflash-up', 'wflash-down');
      void hud.offsetWidth; // força reflow para reiniciar animação
      hud.classList.add(cls);
    }

    _lastWeaponLevel = wl;
  }
}

/**
 * Exibe mensagem temporária de respawn.
 * @param {number} lives - Vidas restantes
 */
export function showRespawnMsg(lives) {
  const el = document.getElementById('respawn-msg');
  el.innerHTML = `VIDAS: ${lives}<br><span style="font-size:14px;color:#f90">RETORNANDO AO COMBATE...</span>`;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 1400);
}

/** Mostra o HUD principal */
export function showHUD() {
  document.getElementById('hud').style.display = 'flex';
  document.getElementById('hpbar').style.display = 'block';
  document.getElementById('weapon-hud').style.display = 'block';
  _lastWeaponLevel = -1; // força atualização completa no primeiro frame
}

/** Esconde o HUD principal */
export function hideHUD() {
  document.getElementById('hud').style.display = 'none';
  document.getElementById('hpbar').style.display = 'none';
  document.getElementById('weapon-hud').style.display = 'none';
}

/**
 * Preenche o modal de Game Over com os stats finais.
 * @param {object} state - Estado do jogo no momento da morte
 */
export function fillGameOverStats(state) {
  document.getElementById('fs').textContent = state.score;
  document.getElementById('fk').textContent = state.kills;
  document.getElementById('fw').textContent = state.wave;
  document.getElementById('fdiff').textContent = state.difficultyLabel ?? 'NORMAL';
}

export function fillMissionCompleteStats(state) {
  document.getElementById('ws').textContent = state.score;
  document.getElementById('wk').textContent = state.kills;
  document.getElementById('ww').textContent = state.wave;
}

/**
 * Atualiza o indicador de dificuldade no HUD durante o jogo.
 * @param {string} label - Ex: 'FÁCIL', 'NORMAL', 'DIFÍCIL'
 */
export function setDifficultyDisplay(label) {
  const el = document.getElementById('difftag');
  if (el) el.textContent = label;
}

/**
 * Preenche o modal de pausa com o score atual.
 */
export function fillPauseStats(state) {
  document.getElementById('psc').textContent = state.score;
  document.getElementById('pkl').textContent = state.kills;
}
