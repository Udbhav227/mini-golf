import { WORLD, RENDER_SCALE, FAIRWAY_RECT } from "../config.js";
import { createRng } from "../core/math.js";

/** Cache the static course art once per hole. */
export function buildBackground(level, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width * RENDER_SCALE;
  canvas.height = WORLD.height * RENDER_SCALE;
  const g = canvas.getContext("2d");
  g.scale(RENDER_SCALE, RENDER_SCALE);
  const rng = createRng(seed);
  paintRough(g, rng);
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
  paintGrass(g, rng, WORLD.width, WORLD.height, 300, 0.22);
}

/** Use the same grass texture inside and outside the game canvas. */
export function paintGrass(ctx, rng, width, height, count, opacity) {
  ctx.strokeStyle = `rgba(140,220,120,${opacity})`;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = rng() * width, y = rng() * height;
    ctx.moveTo(x - 2, y - 5);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 2, y - 4);
  }
  ctx.stroke();
}

function paintFairway(g, rng) {
  const f = FAIRWAY_RECT;
  g.fillStyle = "#66c466";
  g.fillRect(f.x, f.y, f.w, f.h);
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
