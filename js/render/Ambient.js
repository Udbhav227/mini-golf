import { WORLD, AMBIENT } from "../config.js";
import { clamp, createRng } from "../core/math.js";

const PETAL_COLORS = ["#ffffff", "#ffd54f", "#f48fb1", "#ce93d8", "#ff8a65"];
const WING_COLORS = ["#ffb300", "#ff7043", "#42a5f5", "#ab47bc", "#ffee58"];

export class Flower {
  constructor(x, y, color, size, phase) {
    Object.assign(this, { x, y, color, size, phase });
  }
  draw(ctx, t) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.sin(t * 1.6 + this.phase) * 0.25);
    ctx.fillStyle = "rgba(0,0,0,.15)";
    ctx.beginPath();
    ctx.arc(1.5, 2, this.size + 2, 0, 7);
    ctx.fill();
    ctx.fillStyle = this.color;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * this.size,
        Math.sin(a) * this.size,
        this.size * 0.7,
        0,
        7,
      );
      ctx.fill();
    }
    ctx.fillStyle = "#f9a825";
    ctx.beginPath();
    ctx.arc(0, 0, this.size * 0.5, 0, 7);
    ctx.fill();
    ctx.restore();
  }
}

export class Butterfly {
  constructor(rng) {
    this.x = rng() * WORLD.width;
    this.y = rng() * WORLD.height;
    this.angle = rng() * Math.PI * 2;
    this.turn = 0;
    this.flap = rng() * 6;
    this.speed =
      AMBIENT.butterflySpeed[0] +
      rng() * (AMBIENT.butterflySpeed[1] - AMBIENT.butterflySpeed[0]);
    this.color = WING_COLORS[Math.floor(rng() * WING_COLORS.length)];
  }
  update(dt) {
    this.turn = clamp(this.turn + (Math.random() - 0.5) * dt * 4, -0.8, 0.8);
    this.angle += this.turn * dt;
    this.#steerInside(dt);
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
    this.flap += dt * AMBIENT.flapRate;
  }
  #steerInside(dt) {
    const m = 40,
      { width: w, height: h } = WORLD;
    if (this.x > m && this.x < w - m && this.y > m && this.y < h - m) return;
    const diff = Math.atan2(h / 2 - this.y, w / 2 - this.x) - this.angle;
    this.angle += Math.atan2(Math.sin(diff), Math.cos(diff)) * dt * 2;
  }
  draw(ctx) {
    this.#paint(ctx, 6, 9, "rgba(0,0,0,.18)");
    this.#paint(ctx, 0, 0, this.color);
  }
  #paint(ctx, ox, oy, color) {
    const open = 0.25 + 0.75 * Math.abs(Math.sin(this.flap));
    ctx.save();
    ctx.translate(this.x + ox, this.y + oy);
    ctx.rotate(this.angle + Math.PI / 2);
    ctx.fillStyle = color;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * open, 1);
      ctx.beginPath();
      ctx.ellipse(5, -3, 5, 4, -0.4, 0, 7);
      ctx.ellipse(4, 4, 3.5, 3, 0.4, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = oy ? color : "#2b2b2b";
    ctx.fillRect(-0.8, -5, 1.6, 10);
    ctx.restore();
  }
}

/** Living decoration: flowers on the fairway and butterflies fluttering over the course. */
export class Ambient {
  constructor(level, seed) {
    const rng = createRng(seed);
    this.flowers = Ambient.#scatter(level, rng);
    this.butterflies = Array.from(
      { length: AMBIENT.butterflies },
      () => new Butterfly(rng),
    );
  }
  update(dt) {
    this.butterflies.forEach((b) => b.update(dt));
  }
  drawFlowers(ctx, t) {
    this.flowers.forEach((f) => f.draw(ctx, t));
  }
  drawButterflies(ctx) {
    this.butterflies.forEach((b) => b.draw(ctx));
  }

  static #scatter(level, rng) {
    const flowers = [];
    for (let cluster = 0; cluster < 14; cluster++) {
      const cx = 70 + rng() * 660,
        cy = 70 + rng() * 360;
      if (!level.isFree(cx, cy, 16)) continue;
      const color = PETAL_COLORS[cluster % PETAL_COLORS.length];
      for (let i = 0; i < 3 + Math.floor(rng() * 3); i++) {
        const x = cx + (rng() - 0.5) * 36,
          y = cy + (rng() - 0.5) * 36;
        if (level.isFree(x, y, 12))
          flowers.push(new Flower(x, y, color, 2.2 + rng() * 1.2, rng() * 6));
      }
    }
    return flowers;
  }
}
