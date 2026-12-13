import { WORLD } from "../config.js";
import { createRng } from "../core/math.js";
import { Flower } from "./Ambient.js";
import { paintGrass } from "./Background.js";

/** Extend the rough across the window without touching the course bitmap or hit area. */
export function surroundCourse(canvas, course) {
  const ctx = canvas.getContext("2d");
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    ctx.scale(density, density);

    const rect = course.getBoundingClientRect();
    const scale = Math.max(rect.width, rect.height) / WORLD.width;
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const grass = ctx.createRadialGradient(cx, cy, 0, cx, cy, 500 * scale);
    grass.addColorStop(0, "#2f7048");
    grass.addColorStop(0.45, "#275f3d");
    grass.addColorStop(0.6, "#1e4c31");
    grass.addColorStop(0.8, "#143523");
    grass.addColorStop(1, "#0e281b");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, w, h);

    const rng = createRng(47);
    paintGrass(ctx, rng, w, h, w * h / 1600, 0.15);
    paintScreenBorder(ctx, rng, w, h);
  });
  observer.observe(canvas);
  observer.observe(course);
}

/** Anchor these trees to the window edges, independent of the course and its rotation. */
function paintScreenBorder(ctx, rng, w, h) {
  const circle = (x, y, radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const shades = ["#18502e", "#20653a", "#23753a"];
  const petals = ["#ffdb68", "#f998ae", "#fff8c6"];
  const size = Math.min(w, h, 850) / 850;
  for (let edge = 0; edge < 4; edge++) {
    const length = edge % 2 ? h : w;
    const clusters = Math.ceil(length / (size * 195));
    for (let j = 0; j <= clusters; j++) {
      const center = (j + (rng() - 0.5) * 0.35) * length / clusters;
      for (let i = 0; i < 7; i++) {
        const r = (36 - i * 4 + rng() * 12) * size;
        const along = center + (rng() - 0.5) * 134 * size;
        const inset = (rng() * 35 - 12 + i * 3) * size;
        const x = edge % 2 ? (edge === 1 ? inset : w - inset) : along;
        const y = edge % 2 ? along : (edge === 0 ? inset : h - inset);
        circle(x + r * 0.22, y + r * 0.26, r, "rgba(0,0,0,.28)");
        circle(x, y, r, shades[i % 3]);
        circle(x - r * 0.3, y - r * 0.3, r * 0.56, "rgba(180,250,148,.16)");
        if (i === 5 && j % 2 === 0) {
          new Flower(x, y, petals[j % 3], 4 * size, 0).draw(ctx, 0);
        }
      }
    }
  }
}
