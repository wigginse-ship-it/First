/* Small top-down physics: momentum, height with gravity, bouncing and body collisions. */
(function (root) {
  const GRAVITY = 1100;
  const body = o => Object.assign({ vx: 0, vy: 0, z: 0, vz: 0, ang: 0, spin: 0, m: 1, r: 16, drag: 5 }, o);

  // Move one body. walls = [minX, maxX]. Returns the speed of a wall or floor impact, else 0.
  function step(b, dt, walls) {
    let hit = 0;
    if (b.z > 0 || b.vz !== 0) {
      b.vz -= GRAVITY * dt;
      b.z += b.vz * dt;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -90) { hit = -b.vz; b.vz = -b.vz * 0.45; } else b.vz = 0;
      }
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const k = Math.exp(-(b.z > 0 ? 0.8 : b.drag) * dt); // little air resistance, more ground friction
    b.vx *= k; b.vy *= k; b.spin *= k;
    b.ang += b.spin * dt;
    if (walls) {
      if (b.x < walls[0] + b.r) { b.x = walls[0] + b.r; if (b.vx < 0) { hit = Math.max(hit, -b.vx); b.vx *= -0.6; } }
      if (b.x > walls[1] - b.r) { b.x = walls[1] - b.r; if (b.vx > 0) { hit = Math.max(hit, b.vx); b.vx *= -0.6; } }
    }
    return hit;
  }

  // Push two overlapping circles apart and exchange momentum. m = Infinity never moves.
  function collide(a, b, bounce = 0.5) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || Math.abs((a.z || 0) - (b.z || 0)) > 44) return 0;
    const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
    const ia = 1 / a.m, ib = 1 / b.m, sum = ia + ib;
    if (!sum) return 0;
    const push = (min - d) / sum;
    a.x -= nx * push * ia; a.y -= ny * push * ia;
    b.x += nx * push * ib; b.y += ny * push * ib;
    const vn = ((b.vx || 0) - (a.vx || 0)) * nx + ((b.vy || 0) - (a.vy || 0)) * ny;
    if (vn >= 0) return 0;
    const j = (-(1 + bounce) * vn) / sum;
    if (ia) { a.vx -= nx * j * ia; a.vy -= ny * j * ia; }
    if (ib) { b.vx += nx * j * ib; b.vy += ny * j * ib; }
    return -vn;
  }

  function impulse(b, nx, ny, force, lift = 0) {
    b.vx += (nx * force) / b.m;
    b.vy += (ny * force) / b.m;
    b.vz += lift / b.m;
    b.spin += ((nx > 0 ? 1 : -1) * force) / (40 * b.m);
  }

  const api = { body, step, collide, impulse, GRAVITY };
  if (typeof module !== 'undefined') module.exports = api; else root.PHYS = api;
})(this);
