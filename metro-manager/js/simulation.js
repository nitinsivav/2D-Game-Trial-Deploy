export function demand(stations, delta, elapsed, interval = 2) {
  const ticks = Math.max(0, Math.floor(elapsed / interval) - Math.floor((elapsed - delta) / interval));
  for (let tick = 0; tick < ticks; tick += 1) {
    stations.forEach((station, index) => {
      station.waiting = Math.min(station.capacity + 6, station.waiting + 1 + (index % 2));
    });
  }
  return ticks;
}

export function updateOvercrowding(stations, delta) {
  stations.forEach((station) => {
    station.overcrowdedFor = station.waiting >= station.capacity ? station.overcrowdedFor + delta : 0;
  });
}
