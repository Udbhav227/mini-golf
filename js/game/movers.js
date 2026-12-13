/** Strategy pattern: every mover exposes segmentAt(t); physics never cares which kind it is. */
export class SpinningBlade {
  constructor({ x, y, len, w }) {
    Object.assign(this, { x, y, len, w });
    this.hub = { x, y };
  }
  segmentAt(t) {
    const a = this.w * t,
      dx = Math.cos(a) * this.len,
      dy = Math.sin(a) * this.len;
    return {
      ax: this.x - dx,
      ay: this.y - dy,
      bx: this.x + dx,
      by: this.y + dy,
      h: 4,
      w: this.w,
      cx: this.x,
      cy: this.y,
      vx: 0,
      vy: 0,
    };
  }
}

export class SlidingBarrier {
  constructor({ x, cy, amp, len, sp }) {
    Object.assign(this, { x, cy, amp, len, sp });
    this.hub = null;
  }
  segmentAt(t) {
    const y = this.cy + this.amp * Math.sin(this.sp * t);
    const vy = this.amp * this.sp * Math.cos(this.sp * t);
    return {
      ax: this.x,
      ay: y - this.len / 2,
      bx: this.x,
      by: y + this.len / 2,
      h: 6,
      w: 0,
      cx: 0,
      cy: 0,
      vx: 0,
      vy,
    };
  }
}

/** Factory: level data -> behaviour object. */
const MOVER_TYPES = { spinner: SpinningBlade, slider: SlidingBarrier };
export const createMover = (def) => new MOVER_TYPES[def.type](def);
