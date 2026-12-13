import { WORLD } from "../config.js";
import { createRng, easeOutCubic } from "../core/math.js";
import { Butterfly, Flower } from "./Ambient.js";

const MENU_PETALS = ["#ffffff", "#ffd54f", "#f48fb1", "#ce93d8", "#ff8a65"];
const DEMO_CYCLE = 6;

/** Dedicated title-screen scene (its own world, not a dimmed level): sunny hills + a looping demo putt. */
export class MenuScene {
  constructor() {
    const rng = createRng(11);
    this.butterflies = Array.from({ length: 3 }, () => new Butterfly(rng));
    this.clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 190,
      y: 40 + rng() * 120,
      scale: 0.7 + rng() * 0.7,
      speed: 5 + rng() * 7,
    }));
    this.flowers = Array.from(
      { length: 26 },
      (_, i) =>
        new Flower(
          20 + rng() * 760,
          385 + rng() * 100,
          MENU_PETALS[i % 5],
          3 + rng() * 2,
          rng() * 6,
        ),
    );
  }
  update(dt) {
    this.butterflies.forEach((b) => b.update(dt));
  }

  draw(ctx, t) {
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);
    // Only the menu stretches to the viewport. Keep the sun, ball and flowers round.
    const ratio = ctx.canvas.clientWidth / ctx.canvas.clientHeight;
    const aspect = WORLD.width / WORLD.height;
    this.sx = Math.min(1, aspect / ratio);
    this.sy = Math.min(1, ratio / aspect);
    this.portrait = ratio <= 1;
    this.#sky(ctx, t);
    this.#hills(ctx);
    this.#ground(ctx);
    for (const f of this.flowers) this.#place(ctx, f.x, f.y, () => f.draw(ctx, t));
    for (const b of this.butterflies) this.#place(ctx, b.x, b.y, () => b.draw(ctx));
    this.#demo(ctx, t);
    const v = ctx.createRadialGradient(400, 250, 220, 400, 250, 520);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,40,20,.28)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  #place(ctx, x, y, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.sx, this.sy);
    ctx.translate(-x, -y);
    draw();
    ctx.restore();
  }

  #sky(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, "#5fb8ff");
    sky.addColorStop(1, "#e6f7ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    const pulse = 1 + Math.sin(t * 1.2) * 0.05;
    ctx.save();
    ctx.translate(this.portrait ? 104 : 581, this.portrait ? 63 : 83);
    ctx.scale(this.sx, this.sy);
    const sun = ctx.createRadialGradient(0, 0, 5, 0, 0, 110 * pulse);
    sun.addColorStop(0, "rgba(255,250,200,1)");
    sun.addColorStop(0.3, "rgba(255,240,150,.7)");
    sun.addColorStop(1, "rgba(255,240,150,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(-120, -120, 240, 240);
    ctx.fillStyle = "#fff8c4";
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, 7);
    ctx.fill();
    ctx.restore();
    this.clouds.forEach((c) => {
      const x = ((c.x + t * c.speed) % (WORLD.width + 240)) - 120;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      [
        [0, 0, 26],
        [24, -8, 22],
        [48, 0, 26],
        [22, 8, 24],
      ].forEach(([dx, dy, r]) => {
        ctx.beginPath();
        ctx.ellipse(x + dx * c.scale * this.sx, c.y + dy * c.scale * this.sy,
          r * c.scale * this.sx, r * c.scale * this.sy, 0, 0, 7);
        ctx.fill();
      });
    });
  }

  #hills(ctx) {
    [
      { c: "#8fd19e", b: 300, a: 22, f: 0.011, p: 0 },
      { c: "#5fba72", b: 335, a: 18, f: 0.016, p: 2 },
      { c: "#3f9a55", b: 365, a: 14, f: 0.02, p: 4 },
    ].forEach((h) => {
      ctx.fillStyle = h.c;
      ctx.beginPath();
      ctx.moveTo(0, WORLD.height);
      for (let x = 0; x <= WORLD.width; x += 10)
        ctx.lineTo(x, h.b + Math.sin(x * h.f + h.p) * h.a);
      ctx.lineTo(WORLD.width, WORLD.height);
      ctx.fill();
    });
  }

  #ground(ctx) {
    const g = ctx.createLinearGradient(0, 372, 0, WORLD.height);
    g.addColorStop(0, "#6fc971");
    g.addColorStop(1, "#3f9a4b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 372, WORLD.width, WORLD.height - 372);
    ctx.fillStyle = "rgba(0,0,0,.05)";
    for (let x = 0; x < WORLD.width; x += 50)
      if ((x / 50) % 2) ctx.fillRect(x, 372, 50, WORLD.height - 372);
  }

  #demo(ctx, t) {
    ctx.save();
    const zoom = this.portrait ? 0.95 : 0.78;
    ctx.scale(this.sx * zoom, this.sy * zoom);
    const hx = 714 / (this.sx * zoom),
      hy = (this.portrait ? 470 : 451) / (this.sy * zoom),
      sx = (this.portrait ? 95 : 365) / (this.sx * zoom),
      sy = hy + 12,
      c = t % DEMO_CYCLE;
    ctx.fillStyle = "#2a4a2a";
    ctx.beginPath();
    ctx.ellipse(hx, hy, 19, 8, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.ellipse(hx, hy, 15, 6, 0, 0, 7);
    ctx.fill();
    const wave = Math.sin(t * 5) * 3;
    ctx.strokeStyle = "#eee";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx, hy - 78);
    ctx.stroke();
    ctx.fillStyle = "#e53935";
    ctx.beginPath();
    ctx.moveTo(hx, hy - 78);
    ctx.quadraticCurveTo(
      hx + 18,
      hy - 78 + wave,
      hx + 40,
      hy - 66 + wave * 0.6,
    );
    ctx.quadraticCurveTo(hx + 18, hy - 58 + wave, hx, hy - 52);
    ctx.fill();

    let x = sx,
      y = sy,
      z = 0,
      scale = 1;
    const trail = [];
    if (c < 0.6) {
      const k = c / 0.6;
      z = 70 * (1 - k * k);
    } else if (c < 1) {
      /* waiting on the tee */
    } else if (c < 2.8) {
      const p = easeOutCubic((c - 1) / 1.8);
      x = sx + (hx - sx) * p;
      y = sy + (hy - sy) * p;
      for (let i = 1; i <= 10; i++) {
        const q = Math.max(0, p - i * 0.025);
        trail.push([sx + (hx - sx) * q, sy + (hy - sy) * q, 1 - i / 11]);
      }
    } else if (c < 3.4) {
      const q = (c - 2.8) / 0.6;
      x = hx + Math.cos(q * 12) * (1 - q) * 8;
      y = hy;
      scale = 1 - q * q;
    } else scale = 0;
    trail.forEach(([tx, ty, a]) => {
      ctx.fillStyle = `rgba(200,230,255,${a * 0.5})`;
      ctx.beginPath();
      ctx.arc(tx, ty - 8, 8 * a, 0, 7);
      ctx.fill();
    });
    if (scale > 0) {
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.beginPath();
      ctx.ellipse(x, y, 9 * scale, 3.5 * scale, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y - 8 * scale - z, 8 * scale, 0, 7);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.12)";
      ctx.beginPath();
      ctx.arc(x + 2, y - 6 * scale - z, 5 * scale, 0, 7);
      ctx.fill();
    }
    if (c > 3.3 && c < 4.4) {
      const q = c - 3.3;
      ctx.strokeStyle = `rgba(255,235,120,${1 - q / 1.1})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 15 + q * 60, 6 + q * 24, 0, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  }
}
