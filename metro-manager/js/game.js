import { Renderer } from "./renderer.js";
import { Station, drawStation } from "./station.js";
import { bindInput } from "./input.js";
import { Network, drawTracks } from "./network.js";
import { demand, updateOvercrowding } from "./simulation.js";
import { Train, drawTrain } from "./train.js";
import { updateUI } from "./ui.js";
import { levels } from "./levels.js";

const canvas = document.querySelector("#game-canvas");
const renderer = new Renderer(canvas);
const queryLevel = Number(new URLSearchParams(location.search).get("level"));
const levelIndex = Number.isInteger(queryLevel) && queryLevel >= 0 && queryLevel < levels.length ? queryLevel : 0;
const level = levels[levelIndex];
const status = document.querySelector("#status");
const pauseButton = document.querySelector("#pause");
const startButton = document.querySelector("#start");
const bridgeButton = document.querySelector("#bridge");

document.querySelector("#level").textContent = levelIndex + 1;
document.querySelector("#objective").textContent = `${level.name}: select two stations to build tracks, connect the map, and deliver ${level.target} passengers.`;

const stations = level.stations.map((station) => new Station(...station, level.capacity));
const network = new Network(level.extra + 1, level.river, level.bridges);
network.add(stations[level.initial[0]], stations[level.initial[1]]);
function createTrain(link) {
  const train = new Train(link);
  train.visit(link.a);
  return train;
}

const trains = network.links.map(createTrain);
let selected = null;
let hover = null;
let state = "ready";
let elapsed = 0;
let served = 0;
let lastTimestamp = null;
let bridgeOpen = true;
let bridgeClosedForMaintenance = false;
let bridgeCycleComplete = false;
window.arcadeGameIsActive = () => state === "playing";

function render() {
  renderer.clear();
  if (level.river) {
    renderer.ctx.fillStyle = "#b4d1d8";
    renderer.ctx.fillRect(level.river - 18, 0, 36, 540);
    renderer.ctx.fillStyle = bridgeOpen ? "#c08b4b" : "#bc6655";
    renderer.ctx.fillRect(level.river - 24, 258, 48, 44);
  }
  drawTracks(renderer.ctx, network.links);
  stations.forEach((station) => drawStation(renderer.ctx, station, station === selected, station === hover));
  trains.forEach((train) => drawTrain(renderer.ctx, train));
}

function updateScreen() {
  updateUI({
    served,
    target: level.target,
    remaining: level.time - elapsed,
    tracks: network.limit - network.links.length,
    connected: connectedCount(),
    stationCount: stations.length,
    trains: trains.length,
    congested: stations.some((station) => station.waiting >= station.capacity - 2),
  });
  render();
}

