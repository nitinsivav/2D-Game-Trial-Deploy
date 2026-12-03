const leftBumper = [277, 233, 383, 367];
const rightBumper = [683, 367, 789, 233];

export const levels = [
  {
    name: "Crystal Awakening",
    a: 80, b: 30, time: 90, drift: 0.06, hold: 3,
    launcher: { x: 480, y: 430 },
    valves: [{ x: 240, y: 130, direction: "ab", label: "A → B" }, { x: 720, y: 130, direction: "ba", label: "B → A" }],
    bumpers: [leftBumper, rightBumper],
    hints: [{ x: 330, y: 300, label: "A → B bank" }, { x: 630, y: 300, label: "B → A bank" }],
    shards: [],
  },
  {
    name: "Resonant Depths",
    a: 80, b: 30, time: 120, drift: 0.12, hold: 5,
    launcher: { x: 480, y: 430 },
    valves: [{ x: 240, y: 130, direction: "ab", label: "A → B" }, { x: 720, y: 130, direction: "ba", label: "B → A" }],
    bumpers: [leftBumper, rightBumper, [430, 250, 530, 250]],
    hints: [{ x: 330, y: 300, label: "A → B bank" }, { x: 630, y: 300, label: "B → A bank" }],
    shards: [{ x: 420, y: 190, dx: 50, dy: 0, min: 360, max: 600 }, { x: 300, y: 365, dx: 0, dy: 45, min: 300, max: 390 }, { x: 660, y: 365, dx: 0, dy: -45, min: 300, max: 390 }],
  },
];
