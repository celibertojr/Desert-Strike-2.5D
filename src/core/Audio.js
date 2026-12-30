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

// ── Recursos compartilhados dos efeitos ───────────────────
let noiseBuf = null;   // 1 s de ruído branco, gerado uma vez e reaproveitado
let sfxBus   = null;   // compressor: evita clipping quando vários tiros se sobrepõem

/** Buffer de ruído branco (1 s) — reutilizado por todos os disparos. */
function getNoiseBuffer(ac) {
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/** Barramento de efeitos com compressor leve (soft-knee) antes da saída. */
function getSfxBus(ac) {
  if (!sfxBus) {
    sfxBus = ac.createDynamicsCompressor();
    sfxBus.threshold.value = -12;
    sfxBus.knee.value      = 12;
    sfxBus.ratio.value     = 4;
    sfxBus.attack.value    = 0.002;
    sfxBus.release.value   = 0.08;
    sfxBus.connect(ac.destination);
  }
  return sfxBus;
}

/** Curva de saturação suave (tanh) — dá "peso" ao transiente sem estourar. */
function makeSaturationCurve(amount = 3) {
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}
let satCurve = null;

/**
 * Monta um tiro de metralhadora no contexto `ac`, ligado em `dest`, começando em `when`.
 * Exportado para permitir renderização offline (testes / preview em WAV).
 *
 * Anatomia do som (o que faz "parecer tiro"):
 *  1. CRACK   — ruído passa-banda ~2,5 kHz com ataque instantâneo e decaimento de ~25 ms
 *               (a onda de choque do projétil / estalo do cano).
 *  2. THUMP   — senoide com sweep exponencial de pitch 220 Hz → 45 Hz em ~70 ms
 *               (a pressão grave da detonação; é o "corpo" que faltava).
 *  3. CAUDA   — ruído passa-baixa (~900 Hz) decaindo em ~140 ms
 *               (reverberação curta / gás saindo do cano).
 *  4. Saturação tanh no conjunto e leve variação aleatória de pitch/ganho por disparo,
 *     para que a rajada não soe como o mesmo sample repetido.
 */
export function buildShot(ac, dest, when = ac.currentTime) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const noise = getNoiseBuffer(ac);
  if (!satCurve) satCurve = makeSaturationCurve(3);

  // Saída do tiro: saturação → ganho geral → destino
  const shaper = ac.createWaveShaper();
  shaper.curve = satCurve;
  shaper.oversample = '2x';
  const out = ac.createGain();
  out.gain.value = rnd(0.55, 0.7);
  shaper.connect(out);
  out.connect(dest);

  // 1) CRACK — ruído passa-banda, envelope muito curto
  const crackSrc = ac.createBufferSource();
  crackSrc.buffer = noise;
  crackSrc.playbackRate.value = rnd(0.9, 1.1);
  const crackBp = ac.createBiquadFilter();
  crackBp.type = 'bandpass';
  crackBp.frequency.value = rnd(2200, 3000);
  crackBp.Q.value = 0.8;
  const crackEnv = ac.createGain();
  crackEnv.gain.setValueAtTime(0, when);
  crackEnv.gain.linearRampToValueAtTime(1.0, when + 0.002);       // ataque 2 ms
  crackEnv.gain.exponentialRampToValueAtTime(0.001, when + 0.03); // decai em ~30 ms
  crackSrc.connect(crackBp); crackBp.connect(crackEnv); crackEnv.connect(shaper);
  crackSrc.start(when); crackSrc.stop(when + 0.05);

  // 2) THUMP — senoide com sweep de pitch para baixo (tipo bumbo curto)
  const thump = ac.createOscillator();
  thump.type = 'sine';
  const f0 = rnd(200, 240);
  thump.frequency.setValueAtTime(f0, when);
  thump.frequency.exponentialRampToValueAtTime(45, when + 0.07);
  const thumpEnv = ac.createGain();
  thumpEnv.gain.setValueAtTime(0, when);
  thumpEnv.gain.linearRampToValueAtTime(0.9, when + 0.003);
  thumpEnv.gain.exponentialRampToValueAtTime(0.001, when + 0.11);
  thump.connect(thumpEnv); thumpEnv.connect(shaper);
  thump.start(when); thump.stop(when + 0.12);

  // 3) CAUDA — ruído passa-baixa, decaimento mais longo e baixo volume
  const tailSrc = ac.createBufferSource();
  tailSrc.buffer = noise;
  tailSrc.playbackRate.value = rnd(0.8, 1.0);
  const tailLp = ac.createBiquadFilter();
  tailLp.type = 'lowpass';
  tailLp.frequency.setValueAtTime(1800, when);
  tailLp.frequency.exponentialRampToValueAtTime(400, when + 0.14); // vai "fechando"
  const tailEnv = ac.createGain();
  tailEnv.gain.setValueAtTime(0, when);
  tailEnv.gain.linearRampToValueAtTime(0.35, when + 0.004);
  tailEnv.gain.exponentialRampToValueAtTime(0.001, when + 0.15);
  tailSrc.connect(tailLp); tailLp.connect(tailEnv); tailEnv.connect(shaper);
  tailSrc.start(when); tailSrc.stop(when + 0.16);

  // Libera os nós ao terminar (evita acúmulo em rajadas longas)
  tailSrc.onended = () => { try { out.disconnect(); shaper.disconnect(); } catch (e) {} };
}

