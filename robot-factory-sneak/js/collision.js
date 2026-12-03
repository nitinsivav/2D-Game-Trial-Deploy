export function overlapsCircleRect(p, r) {
  const x = Math.max(r.x, Math.min(p.x, r.x + r.w)),
    y = Math.max(r.y, Math.min(p.y, r.y + r.h));
  return (p.x - x) ** 2 + (p.y - y) ** 2 < p.r ** 2;
}
export function movePlayer(player, dx, dy, solids) {
  const next = { ...player };
  for (const [x, y] of [
    [dx, 0],
    [0, dy],
  ]) {
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(x), Math.abs(y)) / 4),
    );
    for (let i = 0; i < steps; i += 1) {
      const trial = { ...next, x: next.x + x / steps, y: next.y + y / steps };
      if (
        trial.x < trial.r ||
        trial.x > 960 - trial.r ||
        trial.y < trial.r ||
        trial.y > 540 - trial.r ||
        solids.some((s) => overlapsCircleRect(trial, s))
      )
        break;
      next.x = trial.x;
      next.y = trial.y;
    }
  }
  return next;
}
export function lineBlocked(a, b, solids) {
  for (const r of solids) {
    let t0 = 0,
      t1 = 1;
    for (const [p, q] of [
      [-(b.x - a.x), a.x - r.x],
      [b.x - a.x, r.x + r.w - a.x],
      [-(b.y - a.y), a.y - r.y],
      [b.y - a.y, r.y + r.h - a.y],
    ]) {
      if (p === 0) {
        if (q < 0) {
          t0 = 2;
          break;
        }
      } else {
        const t = q / p;
        if (p < 0) t0 = Math.max(t0, t);
        else t1 = Math.min(t1, t);
      }
    }
    if (t0 <= t1 && t1 >= 0 && t0 <= 1) return true;
  }
  return false;
}
