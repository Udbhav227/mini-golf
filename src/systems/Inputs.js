import { Vector2 } from "../math/Vector2.js";
import { CONFIG } from "../config.js";

export class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;

    this.dragging = false;
    this.pointerId = null;
    this.pointer = new Vector2();

    canvas.addEventListener("pointerdown", (e) => this.onDown(e));
    canvas.addEventListener("pointermove", (e) => this.onMove(e));
    canvas.addEventListener("pointerup", (e) => this.onUp(e));
    canvas.addEventListener("pointercancel", (e) => this.onCancel(e));
    canvas.addEventListener("lostpointercapture", (e) => this.onCancel(e));
  }

  getPointer(event) {
    const rect = this.canvas.getBoundingClientRect();

    return new Vector2(
      ((event.clientX - rect.left) * CONFIG.WIDTH) / rect.width,
      ((event.clientY - rect.top) * CONFIG.HEIGHT) / rect.height,
    );
  }

  onDown(event) {
    if (this.dragging || event.button !== 0 || !this.game.canShoot()) return;

    const pointer = this.getPointer(event);

    const ball = this.game.ball;

    const distance = pointer.distance(ball.position);

    if (distance <= ball.radius + 14 || (
      event.pointerType === "touch" &&
      distance <= (24 * CONFIG.WIDTH) / this.canvas.getBoundingClientRect().width
    )) {
      this.dragStart = pointer;
      this.pointer = pointer;
      this.dragging = true;
      this.pointerId = event.pointerId;

      this.canvas.setPointerCapture(event.pointerId);
    }
  }

  onMove(event) {
    if (!this.dragging || event.pointerId !== this.pointerId) return;

    this.pointer = this.getPointer(event);
  }

  onUp(event) {
    if (!this.dragging || event.pointerId !== this.pointerId) return;

    this.pointer = this.getPointer(event);

    const shot = this.getShotVector();

    this.cancel();

    this.game.shoot(shot);
  }

  onCancel(event) {
    if (event.pointerId === this.pointerId) {
      this.cancel();
    }
  }

  cancel() {
    const id = this.pointerId;

    this.dragging = false;
    this.pointerId = null;

    if (id !== null && this.canvas.hasPointerCapture(id)) {
      this.canvas.releasePointerCapture(id);
    }
  }

  getShotVector() {
    const drag = this.dragStart.sub(this.pointer);

    const distance = Math.min(drag.length(), CONFIG.MAX_DRAG);

    return drag.normalize().scale(distance * CONFIG.SHOT_POWER);
  }
}
