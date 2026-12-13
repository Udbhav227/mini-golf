import { WORLD, RENDER_SCALE, FAIRWAY_RECT } from "../config.js";
import { createRng } from "../core/math.js";

/** Pre-renders static scenery once per level onto an offscreen canvas (big perf win). */
export function buildBackground(level, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width * RENDER_SCALE;
  canvas.height = WORLD.height * RENDER_SCALE;
  const g = canvas.getContext("2d");
  g.scale(RENDER_SCALE, RENDER_SCALE);
  const rng = createRng(seed);
  paintRough(g, rng);
  paintBushes(g, rng);
  paintFairway(g, rng);
  paintGreens(g, level);
  paintEdgeShadows(g);
  return canvas;
}

function paintRough(g, rng) {
  const grad = g.createRadialGradient(400, 250, 120, 400, 250, 520);
  grad.addColorStop(0, "#2f7048");
  grad.addColorStop(1, "#12301f");
  g.fillStyle = grad;
  g.fillRect(0, 0, WORLD.width, WORLD.height);
  g.strokeStyle = "rgba(140,220,120,.22)";
  g.lineWidth = 1;
  for (let i = 0; i < 300; i++) {
    const x = rng() * WORLD.width,
      y = rng() * WORLD.height;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 2, y - 5);
    g.moveTo(x, y);
    g.lineTo(x + 2, y - 4);
    g.stroke();
  }
}

function paintBushes(g, rng) {
  const { width: w, height: h } = WORLD;
  for (let i = 0; i < 44; i++) {
    const edge = i % 4,
      along = rng() * (edge < 2 ? w : h),
      inset = 4 + rng() * 26,
      r = 8 + rng() * 9;
    const x = edge < 2 ? along : edge === 2 ? inset : w - inset;
    const y = edge < 2 ? (edge === 0 ? inset : h - inset) : along;
    g.fillStyle = "rgba(0,0,0,.3)";
    g.beginPath();
    g.arc(x + 3, y + 4, r, 0, 7);
    g.fill();
    g.fillStyle = ["#1f6b34", "#277d3c", "#2e8a44"][i % 3];
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.fillStyle = "rgba(190,255,170,.28)";
    g.beginPath();
    g.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, 7);
    g.fill();
    if (i % 5 === 0) {
      g.fillStyle = ["#fff", "#ffd54f", "#f48fb1"][i % 3];
      g.beginPath();
      g.arc(x + r * 0.2, y + r * 0.1, 2.2, 0, 7);
      g.fill();
    }
  }
}

function paintFairway(g, rng) {
  const f = FAIRWAY_RECT;
  for (let x = f.x; x < f.x + f.w; x += 40) {
    g.fillStyle = (x / 40) % 2 ? "#66c466" : "#5cb85c";
    g.fillRect(x, f.y, 40, f.h);
  }
  const light = g.createRadialGradient(400, 220, 40, 400, 250, 420);
  light.addColorStop(0, "rgba(255,255,200,.14)");
  light.addColorStop(1, "rgba(0,40,0,.18)");
  g.fillStyle = light;
  g.fillRect(f.x, f.y, f.w, f.h);
  g.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 500; i++)
    g.fillRect(f.x + rng() * f.w, f.y + rng() * f.h, 2, 2);
}

function paintGreens(g, level) {
  const [hx, hy] = level.hole,
    [sx, sy] = level.start;
  for (let i = 0, r = 48; r > 14; r -= 8, i++) {
    g.fillStyle = i % 2 ? "#78d378" : "#6ccb6c";
    g.beginPath();
    g.arc(hx, hy, r, 0, 7);
    g.fill();
  }
  g.fillStyle = "#3f9a4b";
  g.beginPath();
  g.arc(sx, sy, 17, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.6)";
  g.lineWidth = 2;
  g.stroke();
}

function paintEdgeShadows(g) {
  const shade = (x0, y0, x1, y1, rect) => {
    const grad = g.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, "rgba(0,30,0,.35)");
    grad.addColorStop(1, "rgba(0,30,0,0)");
    g.fillStyle = grad;
    g.fillRect(...rect);
  };
  shade(0, 60, 0, 90, [60, 60, 680, 30]);
  shade(0, 440, 0, 410, [60, 410, 680, 30]);
  shade(60, 0, 90, 0, [60, 60, 30, 380]);
  shade(740, 0, 710, 0, [710, 60, 30, 380]);
}
