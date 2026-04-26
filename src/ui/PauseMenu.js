/**
 * Menu de pausa e modais de confirmação/game over.
 * Gerencia a exibição e os event handlers dos botões.
 */

/**
 * Configura os handlers dos botões dos modais.
 * @param {object} callbacks - { onResume, onToMainMenu, onReplay }
 */
export function setupModalButtons(callbacks) {
  const { onResume, onToMainMenu, onReplay } = callbacks;

  // Modal de pausa
  document.getElementById('btn-resume').addEventListener('click', onResume);
  document.getElementById('btn-to-menu').addEventListener('click', showConfirmMainMenu);

  // Modal de confirmação
  document.getElementById('btn-confirm-menu').addEventListener('click', onToMainMenu);
  document.getElementById('btn-cancel-menu').addEventListener('click', cancelMainMenu);

  // Modal de Game Over
  document.getElementById('btn-replay').addEventListener('click', onReplay);
  document.getElementById('btn-over-menu').addEventListener('click', onToMainMenu);

  // Modal de missão concluída
  document.getElementById('btn-win-replay').addEventListener('click', onReplay);
  document.getElementById('btn-win-menu').addEventListener('click', onToMainMenu);
}

export function showPauseMenu() {
  document.getElementById('pause-modal').style.display = 'block';
}

export function hidePauseMenu() {
  document.getElementById('pause-modal').style.display = 'none';
}

export function showConfirmMainMenu() {
  document.getElementById('pause-modal').style.display = 'none';
  document.getElementById('confirm-modal').style.display = 'block';
}

export function cancelMainMenu() {
  document.getElementById('confirm-modal').style.display = 'none';
  document.getElementById('pause-modal').style.display = 'block';
}

export function hideConfirmModal() {
  document.getElementById('confirm-modal').style.display = 'none';
}

export function showGameOver() {
  document.getElementById('over').style.display = 'block';
}

export function hideGameOver() {
  document.getElementById('over').style.display = 'none';
}

export function showMissionComplete() {
  document.getElementById('win').style.display = 'block';
}

export function hideMissionComplete() {
  document.getElementById('win').style.display = 'none';
}

export function hideAllModals() {
  hidePauseMenu();
  hideConfirmModal();
  hideGameOver();
  hideMissionComplete();
}

/** True se o modal de confirmação está aberto */
export function isConfirmOpen() {
  return document.getElementById('confirm-modal').style.display === 'block';
}

/**
 * Desenha o overlay escurecido sobre o canvas durante a pausa.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W
 * @param {number} H
 */
export function drawPausedOverlay(ctx, W, H) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
