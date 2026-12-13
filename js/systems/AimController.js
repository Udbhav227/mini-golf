import { BALL, WORLD } from "../config.js";

/** Holds the current aim and fires shots. Fed by pointer drags here and by GamepadController. */
export class AimController {
  vertical = false;
  enabled = false;
  current = null;
  #origin = null;
  constructor(canvas, bus) {
    this.canvas = canvas;
    this.bus = bus;
    canvas.addEventListener("pointerdown", (e) => this.#down(e));
    canvas.addEventListener(
      "pointermove",
      (e) => this.#origin && this.#drag(this.#toWorld(e)),
    );
    canvas.addEventListener("pointerup", () => this.fire());
    canvas.addEventListener("pointercancel", () => this.cancel());
  }
  get isDragging() {
    return this.#origin !== null;
  }
  set(dx, dy, power) {
    this.current = { dx, dy, power };
  }
  cancel() {
    this.current = null;
    this.#origin = null;
  }
  fire() {
    const shot = this.current;
    this.cancel();
    if (shot && shot.power >= BALL.minPower) this.bus.emit("aim:shoot", shot);
  }
  #toWorld(e) {
    const r = this.canvas.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width;
    const v = (e.clientY - r.top) / r.height;
    // Invert the quarter turn. A downward drag sends the putt up the screen.
    return this.vertical
      ? [(1 - v) * WORLD.width, u * WORLD.height]
      : [u * WORLD.width, v * WORLD.height];
  }
  #down(e) {
    if (!this.enabled) return;
    this.canvas.setPointerCapture(e.pointerId);
    this.#origin = this.#toWorld(e);
    this.#drag(this.#origin);
  }
  #drag([x, y]) {
    const vx = this.#origin[0] - x,
      vy = this.#origin[1] - y,
      len = Math.hypot(vx, vy) || 1;
    this.set(vx / len, vy / len, Math.min(len, BALL.dragMax) / BALL.dragMax);
  }
}
