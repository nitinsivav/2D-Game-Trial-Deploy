export const LEVELS = [
  {
    name: "Assembly Floor",
    limit: 0,
    spawn: { x: 90, y: 460 },
    exit: { x: 850, y: 440, w: 55, h: 50 },
    parts: [
      { x: 150, y: 120 },
      { x: 270, y: 410 },
      { x: 690, y: 130 },
      { x: 790, y: 370 },
    ],
    solids: [
      { x: 360, y: 100, w: 100, h: 280 },
      { x: 570, y: 180, w: 90, h: 240 },
    ],
    scanners: [{ x: 480, y: 80, angle: 0, speed: 0.35, range: 170 }],
    doors: [],
  },
  {
    name: "Lockdown Protocol",
    limit: 90,
    spawn: { x: 90, y: 460 },
    exit: { x: 850, y: 440, w: 55, h: 50 },
    parts: [
      { x: 150, y: 120 },
      { x: 300, y: 390 },
      { x: 460, y: 120 },
      { x: 630, y: 400 },
      { x: 760, y: 140 },
      { x: 810, y: 340 },
    ],
    solids: [
      { x: 260, y: 80, w: 45, h: 300 },
      { x: 490, y: 180, w: 45, h: 300 },
      { x: 710, y: 80, w: 45, h: 300 },
    ],
    scanners: [
      { x: 150, y: 80, angle: 0, speed: 0.45, range: 140 },
      { x: 620, y: 90, angle: 2, speed: -0.4, range: 150 },
      { x: 830, y: 280, angle: 4, speed: 0.38, range: 135 },
    ],
    doors: [
      { x: 260, y: 380, w: 45, h: 100, phase: 0 },
      { x: 490, y: 80, w: 45, h: 100, phase: 4 },
    ],
  },
];
