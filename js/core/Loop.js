/** Owns requestAnimationFrame; separates update(dt) from render(). */
export class Loop {
  #previous = 0;
  constructor(update, render) { this.update = update; this.render = render; }
  start() { requestAnimationFrame(this.#frame); }
  #frame = (timestamp) => {
    const dt = Math.min((timestamp - this.#previous) / 1000 || 0, 0.05);
    this.#previous = timestamp;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.#frame);
  };
}
