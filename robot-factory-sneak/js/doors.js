export function doorOpen(time) {
  return time % 8 < 4;
}
export function doorRect(open) {
  return open ? null : { x: 455, y: 200, w: 50, h: 100 };
}
