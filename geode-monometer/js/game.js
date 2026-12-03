import { Renderer, WIDTH, HEIGHT } from "./renderer.js";
import { levels } from "./levels.js";
import { ARENA, difference, stepOrb, transfer } from "./physics.js";
import { bindInput } from "./input.js";

const requested = Number(new URLSearchParams(location.search).get("level"));
const levelIndex = requested === 1 ? 1 : 0;
const level = levels[levelIndex];
const canvas = document.querySelector("#game-canvas");
const renderer = new Renderer(canvas);
const dom = {
  level: document.querySelector("#level"), a: document.querySelector("#pressure-a"),
  b: document.querySelector("#pressure-b"), diff: document.querySelector("#difference"),
  time: document.querySelector("#time"), balance: document.querySelector("#balance"),
  status: document.querySelector("#status"), instructions: document.querySelector("#instructions"),
  start: document.querySelector("#start"), pause: document.querySelector("#pause"), restart: document.querySelector("#restart"), result: document.querySelector("#result"),
};

let game;
let last = null;
let accumulator = 0;
window.arcadeGameIsActive = () => game?.state === "playing";

function reset() {
  game = { state: "ready", pressure: { a: level.a, b: level.b }, remaining: level.time, hold: 0, aim: { ...level.hints[0] }, orb: null, shards: level.shards.map((shard) => ({ ...shard })), message: "Choose a glowing bank point, then launch.", flash: 0 };
  accumulator = 0;
  last = null;
  dom.result.hidden = true;
  dom.start.hidden = false;
  dom.pause.textContent = "Pause";
  dom.status.textContent = game.message;
  updateUI();
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

function updateUI() {
  const pressure = game.pressure;
  dom.level.textContent = `${levelIndex + 1} · ${level.name}`;
  dom.a.textContent = `${pressure.a.toFixed(1)}%`;
  dom.b.textContent = `${pressure.b.toFixed(1)}%`;
  dom.diff.textContent = `${difference(pressure).toFixed(1)}%`;
  dom.time.textContent = formatTime(game.remaining);
  dom.balance.textContent = `${Math.min(100, Math.round(game.hold / level.hold * 100))}%`;
  dom.status.textContent = game.message;
  dom.instructions.textContent = levelIndex ? "Level 2: avoid moving shards. Aim at a glowing bank point; indirect hits only. Arrows aim, Space launches." : "Move pressure from the higher tank to the lower one. Aim at a glowing bank point; click or Space launches.";
}

function drawTank(context, x, label, value) {
  const liquid = value * 1.2;
  context.strokeStyle = "#d4b9ff";
  context.lineWidth = 3;
  context.strokeRect(x, 310, 100, 125);
  context.fillStyle = value >= 90 ? "#e67892" : "#78c5bc";
  context.fillRect(x + 4, 431 - liquid, 92, liquid);
  context.fillStyle = "#f3e2b4";
  context.font = "700 15px system-ui";
  context.textAlign = "center";
  context.fillText(`${label}: ${value.toFixed(1)}%`, x + 50, 290);
}

function previewPath() {
  const dx = game.aim.x - level.launcher.x;
  const dy = game.aim.y - level.launcher.y;
  const length = Math.hypot(dx, dy);
  if (length < 5) return [];
  const ghost = { x: level.launcher.x, y: level.launcher.y, vx: dx / length * 400, vy: dy / length * 400, r: 9 };
  const points = [{ x: ghost.x, y: ghost.y }];
  let rebounded = false;
  for (let tick = 0; tick < 180; tick += 1) {
    if (stepOrb(ghost, 1 / 120, level.bumpers)) rebounded = true;
    if (tick % 6 === 0) points.push({ x: ghost.x, y: ghost.y });
    if (rebounded && level.valves.some((valve) => Math.hypot(ghost.x - valve.x, ghost.y - valve.y) < 41)) break;
  }
  return points;
}

function render() {
  renderer.chamber();
  const context = renderer.ctx;
  context.strokeStyle = "#4f3b67";
  context.lineWidth = 3;
  context.strokeRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  drawTank(context, 75, "Tank A", game.pressure.a);
  drawTank(context, 785, "Tank B", game.pressure.b);
  const leftHeight = 445 - game.pressure.a * 1.05;
  const rightHeight = 445 - game.pressure.b * 1.05;
  context.strokeStyle = "#d4b9ff";
  context.lineWidth = 7;
  context.beginPath(); context.moveTo(175, leftHeight); context.lineTo(175, 450); context.quadraticCurveTo(480, 510, 785, 450); context.lineTo(785, rightHeight); context.stroke();
  context.strokeStyle = "#78c5bc";
  context.lineWidth = 4;
  context.beginPath(); context.moveTo(175, leftHeight); context.lineTo(175, 450); context.quadraticCurveTo(480, 500, 785, 450); context.lineTo(785, rightHeight); context.stroke();
  level.bumpers.forEach((bumper) => { context.strokeStyle = "#f3e2b4"; context.lineWidth = 20; context.lineCap = "round"; context.beginPath(); context.moveTo(bumper[0], bumper[1]); context.lineTo(bumper[2], bumper[3]); context.stroke(); });
  level.hints.forEach((hint) => { context.fillStyle = "#78c5bc"; context.beginPath(); context.arc(hint.x, hint.y, 14, 0, Math.PI * 2); context.fill(); context.fillStyle = "#14111f"; context.font = "700 10px system-ui"; context.fillText(hint.label, hint.x, hint.y + 3); });
  level.valves.forEach((valve) => { context.fillStyle = "#9672c7"; context.beginPath(); context.arc(valve.x, valve.y, 32, 0, Math.PI * 2); context.fill(); context.strokeStyle = "#f3e2b4"; context.lineWidth = 4; context.stroke(); context.fillStyle = "#f3e2b4"; context.font = "700 15px system-ui"; context.fillText(valve.label, valve.x, valve.y + 55); });
  game.shards.forEach((shard) => { context.fillStyle = "#d4b9ff"; context.beginPath(); context.moveTo(shard.x, shard.y - 14); context.lineTo(shard.x + 11, shard.y + 12); context.lineTo(shard.x - 11, shard.y + 12); context.closePath(); context.fill(); });
  if (!game.orb) {
    const points = previewPath();
    context.setLineDash([7, 6]);
    context.strokeStyle = "#78c5bc";
    context.lineWidth = 2;
    context.beginPath();
    points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
    context.stroke();
    context.setLineDash([]);
  }
  if (game.orb) { context.fillStyle = "#f3e2b4"; context.beginPath(); context.arc(game.orb.x, game.orb.y, game.orb.r, 0, Math.PI * 2); context.fill(); }
}

function finish(won, reason) {
  if (game.state === "won" || game.state === "lost") return;
  game.state = won ? "won" : "lost";
  const label = won ? (levelIndex ? "Play again" : "Next level") : "Retry";
  dom.result.innerHTML = `<strong>${won ? "Pressure equalized" : "Geode unstable"}</strong><p>${reason}</p><button id="result-action">${label}</button>`;
  dom.result.hidden = false;
  document.querySelector("#result-action").onclick = () => { location.search = won && levelIndex === 0 ? "?level=1" : won ? "" : location.search; if (!won) reset(); };
}

function launch() {
  if (game.state !== "playing" || game.orb) return;
  const dx = game.aim.x - level.launcher.x, dy = game.aim.y - level.launcher.y;
  const length = Math.hypot(dx, dy);
  if (length < 5) return;
  game.orb = { x: level.launcher.x, y: level.launcher.y, vx: dx / length * 400, vy: dy / length * 400, r: 9, age: 0, rebounded: false };
  game.message = "Orb in flight…";
}

function step(delta) {
  game.remaining -= delta;
  game.pressure.a += level.drift * delta;
  game.pressure.b += level.drift * delta;
  game.shards.forEach((shard) => { const axis = shard.dx ? "x" : "y"; shard[axis] += shard[axis === "x" ? "dx" : "dy"] * delta; if (shard[axis] < shard.min || shard[axis] > shard.max) { shard[axis] = Math.max(shard.min, Math.min(shard.max, shard[axis])); shard[axis === "x" ? "dx" : "dy"] *= -1; } });
  if (game.orb) {
    game.orb.age += delta;
    if (stepOrb(game.orb, delta, level.bumpers)) { game.orb.rebounded = true; game.message = "Crystal rebound — valve is now armed."; }
    if (game.shards.some((shard) => Math.hypot(game.orb.x - shard.x, game.orb.y - shard.y) < game.orb.r + 14)) { game.orb = null; game.message = "A resonant shard shattered the orb. Try again."; }
    const valve = game.orb && level.valves.find((item) => Math.hypot(game.orb.x - item.x, game.orb.y - item.y) < game.orb.r + 32);
    if (valve) { const moved = game.orb.rebounded ? transfer(game.pressure, valve.direction) : 0; game.message = moved ? `${valve.label} moved ${moved.toFixed(1)} pressure.` : game.orb.rebounded ? "That valve would worsen balance — no transfer." : "Direct hit rejected. Use a bumper first."; game.orb = null; }
    if (game.orb && game.orb.age > 6) { game.orb = null; game.message = "Shot recalled after six seconds."; }
  }
  game.hold = difference(game.pressure) <= 5 ? game.hold + delta : 0;
  if (game.pressure.a >= 100 || game.pressure.b >= 100) finish(false, "A pressure tank blew out.");
  else if (game.remaining <= 0) finish(false, "The countdown expired.");
  else if (game.hold >= level.hold) finish(true, "The manometer held equal pressure.");
}

function frame(timestamp) {
  const delta = Math.min(0.1, Math.max(0, last === null ? 0 : (timestamp - last) / 1000));
  last = timestamp;
  if (game.state === "playing") { accumulator += delta; while (accumulator >= 1 / 120 && game.state === "playing") { step(1 / 120); accumulator -= 1 / 120; } }
  updateUI(); render(); requestAnimationFrame(frame);
}

bindInput(canvas, renderer, { aim: (point) => { if (game.state === "playing" || game.state === "ready") game.aim = { x: Math.max(ARENA.left, Math.min(ARENA.right, point.x)), y: Math.max(ARENA.top, Math.min(ARENA.bottom, point.y)) }; }, nudge: (key) => { const dx = key === "ArrowLeft" ? -18 : key === "ArrowRight" ? 18 : 0; const dy = key === "ArrowUp" ? -18 : key === "ArrowDown" ? 18 : 0; game.aim = { x: Math.max(ARENA.left, Math.min(ARENA.right, game.aim.x + dx)), y: Math.max(ARENA.top, Math.min(ARENA.bottom, game.aim.y + dy)) }; }, launch });
dom.start.onclick = () => { if (game.state === "ready") { game.state = "playing"; dom.start.hidden = true; game.message = "Pressure rising. Use the highlighted bank point."; } };
dom.pause.onclick = () => { if (game.state === "playing" || game.state === "paused") { game.state = game.state === "playing" ? "paused" : "playing"; last = null; dom.pause.textContent = game.state === "paused" ? "Resume" : "Pause"; } };
dom.restart.onclick = reset;
document.addEventListener("keydown", (event) => { if (event.repeat || event.target.matches("button")) return; if (event.key === "Escape") dom.pause.click(); if (event.key.toLowerCase() === "r") reset(); });
reset(); requestAnimationFrame(frame);
