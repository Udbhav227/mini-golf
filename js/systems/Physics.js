import { BALL, PHYSICS } from "../config.js";
import { closestPointOnSegment, distance } from "../core/math.js";

/** Fixed-step physics. Returns an outcome string; announces effects as events. */
export class Physics {
  constructor(bus) {
    this.bus = bus;
  }

  /** @returns {"rolling"|"stopped"|"sunk"|"water"} */
  step(ball, level, t) {
    ball.x += ball.vx * PHYSICS.step;
    ball.y += ball.vy * PHYSICS.step;
    this.#applyFriction(ball, level);
    for (const seg of level.segmentsAt(t)) this.#collideSegment(ball, seg);
    for (const bumper of level.bumpers) this.#collideBumper(ball, bumper);
    if (level.inWater(ball.x, ball.y)) return "water";
    if (this.#isCaptured(ball, level)) return "sunk";
    return ball.speed < BALL.stopSpeed ? "stopped" : "rolling";
  }

  #applyFriction(ball, level) {
    const sand = level.inSand(ball.x, ball.y);
    const k = Math.max(
      0,
      1 - (sand ? PHYSICS.sandFriction : PHYSICS.friction) * PHYSICS.step,
    );
    ball.vx *= k;
    ball.vy *= k;
    if (sand && Math.random() < 0.05)
      this.bus.emit("ball:sand", {
        x: ball.x,
        y: ball.y,
        vx: ball.vx,
        vy: ball.vy,
      });
  }

  /** Circle vs capsule. Reflection is computed relative to the wall's own velocity. */
  #collideSegment(ball, seg) {
    const p = closestPointOnSegment(seg, ball.x, ball.y);
    let nx = ball.x - p.x,
      ny = ball.y - p.y;
    const d = Math.hypot(nx, ny),
      reach = BALL.radius + seg.h;
    if (d >= reach) return;
    if (d < 1e-6) {
      nx = -(seg.by - seg.ay);
      ny = seg.bx - seg.ax;
      const m = Math.hypot(nx, ny);
      nx /= m;
      ny /= m;
    } else {
      nx /= d;
      ny /= d;
    }
    ball.x = p.x + nx * reach;
    ball.y = p.y + ny * reach;
    const wall = seg.w
      ? {
          x: -seg.w * (p.y - seg.cy) + seg.vx,
          y: seg.w * (p.x - seg.cx) + seg.vy,
        }
      : { x: seg.vx, y: seg.vy };
    const rx = ball.vx - wall.x,
      ry = ball.vy - wall.y,
      vn = rx * nx + ry * ny;
    if (vn >= 0) return;
    const k = (1 + BALL.wallBounce) * vn;
    ball.vx = rx - k * nx + wall.x;
    ball.vy = ry - k * ny + wall.y;
    if (-vn > 50)
      this.bus.emit("ball:wall", {
        x: p.x + nx * BALL.radius,
        y: p.y + ny * BALL.radius,
        nx,
        ny,
        impact: -vn,
        solid: seg.h === 0,
      });
  }

  #collideBumper(ball, bumper) {
    const dx = ball.x - bumper.x,
      dy = ball.y - bumper.y,
      d = Math.hypot(dx, dy),
      reach = BALL.radius + bumper.r;
    if (d >= reach) return;
    const nx = dx / d,
      ny = dy / d,
      vn = ball.vx * nx + ball.vy * ny;
    ball.x = bumper.x + nx * reach;
    ball.y = bumper.y + ny * reach;
    if (vn >= 0) return;
    ball.vx -= (1 + PHYSICS.bumperBounce) * vn * nx;
    ball.vy -= (1 + PHYSICS.bumperBounce) * vn * ny;
    this.bus.emit("ball:bumper", { x: ball.x, y: ball.y, nx, ny, bumper });
  }

  #isCaptured(ball, level) {
    return (
      distance(ball.x, ball.y, ...level.hole) < PHYSICS.holeRadius &&
      ball.speed < PHYSICS.captureSpeed
    );
  }
}
