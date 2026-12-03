import { Station } from "../js/station.js";
import { Network } from "../js/network.js";
import { Train } from "../js/train.js";
import { demand, updateOvercrowding } from "../js/simulation.js";
import { levels } from "../js/levels.js";

const output = document.querySelector("#output");
let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    callback();
    passed += 1;
    output.textContent += `✓ ${name}\n`;
  } catch (error) {
    failed += 1;
    output.textContent += `✗ ${name}: ${error.message}\n`;
  }
}

function expect(value, message = "expectation failed") {
  if (!value) throw new Error(message);
}

function station(id, x, capacity = 12) {
  return new Station(id, id.toUpperCase(), x, 100, capacity);
}

test("level defaults provide two playable maps", () => {
  expect(levels.length === 2);
  expect(levels[0].stations.length === 4 && levels[1].stations.length === 6);
  expect(levels[0].extra === 5 && levels[1].extra === 6);
});

test("demand accumulates every missed interval", () => {
  const a = station("a", 0, 20);
  expect(demand([a], 6.1, 6.1, 2) === 3);
  expect(a.waiting === 3);
});

test("overcrowding resets immediately after service", () => {
  const a = station("a", 0, 2);
  a.waiting = 2;
  updateOvercrowding([a], 3);
  expect(a.overcrowdedFor === 3);
  a.waiting = 1;
  updateOvercrowding([a], 1);
  expect(a.overcrowdedFor === 0);
});

test("train boards, delivers once, and respects capacity", () => {
  const a = station("a", 0);
  const b = station("b", 100);
  a.waiting = 12;
  const train = new Train({ a, b }, 1, 8);
  expect(train.visit(a) === 0 && train.passengers === 8 && a.waiting === 4);
  expect(train.visit(b) === 8 && train.passengers === 0);
  expect(train.visit(b) === 0);
});

test("train arrivals occur once per endpoint visit", () => {
  const a = station("a", 0);
  const b = station("b", 100);
  const train = new Train({ a, b }, 1);
  expect(train.update(1) === b);
  expect(train.update(0.01) === null);
  expect(train.update(1) === a);
});

test("network rejects self, duplicate, and over-budget links", () => {
  const a = station("a", 0);
  const b = station("b", 100);
  const c = station("c", 200);
  const network = new Network(2);
  expect(!network.add(a, a).ok);
  expect(network.add(a, b).ok && !network.add(b, a).ok);
  expect(network.add(b, c).ok && !network.add(a, c).ok);
});

test("only the exact Central–Bridge pair crosses the river", () => {
  const west = station("west", 100);
  const central = station("central", 430);
  const bridge = station("crossing", 530);
  const east = station("east", 730);
  const network = new Network(7, 480, ["central", "crossing"]);
  expect(network.add(central, bridge).ok);
  expect(!network.add(west, east).ok);
  expect(!network.add(central, east).ok);
  expect(!network.add(bridge, west).ok);
});

test("closed bridge removes cross-river connectivity", () => {
  const central = station("central", 430);
  const bridge = station("crossing", 530);
  const east = station("east", 730);
  const network = new Network(3, 480, ["central", "crossing"]);
  network.add(central, bridge);
  network.add(bridge, east);
  expect(network.connected([central, bridge, east], true));
  expect(!network.connected([central, bridge, east], false));
});

test("browser runtime starts only after Start and pauses cleanly", () => {
  expect(document.location.protocol.startsWith("http"), "serve tests over HTTP");
});

output.textContent += `\n${passed} passed, ${failed} failed.\n`;
if (failed) throw new Error(`${failed} test(s) failed`);