function connectedCount() {
  if (!stations.length) return 0;
  const seen = new Set([stations[0].id]);
  let changed = true;
  while (changed) {
    changed = false;
    network.links.forEach((link) => {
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
  return seen.size;
}

function finish(won, reason) {
  state = won ? "won" : "lost";
  const result = document.querySelector("#result");
  result.hidden = false;
  const next = won && levelIndex === 0 ? '<button id="next-level">Next level</button>' : "";
  const replay = won && levelIndex === 1 ? '<button id="play-again">Play again</button>' : "";
  const retry = !won ? '<button id="retry">Retry</button>' : "";
  result.innerHTML = `<strong>${won ? "Network complete!" : "Service interrupted"}</strong><br>${reason}<br>Score: ${served}<p>${next}${replay}${retry}</p>`;
  document.querySelector("#next-level")?.addEventListener("click", () => {
    location.search = "?level=1";
  });
  document.querySelector("#play-again")?.addEventListener("click", () => {
    location.search = "";
  });
  document.querySelector("#retry")?.addEventListener("click", () => location.reload());
}

function simulate(delta) {
  elapsed += delta;
  demand(stations, delta, elapsed, level.demand);
  trains.forEach((train) => {
    if (train.link.crosses && !bridgeOpen && (train.t === 0 || train.t === 1)) return;
    const station = train.update(delta);
    if (station) served += train.visit(station);
  });
  updateOvercrowding(stations, delta);
  const maintenance = level.maintenance;
  if (maintenance && elapsed >= maintenance.warningAt && elapsed < maintenance.closeAt) {
    status.textContent = `Flood maintenance in ${Math.ceil(maintenance.closeAt - elapsed)}s: close the bridge.`;
  }
  if (maintenance && elapsed >= maintenance.closeAt && elapsed < maintenance.reopenAt && bridgeOpen) {
    finish(false, "Safety violation: the bridge was open during flood maintenance.");
  } else if (maintenance && elapsed >= maintenance.reopenAt && !bridgeOpen) {
    bridgeCycleComplete = bridgeClosedForMaintenance;
    status.textContent = "Maintenance is over. Reopen the bridge to restore the network.";
  } else if (served >= level.target && network.connected(stations, bridgeOpen) && (!maintenance || bridgeCycleComplete)) {
    finish(true, "All stations are connected and the service target is met.");
  } else if (elapsed >= level.time) {
    finish(false, "Time ran out.");
  } else if (stations.some((station) => station.overcrowdedFor >= 5)) {
    finish(false, "A station became overcrowded.");
  }
}

function frame(timestamp) {
  const rawDelta = lastTimestamp === null ? 0 : (timestamp - lastTimestamp) / 1000;
  const delta = Number.isFinite(rawDelta) ? Math.max(0, Math.min(rawDelta, 0.1)) : 0;
  lastTimestamp = timestamp;
  if (state === "playing") simulate(delta);
  updateScreen();
  requestAnimationFrame(frame);
}

function startService() {
  if (state !== "ready") return;
  state = "playing";
  startButton.hidden = true;
  lastTimestamp = null;
  status.textContent = "Service started. Build tracks before stations fill.";
}

function togglePause() {
  if (state !== "playing" && state !== "paused") return;
  state = state === "playing" ? "paused" : "playing";
  lastTimestamp = null;
  pauseButton.textContent = state === "paused" ? "Resume" : "Pause";
  status.textContent = state === "paused" ? "Simulation paused." : "Service resumed.";
}

bindInput(canvas, renderer, stations, (station) => {
  if (state !== "playing") return;
  if (!station) {
    selected = null;
    status.textContent = "Selection cleared.";
  } else if (!selected) {
    selected = station;
    status.textContent = `${station.name} selected. Choose a second station.`;
  } else {
    const result = network.add(selected, station);
    if (result.ok) trains.push(createTrain(network.links.at(-1)));
    status.textContent = result.ok ? "Track constructed. A train has joined the route." : result.message;
    selected = null;
  }
  updateScreen();
}, (station) => {
  hover = station;
  render();
});

if (level.river) {
  bridgeButton.hidden = false;
  bridgeButton.addEventListener("click", () => {
    if (state !== "playing" && state !== "paused") return;
    bridgeOpen = !bridgeOpen;
    if (level.maintenance && !bridgeOpen && elapsed >= level.maintenance.closeAt && elapsed < level.maintenance.reopenAt) bridgeClosedForMaintenance = true;
    if (level.maintenance && bridgeOpen && elapsed >= level.maintenance.reopenAt && bridgeClosedForMaintenance) bridgeCycleComplete = true;
    bridgeButton.textContent = `Bridge: ${bridgeOpen ? "open" : "closed"}`;
    status.textContent = bridgeOpen ? "Bridge departures restored." : "Bridge closed: no new cross-river departures.";
  });
}

startButton.addEventListener("click", startService);
pauseButton.addEventListener("click", togglePause);
document.querySelector("#restart").addEventListener("click", () => location.reload());
document.addEventListener("keydown", (event) => {
  if (event.repeat || event.target.matches("button")) return;
  if (event.key.toLowerCase() === "p") togglePause();
  if (event.key.toLowerCase() === "r") location.reload();
  if (event.key === "Escape" && state === "playing") {
    selected = null;
    status.textContent = "Selection cleared.";
    updateScreen();
  }
});

updateScreen();
requestAnimationFrame(frame);