/** Som de tiro de metralhadora do avião. */
export function playShot() {
  if (muted) return;
  try {
    const ac = getAudio();
    buildShot(ac, getSfxBus(ac), ac.currentTime);
  } catch (e) {}
}

/**
 * Perfis dos sons de míssil.
 *   f0 -> f1 : varredura do filtro passa-banda (agudo -> grave = míssil "se afastando")
 *   thump    : frequência inicial da ignição (cai para ~40 Hz)
 *   warn     : dois bipes curtos de alerta (só míssil inimigo: avisa o jogador)
 */
const MISSILE_SFX = {
  wing:   { dur: 0.45, f0: 2200, f1: 700, q: 1.1, gain: 0.45, thump: 150 },
  guided: { dur: 0.55, f0: 2800, f1: 900, q: 1.4, gain: 0.45, thump: 120 },
  heavy:  { dur: 0.85, f0: 1100, f1: 180, q: 0.9, gain: 0.70, thump: 80 },
  enemy:  { dur: 0.70, f0: 1600, f1: 380, q: 1.2, gain: 0.50, thump: 95, warn: true },
};

/**
 * Monta um lançamento de míssil no contexto `ac`, ligado a `dest`, começando em `when`.
 * Exportado para renderização offline (testes). Anatomia:
 *  1. WHOOSH — ruído passa-banda cuja frequência central varre de f0 até f1 (efeito Doppler
 *              simplificado), com ataque de 40 ms e decaimento exponencial.
 *  2. THUMP  — senoide grave (ignição do motor), pitch caindo para ~40 Hz em 120 ms.
 *  3. WARN   — (míssil inimigo) dois bipes quadrados de 1,3 kHz.
 */
export function buildMissile(ac, dest, kind = 'wing', when = ac.currentTime) {
  const c = MISSILE_SFX[kind] ?? MISSILE_SFX.wing;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const out = ac.createGain();
  out.gain.value = c.gain * rnd(0.9, 1.0);
  out.connect(dest);

  // 1) WHOOSH
  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);
  src.playbackRate.value = rnd(0.9, 1.1);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = c.q;
  bp.frequency.setValueAtTime(c.f0, when);
  bp.frequency.exponentialRampToValueAtTime(c.f1, when + c.dur);
  const env = ac.createGain();
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(1, when + 0.04);
  env.gain.exponentialRampToValueAtTime(0.001, when + c.dur);
  src.connect(bp); bp.connect(env); env.connect(out);
  src.start(when); src.stop(when + c.dur + 0.05);

  // 2) THUMP de ignição
  const th = ac.createOscillator();
  th.type = 'sine';
  th.frequency.setValueAtTime(c.thump * rnd(0.95, 1.05), when);
  th.frequency.exponentialRampToValueAtTime(40, when + 0.12);
  const thEnv = ac.createGain();
  thEnv.gain.setValueAtTime(0, when);
  thEnv.gain.linearRampToValueAtTime(0.8, when + 0.003);
  thEnv.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
  th.connect(thEnv); thEnv.connect(out);
  th.start(when); th.stop(when + 0.18);

  // 3) Bipes de alerta (míssil inimigo)
  if (c.warn) {
    for (const off of [0, 0.09]) {
      const b = ac.createOscillator();
      b.type = 'square';
      b.frequency.value = 1320;
      const bEnv = ac.createGain();
      bEnv.gain.setValueAtTime(0, when + off);
      bEnv.gain.linearRampToValueAtTime(0.06, when + off + 0.005);
      bEnv.gain.linearRampToValueAtTime(0, when + off + 0.06);
      b.connect(bEnv); bEnv.connect(out);
      b.start(when + off); b.stop(when + off + 0.07);
    }
  }

  src.onended = () => { try { out.disconnect(); } catch (e) {} };
}

/** Som de lançamento de míssil: 'wing' | 'guided' | 'heavy' | 'enemy'. */
export function playMissile(kind = 'wing') {
  if (muted) return;
  try {
    const ac = getAudio();
    buildMissile(ac, getSfxBus(ac), kind, ac.currentTime);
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
