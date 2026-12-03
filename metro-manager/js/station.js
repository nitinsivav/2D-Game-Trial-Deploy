export class Station {
  constructor(id, name, x, y, capacity = 12) {
    Object.assign(this, {
      id,
      name,
      x,
      y,
      capacity,
      waiting: 0,
      overcrowdedFor: 0,
    });
  }
}
export function drawStation(c, s, selected = false, hover = false) {
  c.save();
  c.beginPath();
  c.arc(s.x, s.y, 25, 0, Math.PI * 2);
  c.fillStyle =
    s.waiting >= s.capacity ? "#BC6655" : selected ? "#C08B4B" : "#F5F3E9";
  c.fill();
  c.lineWidth = hover ? 5 : 3;
  c.strokeStyle = "#244638";
  c.stroke();
  c.fillStyle = "#244638";
  c.font = "700 14px system-ui";
  c.textAlign = "center";
  c.fillText(s.name, s.x, s.y + 47);
  c.font = "12px system-ui";
  c.fillText(`${s.waiting}/${s.capacity}`, s.x, s.y + 5);
  c.restore();
}
