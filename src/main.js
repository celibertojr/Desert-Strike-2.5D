/**
 * Desert Strike - Ponto de entrada.
 * Cria a instância do Game, configura os inputs e inicia o loop.
 */

import { IS_TOUCH } from './config.js';
import { Game } from './core/Game.js';
import { setupInput, screenToCanvas } from './core/Input.js';
import { isMuted, playIntroMusic, toggleMute } from './core/Audio.js';

// Marca o body para CSS condicional (mostra controles touch)
if (IS_TOUCH) document.body.classList.add('touch-mode');

const canvas = document.getElementById('c');
const game = new Game(canvas);

// Conecta inputs globais ao game
setupInput(canvas, {
  onPause: () => game.pause(),
  onResume: () => game.handleEscape(),
  onIntroClick: (x, y) => game.handleIntroClick(x, y),
  getGameState: () => game.getGameState()
});

// Hover da tela inicial e do mapa (apenas desktop)
canvas.addEventListener('mousemove', e => {
  const st = game.getGameState();
  if (st !== 'intro' && st !== 'map') return;
  const p = screenToCanvas(canvas, e.clientX, e.clientY);
  game.updateIntroHover(p.x, p.y);
});

// Botão de pause do mobile
const pauseBtn = document.getElementById('pause-btn');
pauseBtn.addEventListener('click', e => {
  e.stopPropagation();
  if (game.getGameState() === 'playing') game.pause();
});
pauseBtn.addEventListener('touchstart', e => {
  e.preventDefault();
  e.stopPropagation();
  if (game.getGameState() === 'playing') game.pause();
}, { passive: false });

const muteBtn = document.getElementById('mute-btn');
const syncMuteButton = () => {
  const muted = isMuted();
  muteBtn.textContent = muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  muteBtn.title = muted ? 'Ativar som' : 'Desligar som';
};

const handleMuteToggle = e => {
  e.preventDefault();
  e.stopPropagation();
  toggleMute();
  syncMuteButton();
};

muteBtn.addEventListener('click', handleMuteToggle);
muteBtn.addEventListener('touchstart', handleMuteToggle, { passive: false });
syncMuteButton();

const unlockIntroAudio = () => {
  if (game.getGameState() === 'intro') playIntroMusic();
};
window.addEventListener('pointerdown', unlockIntroAudio, { passive: true });
window.addEventListener('keydown', unlockIntroAudio);

// Bora jogar!
game.run();

// Expõe globalmente para facilitar debug no console
window.game = game;
