export class Network {
  constructor(limit, river = null, bridgePair = []) {
    this.limit = limit;
    this.links = [];
    this.river = river;
    this.bridgePair = [...bridgePair].sort();
  }

  key(a, b) {
    return [a.id, b.id].sort().join(":");
  }

  crossesRiver(a, b) {
    return this.river !== null && (a.x < this.river) !== (b.x < this.river);
  }

  isBridgePair(a, b) {
    return this.key(a, b) === this.bridgePair.join(":");
  }

  add(a, b) {
    if (!a || !b || a === b) return { ok: false, message: "Choose two different stations." };
    if (this.links.some((link) => link.key === this.key(a, b))) return { ok: false, message: "That track already exists." };
    if (this.links.length >= this.limit) return { ok: false, message: "Track budget exhausted." };
    if (this.crossesRiver(a, b) && !this.isBridgePair(a, b)) return { ok: false, message: "Only the Central–Bridge crossing can span the river." };
    this.links.push({ a, b, key: this.key(a, b), crosses: this.crossesRiver(a, b) });
    return { ok: true };
  }

  connected(stations, bridgeOpen = true) {
    if (!stations.length) return true;
    const seen = new Set([stations[0].id]);
    let changed = true;
    while (changed) {
      changed = false;
      this.links.forEach((link) => {
        if (link.crosses && !bridgeOpen) return;
        if (seen.has(link.a.id) && !seen.has(link.b.id)) {
          seen.add(link.b.id);
          changed = true;
        }
        if (seen.has(link.b.id) && !seen.has(link.a.id)) {
          seen.add(link.a.id);
          changed = true;
        }
      });
    }
    return seen.size === stations.length;
  }
}

export function drawTracks(context, links) {
  context.strokeStyle = "#244638";
  context.lineWidth = 9;
  context.lineCap = "round";
  links.forEach((link) => {
    context.beginPath();
    context.moveTo(link.a.x, link.a.y);
    context.lineTo(link.b.x, link.b.y);
    context.stroke();
  });
}
