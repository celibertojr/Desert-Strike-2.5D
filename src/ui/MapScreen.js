/**
 * Tela de seleção de missão — mapa-múndi tático.
 * Usa dados reais do Natural Earth 110m (src/data/worldLand.js).
 */

import { W, H } from '../config.js';
import { WORLD_LAND } from '../data/worldLand.js';

const toX = lon => (lon + 180) / 360 * W;
const toY = lat => (90  - lat) / 180 * H;

// ── Paleta ───────────────────────────────────────────────
const C = {
  land:    '#1a3610',
  border:  '#264f14',
  grid:    'rgba(30,70,30,0.12)',
  equator: 'rgba(60,160,80,0.40)',
  tropic:  'rgba(180,120,20,0.25)',
  polar:   'rgba(80,140,180,0.20)',
};

const SPECIAL_LATS = [
  { lat:  66.5, color: C.polar,   w: 0.6 },
  { lat:  23.5, color: C.tropic,  w: 0.7 },
  { lat:   0,   color: C.equator, w: 1.2 },
  { lat: -23.5, color: C.tropic,  w: 0.7 },
  { lat: -66.5, color: C.polar,   w: 0.6 },
];

// ── Fases ─────────────────────────────────────────────────
// `available: false` marca fases planejadas mas ainda não implementadas.
// Elas aparecem no mapa como "EM BREVE" e não podem ser selecionadas.
export const PHASES = [
  { key:'saara',     name:'SAARA',     full:'Deserto do Saara',     region:'Norte da África', lon:15,   lat:23,  available: true  },
  { key:'atacama',   name:'ATACAMA',   full:'Deserto do Atacama',   region:'Chile',            lon:-69,  lat:-24, available: false },
  { key:'patagonia', name:'PATAGÔNIA', full:'Deserto da Patagônia', region:'Argentina',        lon:-63,  lat:-44, available: false },
  { key:'mojave',    name:'MOJAVE',    full:'Deserto de Mojave',    region:'EUA',              lon:-116, lat:35,  available: false },
];
for (const p of PHASES) {
  p.sx = Math.round(toX(p.lon));
  p.sy = Math.round(toY(p.lat));
}

// ── Progresso (persistido em localStorage) ────────────────
const PROGRESS_KEY = 'desertStrike.progress.v1';

/** Lê o progresso salvo; devolve lista vazia se não houver ou se o storage falhar. */
function _loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    const valid = new Set(PHASES.map(p => p.key));
    return Array.isArray(data.completed) ? data.completed.filter(k => valid.has(k)) : [];
  } catch {
    return []; // storage indisponível (modo privado, file://, etc.)
  }
}

export const progress = { completed: _loadProgress() };

/** Grava o progresso atual. Silencioso se o storage não estiver disponível. */
export function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completed: progress.completed }));
  } catch { /* sem persistência — segue em memória */ }
}

/** Apaga o progresso salvo (útil para testes: `resetProgress()` no console). */
export function resetProgress() {
  progress.completed.length = 0;
  try { localStorage.removeItem(PROGRESS_KEY); } catch { /* ignora */ }
}

const _ui = { hovered: null };
const STAR_R = 13;

function _completed(p) { return progress.completed.includes(p.key); }
function _unlocked(p)  {
  const i = PHASES.indexOf(p);
  return i === 0 || progress.completed.includes(PHASES[i-1].key);
}
/** Fase que pode ser jogada: desbloqueada, implementada (concluída ou não — permite rejogar). */
function _playable(p) { return _unlocked(p) && p.available !== false; }
/** Fase "ativa" = próxima a ser jogada (destaque pulsante). */
function _active(p) { return _playable(p) && !_completed(p); }
function _near(x,y,p) { return Math.hypot(x-p.sx, y-p.sy) < STAR_R+10; }

export function updateMapHover(x, y) {
  _ui.hovered = PHASES.find(p => _near(x,y,p)) ?? null;
  return _ui.hovered !== null && _playable(_ui.hovered);
}
export function handleMapClick(x, y) {
  for (const p of PHASES) if (_playable(p) && _near(x,y,p)) return p.key;
  return null;
}

// ── Render principal ──────────────────────────────────────
export function drawMap(ctx, ts) {
  _drawOcean(ctx);
  _drawGraticule(ctx);
  _drawLand(ctx);
  _drawMissionPath(ctx);
  _drawStars(ctx, ts);
  _drawTitle(ctx);
  _drawPhaseCount(ctx);
  _drawVignette(ctx);
  if (_ui.hovered) _drawTooltip(ctx, _ui.hovered);
}

