import assert from "node:assert/strict";
import { createGame, formatTime } from "../js/simulation.js";
import { movePlayer, lineBlocked } from "../js/collision.js";
const one = createGame(0),
  two = createGame(1);
assert.equal(one.parts.length, 4);
assert.equal(two.parts.length, 6);
assert.equal(formatTime(59.9), "01:00");
assert.equal(formatTime(0), "00:00");
assert(movePlayer({ x: 14, y: 14, r: 14 }, -99, 0, []).x >= 14);
assert(
  lineBlocked({ x: 0, y: 0 }, { x: 100, y: 100 }, [
    { x: 40, y: 40, w: 20, h: 20 },
  ]),
);
assert.equal(two.doors.length, 2);
console.log("5 production regression assertions passed");
