// Levels are pure data. Adding a hole = adding one object (no engine changes).
export const LEVEL_DEFS = [
  {
    name: "Zig Zag",
    par: 3,
    start: [110, 250],
    hole: [680, 250],
    walls: [
      [300, 60, 24, 250],
      [500, 190, 24, 250],
    ],
    sand: [],
    water: [],
    bumpers: [],
    movers: [],
  },
  {
    name: "Water Crossing",
    par: 3,
    start: [110, 250],
    hole: [690, 250],
    walls: [],
    sand: [
      [150, 190, 70, 120],
      [500, 60, 120, 120],
      [500, 320, 120, 120],
    ],
    water: [
      [340, 60, 110, 170],
      [340, 270, 110, 170],
    ],
    bumpers: [[585, 250, 20]],
    movers: [],
  },
  {
    name: "Windmill Run",
    par: 4,
    start: [100, 250],
    hole: [700, 250],
    walls: [
      [330, 60, 24, 150],
      [330, 290, 24, 150],
    ],
    sand: [
      [640, 60, 100, 90],
      [640, 350, 100, 90],
    ],
    water: [
      [420, 60, 80, 60],
      [420, 380, 80, 60],
    ],
    bumpers: [
      [650, 180, 16],
      [650, 320, 16],
    ],
    movers: [
      { type: "spinner", x: 342, y: 250, len: 52, w: 1.6 },
      { type: "slider", x: 570, cy: 250, amp: 130, len: 90, sp: 1.1 },
    ],
  },
];
