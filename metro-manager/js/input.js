export function stationAt(stations, p) {
  return stations.find((s) => Math.hypot(s.x - p.x, s.y - p.y) <= 28);
}
export function bindInput(canvas, renderer, stations, onSelect, onHover) {
  let hover = null;
  canvas.addEventListener("pointermove", (e) => {
    hover = stationAt(stations, renderer.point(e));
    onHover(hover);
  });
  canvas.addEventListener("pointerleave", () => onHover(null));
  canvas.addEventListener("pointerdown", (e) =>
    onSelect(stationAt(stations, renderer.point(e))),
  );
}
