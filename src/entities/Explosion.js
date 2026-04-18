/**
 * Explosões — partículas + anel de fogo radial + fumaça.
 *
 * Uma explosão é um objeto composto de:
 *   - Partículas individuais que se espalham
 *   - Um anel de fogo que expande e depois some
 *   - Fumaça residual que sobe no final
 */

/**
 * Cria uma nova explosão.
 * @param {number} wx - Posição X no mundo
 * @param {number} wy - Posição Y no mundo
 * @param {boolean} big - true para explosão grande (tanque/jogador morto)
 * @returns {object} - Dados da explosão para adicionar ao array state.exps
 */
export function createExplosion(wx, wy, big) {
  const parts = [];
  const count = big ? 22 : 11;

  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.5 + Math.random() * (big ? 5.5 : 3);
    parts.push({
      wx, wy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      sz: 3 + Math.random() * (big ? 10 : 5),
      col: Math.random() < 0.45 ? '#f90' :
           (Math.random() < 0.5 ? '#fff' : '#f50')
    });
  }

  return {
    parts, wx, wy,
    age: 0,
    max: big ? 55 : 30,
    big
  };
}

/**
 * Atualiza a física de uma explosão (movimento e vida das partículas).
 * @param {object} e - A explosão
 * @param {number} dt - Delta time
 * @returns {boolean} - true se ainda viva, false se deve ser removida
 */
export function updateExplosion(e, dt) {
  e.age += dt;
  for (const p of e.parts) {
    p.wx += p.vx;
    p.wy += p.vy;
    p.vx *= 0.9;           // Atrito do ar
    p.vy *= 0.9;
    p.life = Math.max(0, 1 - e.age / e.max);
  }
  return e.age < e.max;
}

/**
 * Desenha uma explosão.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} e - A explosão
 * @param {number} camY - Posição Y da câmera
 */
export function drawExplosion(ctx, e, camY) {
  const cx = e.wx;
  const cy = e.wy - camY;
  const prog = e.age / e.max;

  // Anel de fogo radial (cresce e diminui com sin)
  const r = (e.big ? 46 : 26) * Math.sin(prog * Math.PI);
  if (r > 1) {
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, 'rgba(255,255,200,0.9)');
    rg.addColorStop(0.35, 'rgba(255,160,0,0.7)');
    rg.addColorStop(0.7, 'rgba(200,60,0,0.3)');
    rg.addColorStop(1, 'rgba(80,30,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Partículas
  for (const p of e.parts) {
    ctx.globalAlpha = p.life * 0.9;
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(
      cx + (p.wx - e.wx),
      cy + (p.wy - e.wy),
      p.sz * p.life,
      0, Math.PI * 2
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
