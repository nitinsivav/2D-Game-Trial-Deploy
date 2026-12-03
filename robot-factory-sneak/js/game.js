import { Renderer, W, H } from "./renderer.js";
import { createGame, formatTime } from "./simulation.js";
import { movePlayer, overlapsCircleRect, lineBlocked } from "./collision.js";

const renderer = new Renderer(document.querySelector("#game"));
const dom = {
  level: document.querySelector("#level"),
  parts: document.querySelector("#parts"),
  score: document.querySelector("#score"),
  timer: document.querySelector("#timer"),
  detect: document.querySelector("#detect"),
  status: document.querySelector("#status"),
  objective: document.querySelector("#objective"),
  overlay: document.querySelector("#overlay"),
  start: document.querySelector("#start"),
  pause: document.querySelector("#pause"),
  restart: document.querySelector("#restart"),
};
const keys = new Set();
let game = createGame(),
  last = null;
window.arcadeGameIsActive = () => game?.state === "playing";
function solids() {
  return [...game.level.solids, ...game.doors.filter((d) => !d.open)];
}
function wireStart() {
  document.querySelector("#start").onclick = () => {
    if (game.state === "ready") {
      game.state = "playing";
      dom.overlay.hidden = true;
      last = null;
    }
  };
}
function loadLevel(index, playImmediately = false) {
  game = createGame(index);
  keys.clear();
  last = null;
  dom.pause.textContent = "Pause";
  if (playImmediately) {
    game.state = "playing";
    dom.overlay.hidden = true;
  } else {
    dom.overlay.innerHTML = `<h2>${game.level.name}</h2><p>Move with WASD or arrows. Collect every gear, avoid scanner cones, then reach the exit.</p><button id="start">Start</button>`;
    dom.overlay.hidden = false;
    wireStart();
  }
  updateHud();
}
function end(won, reason) {
  if (game.state !== "playing") return;
  game.state = won ? "won" : "lost";
  dom.overlay.innerHTML = `<h2>${won ? "Shift complete" : "Factory alert"}</h2><p>${reason}</p><button id="result">${won && game.index === 0 ? "Next level" : won ? "Play again" : "Retry"}</button>`;
  dom.overlay.hidden = false;
  document.querySelector("#result").onclick = () => {
    if (!won) loadLevel(game.index, true);
    else if (game.index === 0) loadLevel(1, true);
    else loadLevel(0, false);
  };
}
function exposed() {
  return game.scanners.some((s) => {
    let dx = game.player.x - s.x,
      dy = game.player.y - s.y,
      a = Math.atan2(dy, dx),
      delta = Math.atan2(Math.sin(a - s.facing), Math.cos(a - s.facing));
    return (
      Math.hypot(dx, dy) < s.range &&
      Math.abs(delta) < 0.55 &&
      !lineBlocked(s, game.player, solids())
    );
  });
}
function step(d) {
  game.elapsed += d;
  if (game.level.limit) game.remaining -= d;
  game.scanners.forEach((s) => (s.facing = s.angle + s.speed * game.elapsed));
  game.doors.forEach((d) => {
    let closing = (game.elapsed + d.phase) % 8 >= 4;
    d.open = !closing || overlapsCircleRect(game.player, d);
  });
  let x =
      (keys.has("d") || keys.has("ArrowRight")) -
      (keys.has("a") || keys.has("ArrowLeft")),
    y =
      (keys.has("s") || keys.has("ArrowDown")) -
      (keys.has("w") || keys.has("ArrowUp")),
    l = Math.hypot(x, y) || 1;
  game.player = movePlayer(
    game.player,
    (x / l) * 180 * d,
    (y / l) * 180 * d,
    solids(),
  );
  let seen = exposed();
  game.detection = Math.max(
    0,
    Math.min(100, game.detection + (seen ? 50 : -30) * d),
  );
  game.parts = game.parts.filter((p) => {
    if (Math.hypot(p.x - game.player.x, p.y - game.player.y) < 24) {
      game.score += 100;
      return false;
    }
    return true;
  });
  if (game.detection >= 100) end(false, "Scanner detection reached 100%.");
  else if (game.level.limit && game.remaining <= 0)
    end(false, "Lockdown timer expired.");
  else if (
    !game.parts.length &&
    overlapsCircleRect(game.player, game.level.exit)
  )
    end(true, "All parts delivered to the exit.");
}
function updateHud() {
  dom.level.textContent = game.level.name;
  dom.parts.textContent = `${game.level.parts.length - game.parts.length}/${game.level.parts.length}`;
  dom.score.textContent = game.score;
  dom.timer.textContent = game.level.limit
    ? formatTime(game.remaining)
    : formatTime(game.elapsed);
  dom.detect.textContent = `${Math.round(game.detection)}% ${game.detection ? "EXPOSED" : "SAFE"}`;
  dom.objective.textContent = game.index
    ? "Lockdown: collect six gears, wait for amber doors, escape through mint exit."
    : "Collect four gears, hide behind machinery, then reach the mint exit.";
  dom.status.textContent = game.message;
}
function draw() {
  let c = renderer.x;
  c.fillStyle = "#101820";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "#26343e";
  for (let x = 0; x < W; x += 32) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, H);
    c.stroke();
  }
  game.scanners.forEach((s) => {
    c.fillStyle = "#ed796d33";
    c.beginPath();
    c.moveTo(s.x, s.y);
    c.arc(s.x, s.y, s.range, s.facing - 0.55, s.facing + 0.55);
    c.fill();
    c.fillStyle = "#ed796d";
    c.fillRect(s.x - 8, s.y - 8, 16, 16);
  });
  solids().forEach((s) => {
    c.fillStyle = "#26343e";
    c.fillRect(s.x, s.y, s.w, s.h);
    c.strokeStyle = "#78a9b5";
    c.strokeRect(s.x, s.y, s.w, s.h);
  });
  game.doors.forEach((d) => {
    c.fillStyle = d.open ? "#e8c88b55" : "#e8c88b";
    c.fillRect(d.x, d.y, d.w, d.h);
  });
  game.parts.forEach((p) => {
    c.fillStyle = "#e8c88b";
    c.beginPath();
    c.arc(p.x, p.y, 11, 0, 7);
    c.fill();
  });
  c.fillStyle = game.parts.length ? "#ed796d" : "#72d9bb";
  c.fillRect(
    game.level.exit.x,
    game.level.exit.y,
    game.level.exit.w,
    game.level.exit.h,
  );
  c.fillStyle = "#78a9b5";
  c.beginPath();
  c.arc(game.player.x, game.player.y, 14, 0, 7);
  c.fill();
  c.fillStyle = "#72d9bb";
  c.fillRect(game.player.x - 7, game.player.y - 4, 14, 5);
}
function frame(now) {
  let d = Math.min(0.1, Math.max(0, last === null ? 0 : (now - last) / 1000));
  last = now;
  if (game.state === "playing") step(d);
  updateHud();
  draw();
  requestAnimationFrame(frame);
}
dom.pause.onclick = () => {
  if (game.state === "playing" || game.state === "paused") {
    game.state = game.state === "playing" ? "paused" : "playing";
    last = null;
    dom.pause.textContent = game.state === "paused" ? "Resume" : "Pause";
  }
};
dom.restart.onclick = () => loadLevel(game.index, true);
addEventListener("keydown", (e) => {
  if (e.target.matches("button")) return;
  if (
    [
      "w",
      "a",
      "s",
      "d",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
    ].includes(e.key)
  )
    e.preventDefault();
  keys.add(e.key.toLowerCase());
  if (e.key === "Escape" || e.key.toLowerCase() === "p") dom.pause.click();
  if (e.key.toLowerCase() === "r") loadLevel(game.index, true);
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => keys.clear());
loadLevel(0, false);
requestAnimationFrame(frame);
