export const ARENA = { left: 55, right: 905, top: 70, bottom: 465 };
export const BUMPER_RADIUS = 10;

export function difference(pressure) {
  return Math.abs(pressure.a - pressure.b);
}

export function transfer(pressure, direction) {
  const high = pressure.a >= pressure.b ? "a" : "b";
  const low = high === "a" ? "b" : "a";
  const intended = direction === "ab" ? ["a", "b"] : ["b", "a"];
  if (intended[0] !== high) return 0;
  const amount = Math.min(10, pressure[high], 100 - pressure[low], difference(pressure) / 2);
  pressure[high] -= amount;
  pressure[low] += amount;
  return amount;
}

export function reflectArena(orb, arena = ARENA) {
  let bounced = false;
  if (orb.x - orb.r < arena.left) { orb.x = arena.left + orb.r; orb.vx = Math.abs(orb.vx); bounced = true; }
  if (orb.x + orb.r > arena.right) { orb.x = arena.right - orb.r; orb.vx = -Math.abs(orb.vx); bounced = true; }
  if (orb.y - orb.r < arena.top) { orb.y = arena.top + orb.r; orb.vy = Math.abs(orb.vy); bounced = true; }
  if (orb.y + orb.r > arena.bottom) { orb.y = arena.bottom - orb.r; orb.vy = -Math.abs(orb.vy); bounced = true; }
  return bounced;
}

export function collideSegment(orb, segment, radius = BUMPER_RADIUS) {
  const [ax, ay, bx, by] = segment;
  const sx = bx - ax, sy = by - ay;
  const lengthSquared = sx * sx + sy * sy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((orb.x - ax) * sx + (orb.y - ay) * sy) / lengthSquared)) : 0;
  const cx = ax + sx * t, cy = ay + sy * t;
  let nx = orb.x - cx, ny = orb.y - cy;
  let distance = Math.hypot(nx, ny);
  const contact = orb.r + radius;
  if (distance > contact) return false;
  if (distance < 0.0001) {
    const length = Math.hypot(sx, sy) || 1;
    nx = -sy / length; ny = sx / length; distance = 1;
  } else { nx /= distance; ny /= distance; }
  const velocityNormal = orb.vx * nx + orb.vy * ny;
  if (velocityNormal >= 0) return false;
  orb.x = cx + nx * (contact + 0.25);
  orb.y = cy + ny * (contact + 0.25);
  orb.vx -= 2 * velocityNormal * nx;
  orb.vy -= 2 * velocityNormal * ny;
  return true;
}

export function stepOrb(orb, delta, bumpers, arena = ARENA) {
  const steps = Math.max(1, Math.ceil((Math.hypot(orb.vx, orb.vy) * delta) / 5));
  let bumperHit = false;
  for (let step = 0; step < steps; step += 1) {
    orb.x += orb.vx * delta / steps;
    orb.y += orb.vy * delta / steps;
    reflectArena(orb, arena);
    bumpers.forEach((bumper) => { if (collideSegment(orb, bumper)) bumperHit = true; });
  }
  return bumperHit;
}
