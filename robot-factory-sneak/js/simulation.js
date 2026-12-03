import { LEVELS } from "./levels.js";
export function createGame(index = 0) {
  const level = LEVELS[index];
  return {
    index,
    level,
    state: "ready",
    elapsed: 0,
    remaining: level.limit,
    player: { ...level.spawn, r: 14 },
    parts: level.parts.map((p) => ({ ...p })),
    score: 0,
    detection: 0,
    scanners: level.scanners.map((s) => ({ ...s, facing: s.angle })),
    doors: level.doors.map((d) => ({ ...d, open: true })),
    message: "Press Start to begin.",
  };
}
export function formatTime(seconds) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}
