import { CONFIG } from "../config.js";

export class GameLoop {
  constructor(update, render) {
    this.update = update;
    this.render = render;

    this.lastTime = null;
    this.accumulator = 0;
    this.running = false;
    this.frameId = null;

    this.loop = this.loop.bind(this);
  }

  start() {
    if (this.running) return;

    this.running = true;
    this.lastTime = null;
    this.accumulator = 0;

    this.frameId = requestAnimationFrame(this.loop);
  }

  loop(currentTime) {
    if (!this.running) return;

    if (this.lastTime === null) {
      this.lastTime = currentTime;
    }

    let deltaTime = (currentTime - this.lastTime) / 1000;

    this.lastTime = currentTime;

    deltaTime = Math.min(deltaTime, 0.1);

    this.accumulator += deltaTime;

    while (this.accumulator >= CONFIG.FIXED_DT) {
      this.update(CONFIG.FIXED_DT);

      this.accumulator -= CONFIG.FIXED_DT;
    }

    this.render();

    this.frameId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }
}
