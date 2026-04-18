/**
 * HUD — atualiza os elementos HTML com os dados do estado do jogo.
 * Não desenha nada no canvas, só manipula DOM.
 */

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
}

/** Esconde o HUD principal */
export function hideHUD() {
  document.getElementById('hud').style.display = 'none';
  document.getElementById('hpbar').style.display = 'none';
}

/**
 * Preenche o modal de Game Over com os stats finais.
 * @param {object} state - Estado do jogo no momento da morte
 */
export function fillGameOverStats(state) {
  document.getElementById('fs').textContent = state.score;
  document.getElementById('fk').textContent = state.kills;
  document.getElementById('fw').textContent = state.wave;
}

/**
 * Preenche o modal de pausa com o score atual.
 */
export function fillPauseStats(state) {
  document.getElementById('psc').textContent = state.score;
  document.getElementById('pkl').textContent = state.kills;
}
