/**
 * Prisioneiro resgatavel da fase.
 */

const W_SPRITE = 64;
const H_SPRITE = 64;
const DISPLAY  = 42;

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} wave  - contador de animação
 * @param {HTMLImageElement|null} img     - frame base (parado)
 * @param {HTMLImageElement|null} imgWave - frame com o braço erguido (acenando)
 */
export function drawHostage(ctx, x, y, wave = 0, img = null, imgWave = null) {
  ctx.save();
  ctx.translate(x, y);

  // Alterna entre os frames a cada ~1,6s: braço abaixado / braço erguido,
  // como se estivesse acenando pedindo socorro.
  const phase = Math.sin(wave * 0.8);
  const waveReady = imgWave && imgWave.complete && imgWave.naturalWidth;
  const useWave = waveReady && phase > 0;
  const frame = useWave ? imgWave : img;

  if (frame && frame.complete && frame.naturalWidth) {
    // Balanceio suave
    const bob = Math.sin(wave * 1.1) * 2;
    ctx.translate(0, bob);
    ctx.drawImage(frame, -DISPLAY / 2, -DISPLAY / 2, DISPLAY, DISPLAY);
  } else {
    // Fallback procedural enquanto o sprite carrega
    _drawFallback(ctx, wave);
  }

  // Grito de socorro enquanto o braço está erguido
  // (o balão surge e some suavemente, acompanhando a fase do aceno)
  if (phase > 0) {
    _drawSpeechBubble(ctx, Math.min(1, phase * 3));
  }

  // Anel de resgate pulsante
  const alpha  = 0.55 + Math.sin(wave * 1.5) * 0.35;
  const radius = 24 + Math.sin(wave * 1.5) * 2;
  ctx.strokeStyle = `rgba(255,210,60,${alpha})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -wave * 6;
  ctx.beginPath();
  ctx.arc(0, 2, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

/** Texto do grito — troque para 'SOCORRO!' se preferir em português */
const CRY = 'HELP!';

/**
 * Balão de fala pixelado acima da cabeça do refém.
 * @param {CanvasRenderingContext2D} ctx   - já transladado para o refém
 * @param {number} alpha                   - opacidade (fade in/out)
 */
function _drawSpeechBubble(ctx, alpha) {
  const bw = 36;         // largura do balão
  const bh = 14;         // altura do balão
  const bx = 13;         // centro do balão (deslocado p/ lado do braço erguido)
  const by = -33;        // acima da cabeça

  ctx.save();
  ctx.globalAlpha = alpha;

  // Rabinho apontando para a cabeça (desenhado antes; o corpo cobre a base)
  ctx.fillStyle = '#f7f1df';
  ctx.strokeStyle = '#2b2420';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx - 8, by + bh / 2 - 2);
  ctx.lineTo(bx - 13, by + bh / 2 + 6);
  ctx.lineTo(bx - 2, by + bh / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Corpo do balão
  ctx.beginPath();
  ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 3);
  ctx.fill();
  ctx.stroke();

  // Texto do grito
  ctx.fillStyle = '#b22c2c';
  ctx.font = 'bold 9px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CRY, bx, by + 1);

  ctx.restore();
}

function _drawFallback(ctx, wave) {
  const armSwing = Math.sin(wave) * 0.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(2, 15, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a644b';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -2); ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 1);  ctx.lineTo(-9, 8);
  ctx.moveTo(0, 1);  ctx.lineTo(8, -4 - armSwing * 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 14); ctx.lineTo(-6, 25);
  ctx.moveTo(0, 14); ctx.lineTo(6, 25);
  ctx.stroke();
  ctx.fillStyle = '#d8c7aa';
  ctx.beginPath(); ctx.arc(0, -9, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath(); ctx.arc(0, -11, 7.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e7dfd2';
  ctx.beginPath(); ctx.roundRect(-7, -3, 14, 16, 3); ctx.fill();
}
