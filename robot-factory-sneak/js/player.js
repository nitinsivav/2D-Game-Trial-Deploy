export function player() {
  return { x: 480, y: 420, r: 14, speed: 180, face: 0 };
}
export function drawPlayer(c, p) {
  c.fillStyle = "#78a9b5";
  c.beginPath();
  c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#72d9bb";
  c.fillRect(p.x - 7, p.y - 4, 14, 6);
}
