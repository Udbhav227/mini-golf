import { BORDER_WALLS } from "../config.js";
import { rectSegments, pointInRect, distance } from "../core/math.js";
import { createMover } from "./movers.js";

/** Runtime model of one hole, built from plain data. Answers spatial questions only. */
export class Level {
  constructor(def) {
    this.name = def.name;
    this.par = def.par;
    this.start = def.start;
    this.hole = def.hole;
    this.walls = [...BORDER_WALLS, ...def.walls];
    this.sand = def.sand;
    this.water = def.water;
    this.bumpers = def.bumpers.map(([x, y, r]) => ({ x, y, r, pulse: 0 }));
    this.movers = def.movers.map(createMover);
    this.staticSegments = this.walls.flatMap(rectSegments);
  }
  segmentsAt(t) {
    return [...this.staticSegments, ...this.movers.map((m) => m.segmentAt(t))];
  }
  inSand(x, y) {
    return this.sand.some((r) => pointInRect(r, x, y));
  }
  inWater(x, y) {
    return this.water.some((r) => pointInRect(r, x, y));
  }
  /** True if a decoration at (x,y) would not overlap gameplay objects. */
  isFree(x, y, margin) {
    const grow = ([rx, ry, rw, rh]) => [
      rx - margin,
      ry - margin,
      rw + margin * 2,
      rh + margin * 2,
    ];
    const blocked = [...this.walls, ...this.sand, ...this.water].some((r) =>
      pointInRect(grow(r), x, y),
    );
    return (
      !blocked &&
      this.bumpers.every((b) => distance(x, y, b.x, b.y) > b.r + margin) &&
      distance(x, y, ...this.start) > 30 &&
      distance(x, y, ...this.hole) > 50
    );
  }
}
