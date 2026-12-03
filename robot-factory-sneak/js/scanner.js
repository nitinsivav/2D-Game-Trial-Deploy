export function update(s, t) {
  return s.map((x) => ({ ...x, facing: x.angle + x.speed * t }));
}
export function seen(p, s) {
  let dx = p.x - s.x,
    dy = p.y - s.y;
  return (
    Math.hypot(dx, dy) < s.range &&
    Math.abs(
      Math.atan2(
        Math.sin(Math.atan2(dy, dx) - s.facing),
        Math.cos(Math.atan2(dy, dx) - s.facing),
      ),
    ) < 0.5
  );
}
export function blocked(a, b, solids) {
  for (let s of solids) {
    let mx = (a.x + b.x) / 2,
      my = (a.y + b.y) / 2;
    if (mx > s.x && mx < s.x + s.w && my > s.y && my < s.y + s.h) return true;
  }
  return false;
}
