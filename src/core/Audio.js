/**
 * Sons sintetizados via Web Audio API.
 * Sem arquivos externos - tudo gerado em tempo real.
 */

let audioCtx = null;
let muted = false;
let introAudio = null;

/** Retorna o AudioContext (lazy init) */
function getAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function getIntroAudio() {
  if (!introAudio) {
    introAudio = new Audio('./public/sounds/intro-war-horn-and-drums.mp3');
    introAudio.loop = true;
    introAudio.volume = 0.5;
    introAudio.preload = 'auto';
    introAudio.muted = muted;
  }
  return introAudio;
}

/** Força o resume do contexto (para desbloquear após interação) */
export function resumeAudio() {
  try { getAudio().resume(); } catch (e) {}
}

export function playIntroMusic() {
  const audio = getIntroAudio();
  audio.muted = muted;
  if (muted) return;
  const p = audio.play();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}

export function stopIntroMusic() {
  if (!introAudio) return;
  introAudio.pause();
  introAudio.currentTime = 0;
}

export function setMuted(nextMuted) {
  muted = !!nextMuted;
  if (introAudio) {
    introAudio.muted = muted;
    if (muted) introAudio.pause();
  }
}

export function toggleMute() {
  setMuted(!muted);
  if (!muted) playIntroMusic();
  return muted;
}

export function isMuted() {
  return muted;
}

/**
 * Som de tiro de metralhadora.
 * Composição: ruído branco + onda senoidal grave + crack agudo,
 * tudo com envelope exponencial de decaimento rápido.
 */
export function playShot() {
  if (muted) return;
  try {
    const ac = getAudio();
    const buf = ac.createBuffer(1, ac.sampleRate * 0.12, ac.sampleRate);
    const d = buf.getChannelData(0);

    for (let i = 0; i < d.length; i++) {
      const t = i / ac.sampleRate;
      d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 60)                // noise burst
           + Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 40)        // low thump
           + Math.sin(2 * Math.PI * 900 * t) * Math.exp(-t * 80) * 0.4; // crack agudo
    }

    const src = ac.createBufferSource();
    src.buffer = buf;

    const g = ac.createGain();
    g.gain.setValueAtTime(0.45, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);

    src.connect(g);
    g.connect(ac.destination);
    src.start();
    src.stop(ac.currentTime + 0.13);
  } catch (e) {}
}

/**
 * Som de explosão/destruição.
 * Ruído rosa + onda senoidal muito grave, com decaimento longo.
 */
export function playBoom() {
  if (muted) return;
  try {
    const ac = getAudio();
    const buf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = buf.getChannelData(0);

    for (let i = 0; i < d.length; i++) {
      const t = i / ac.sampleRate;
      d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 4) * 0.7
           + Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 3) * 0.8;
    }

    const src = ac.createBufferSource();
    src.buffer = buf;

    const g = ac.createGain();
    g.gain.setValueAtTime(0.6, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.6);

    src.connect(g);
    g.connect(ac.destination);
    src.start();
    src.stop(ac.currentTime + 0.6);
  } catch (e) {}
}
