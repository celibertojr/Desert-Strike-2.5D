/**
 * Object pool para bullets — evita alocação e GC por frame.
 *
 * Uso:
 *   s.bullets.push(acquireBullet({ wx, wy, vx, vy, life, own, ... }));
 *   releaseBullet(b);  // antes de remover do array
 *   resetBulletPool(); // ao iniciar nova partida
 */

const _free = [];

function _reset(b) {
  b.wx = 0; b.wy = 0; b.vx = 0; b.vy = 0;
  b.life = 0; b.own = '';
  b.damage = undefined;
  b.shotDown = undefined;
  b.big = false;
  b.missile = false;
  b.playerMissile = false;
  b.heavyPlayerMissile = false;
  b.guidedPlayerMissile = false;
  b.blastRadius = undefined;
  b.angle = undefined;
  b.speed = undefined;
  b.turnRate = undefined;
  b.targetId = undefined;
  b.seekerT = undefined;
  b.wobble = undefined;
  return b;
}

export function acquireBullet(props) {
  const b = _free.length ? _reset(_free.pop()) : {};
  return Object.assign(b, props);
}

export function releaseBullet(b) {
  _free.push(b);
}

export function resetBulletPool() {
  _free.length = 0;
}