function _drawOcean(ctx) {
  const g = ctx.createRadialGradient(W*0.5, H*0.5, 0, W*0.5, H*0.5, W*0.65);
  g.addColorStop(0,   '#0c1e35');
  g.addColorStop(0.6, '#081628');
  g.addColorStop(1,   '#040c18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function _drawGraticule(ctx) {
  ctx.save();
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 0.4;
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = toX(lon);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let lat = -90; lat <= 90; lat += 30) {
    const y = toY(lat);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (const { lat, color, w } of SPECIAL_LATS) {
    const y = toY(lat);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();
}

function _drawLand(ctx) {
  ctx.save();
  ctx.fillStyle   = C.land;
  ctx.strokeStyle = C.border;
  ctx.lineWidth   = 0.6;

  for (const ring of WORLD_LAND) {
    if (ring.length < 3) continue;
    ctx.beginPath();
    ctx.moveTo(toX(ring[0][0]), toY(ring[0][1]));
    for (let i = 1; i < ring.length; i++) {
      ctx.lineTo(toX(ring[i][0]), toY(ring[i][1]));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function _drawMissionPath(ctx) {
  ctx.save();
  ctx.setLineDash([5,5]);
  ctx.strokeStyle = 'rgba(200,160,0,0.30)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  PHASES.forEach((p,i) => i===0 ? ctx.moveTo(p.sx,p.sy) : ctx.lineTo(p.sx,p.sy));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function _drawStars(ctx, ts) {
  for (const p of PHASES) {
    const done   = _completed(p);
    const active = _active(p);
    const hov    = _ui.hovered === p;
    const idx    = PHASES.indexOf(p);

    if (done) {
      const r = hov ? STAR_R*1.25 : STAR_R;
      _glow(ctx, p.sx, p.sy, r*2.5, 'rgba(255,248,150,0.22)');
      _star(ctx, p.sx, p.sy, r, '#fff8a0', 'rgba(255,240,100,0.8)', 1.0);
    } else if (active) {
      const pulse = 0.55 + 0.45 * Math.sin(ts * 0.0038);
      const r     = hov ? STAR_R*1.35 : STAR_R;
      const a     = hov ? 1.0 : pulse;
      _glow(ctx, p.sx, p.sy, r*2.8, `rgba(255,200,0,${(pulse*0.32).toFixed(2)})`);
      _star(ctx, p.sx, p.sy, r, '#ffd700', 'rgba(255,220,80,0.8)', a);
    } else {
      _star(ctx, p.sx, p.sy, STAR_R*0.7, '#1a1a1a', 'rgba(50,50,50,0.6)', 0.55);
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = done ? '#fff8a0' : (active ? '#ffd700' : 'rgba(150,150,150,0.55)');
    ctx.fillText(`F${idx+1}`, p.sx, p.sy - STAR_R - 4);
    ctx.font = 'bold 9px monospace';
    ctx.fillText(p.name, p.sx, p.sy + STAR_R + 13);
    if (p.available === false) {
      // Fase ainda não implementada nesta versão
      ctx.font = '8px monospace';
      ctx.fillStyle = 'rgba(160,160,160,0.55)';
      ctx.fillText('EM BREVE', p.sx, p.sy + STAR_R + 23);
    }
    ctx.restore();
  }
}

function _glow(ctx, cx, cy, r, color) {
  const g = ctx.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0, color); g.addColorStop(1, 'transparent');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function _star(ctx, cx, cy, r, fill, stroke, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a  = i * Math.PI/5 - Math.PI/2;
    const ri = i%2===0 ? r : r*0.42;
    i===0 ? ctx.moveTo(cx+Math.cos(a)*ri, cy+Math.sin(a)*ri)
           : ctx.lineTo(cx+Math.cos(a)*ri, cy+Math.sin(a)*ri);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

function _drawTitle(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('DESERT STRIKE', W/2+2, 38);
  const tg = ctx.createLinearGradient(W/2-140,0,W/2+140,0);
  tg.addColorStop(0,'#f90'); tg.addColorStop(0.5,'#ffe066'); tg.addColorStop(1,'#f90');
  ctx.fillStyle = tg;
  ctx.fillText('DESERT STRIKE', W/2, 36);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(140,200,140,0.65)';
  ctx.fillText('SELECIONE UMA MISSÃO', W/2, 54);
  ctx.restore();
}

function _drawPhaseCount(ctx) {
  const avail = PHASES.filter(p => p.available !== false).length;
  const done  = progress.completed.filter(k => PHASES.some(p => p.key === k && p.available !== false)).length;
  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(140,190,140,0.5)';
  ctx.fillText(`${done}/${avail} MISSÕES CONCLUÍDAS`, W-8, H-8);
  if (avail < PHASES.length) {
    ctx.fillStyle = 'rgba(140,190,140,0.35)';
    ctx.fillText('MAIS MISSÕES EM BREVE', W-8, H-20);
  }
  ctx.restore();
}

function _drawVignette(ctx) {
  const g = ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,W*0.72);
  g.addColorStop(0,'transparent'); g.addColorStop(1,'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function _drawTooltip(ctx, p) {
  const tw=175, th=44;
  let tx = Math.max(4, Math.min(W-tw-4, p.sx-tw/2));
  let ty = Math.max(4, p.sy-STAR_R-th-10);
  ctx.save();
  ctx.fillStyle='rgba(4,12,6,0.94)'; ctx.strokeStyle='#ffd700'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(tx,ty,tw,th,4); ctx.fill(); ctx.stroke();
  ctx.textAlign='center';
  ctx.font='bold 12px monospace'; ctx.fillStyle='#ffd700';
  ctx.fillText(p.full, tx+tw/2, ty+16);
  ctx.font='9px monospace'; ctx.fillStyle='rgba(170,210,170,0.85)';
  const hint = p.available === false ? 'EM BREVE'
             : _completed(p)         ? 'CLIQUE PARA REJOGAR'
             :                         'CLIQUE PARA JOGAR';
  ctx.fillText(`${p.region}  ·  ${hint}`, tx+tw/2, ty+32);
  ctx.restore();
}
