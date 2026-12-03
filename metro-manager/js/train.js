export class Train {
  constructor(link, speed = 0.13, capacity = 8) {
    this.link = link;
    this.t = 0;
    this.direction = 1;
    this.speed = speed;
    this.capacity = capacity;
    this.passengers = 0;
    this.serviceStarted = false;
  }

  update(delta) {
    this.t += this.direction * this.speed * delta;
    if (this.t >= 1) {
      this.t = 1;
      this.direction = -1;
      return this.link.b;
    }
    if (this.t <= 0 && this.serviceStarted) {
      this.t = 0;
      this.direction = 1;
      return this.link.a;
    }
    this.serviceStarted = true;
    return null;
  }

  visit(station) {
    const delivered = this.passengers;
    this.passengers = 0;
    const boarded = Math.min(Math.max(0, station.waiting), this.capacity);
    station.waiting -= boarded;
    this.passengers = boarded;
    return delivered;
  }

  point() {
    const { a, b } = this.link;
    return { x: a.x + (b.x - a.x) * this.t, y: a.y + (b.y - a.y) * this.t };
  }

  angle() {
    const { a, b } = this.link;
    return Math.atan2(b.y - a.y, b.x - a.x) + (this.direction < 0 ? Math.PI : 0);
  }
}

export function drawTrain(context, train) {
  const point = train.point();
  context.save();
  context.translate(point.x, point.y);
  context.rotate(train.angle());
  context.fillStyle = "#244638";
  context.fillRect(-15, -9, 30, 18);
  context.fillStyle = "#c08b4b";
  context.fillRect(-13, -7, 26, 14);
  context.fillStyle = "#f5f3e9";
  context.fillRect(-9, -4, 7, 6);
  context.fillRect(2, -4, 7, 6);
  context.fillStyle = "#244638";
  context.font = "700 9px system-ui";
  context.textAlign = "center";
  context.fillText(`${train.passengers}/${train.capacity}`, 0, 19);
  context.restore();
}
