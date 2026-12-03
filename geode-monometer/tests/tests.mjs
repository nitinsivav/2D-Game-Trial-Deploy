import assert from "node:assert/strict";
import { ARENA, difference, reflectArena, stepOrb, transfer } from "../js/physics.js";
import { levels } from "../js/levels.js";

let passed = 0;
function test(name, fn) { fn(); passed += 1; console.log(`ok - ${name}`); }
function orbAt(angle) { return { x: 480, y: 430, vx: Math.cos(angle) * 400, vy: Math.sin(angle) * 400, r: 9, rebounded: false, age: 0 }; }
function trace(level, angle, shardTime = 0) {
  const orb = orbAt(angle);
  const shards = level.shards.map((item) => ({ ...item }));
  for (let tick = 0; tick < 900; tick += 1) {
    if (stepOrb(orb, 1 / 120, level.bumpers)) orb.rebounded = true;
    shards.forEach((item) => { const axis = item.dx ? "x" : "y"; item[axis] += item[axis === "x" ? "dx" : "dy"] / 120; if (item[axis] < item.min || item[axis] > item.max) item[axis === "x" ? "dx" : "dy"] *= -1; });
    if (shards.some((item) => Math.hypot(orb.x - item.x, orb.y - item.y) < 23)) return null;
    const valve = level.valves.find((item) => Math.hypot(orb.x - item.x, orb.y - item.y) < 41);
    if (valve) return orb.rebounded ? valve.direction : null;
  }
  return null;
}
function scan(level) { const hits = { ab: [], ba: [] }; for (let degree = 195; degree <= 345; degree += 0.25) { const hit = trace(level, degree * Math.PI / 180); if (hit) hits[hit].push(degree); } return hits; }

test("arena reflects every boundary and corner without arming a valve", () => { for (const [x, y, vx, vy] of [[50, 200, -10, 0], [910, 200, 10, 0], [200, 65, 0, -10], [200, 470, 0, 10], [50, 65, -10, -10]]) { const orb = { x, y, vx, vy, r: 9 }; assert(reflectArena(orb, ARENA)); assert(orb.x >= 64 && orb.x <= 896 && orb.y >= 79 && orb.y <= 456); } });
test("transfers only lower the higher tank and conserve pressure", () => { const p = { a: 80, b: 30 }; assert.equal(transfer(p, "ba"), 0); assert.equal(transfer(p, "ab"), 10); transfer(p, "ab"); transfer(p, "ab"); assert.equal(difference(p), 0); assert.equal(p.a + p.b, 110); });
test("each level has broad real bank-shot hits for both valves", () => { levels.forEach((level) => { const hits = scan(level); console.log(level.name, hits); assert(hits.ab.length >= 8, "A→B reachability"); assert(hits.ba.length >= 8, "B→A reachability"); }); });
test("legal transfer sequences complete both levels", () => { levels.forEach((level) => { const p = { a: level.a, b: level.b }; while (difference(p) > 0.01) assert(transfer(p, "ab") > 0); assert(difference(p) <= 5); }); });
console.log(`${passed} integration tests passed`);
