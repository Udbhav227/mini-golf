import { Vector2 } from "../math/Vector2.js";

const left = 20;
const top = 100;
const laneWidth = 160;
const bumperCut = 90;
const bumperTop = new Vector2(left + bumperCut, top);
const bumperLeft = new Vector2(left, top + bumperCut);

export const level02 = {
  id: 2,
  // The angled first edge is the exposed face of the wooden bumper.
  outline: [
    bumperLeft,
    bumperTop,
    new Vector2(380, top),
    new Vector2(380, top + laneWidth),
    new Vector2(left + laneWidth, top + laneWidth),
    new Vector2(left + laneWidth, 620),
    new Vector2(left, 620),
  ],
  wood: [new Vector2(left, top), bumperTop, bumperLeft],
  spawn: { x: left + laneWidth / 2, y: 565 },
  hole: { x: 330, y: top + laneWidth / 2, radius: 13 },
  flag: true,
  obstacles: [],
};
