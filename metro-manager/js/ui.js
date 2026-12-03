export function updateUI(game) {
  document.querySelector("#served").textContent =
    `${game.served} / ${game.target}`;
  document.querySelector("#time").textContent =
    `${String((Math.max(0, Math.ceil(game.remaining)) / 60) | 0).padStart(2, "0")}:${String(Math.max(0, Math.ceil(game.remaining)) % 60).padStart(2, "0")}`;
  document.querySelector("#tracks").textContent = game.tracks;
  document.querySelector("#network-status").textContent = `${game.connected} / ${game.stationCount} connected`;
  document.querySelector("#train-count").textContent = game.trains;
  document.querySelector("#congestion").textContent = game.congested ? "Warning" : "Clear";
}
