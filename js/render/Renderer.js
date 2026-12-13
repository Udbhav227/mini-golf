import { WORLD, BALL, PHYSICS, RENDER_SCALE, BANNER_TIME } from "../config.js";
import { clamp, easeOutBack, easeOutCubic } from "../core/math.js";
import { buildBackground } from "./Background.js";
import { MenuScene } from "./MenuScene.js";

/** Draws a read-only "frame" snapshot. Contains zero game logic. */
export class Renderer {
  vertical = false;
  #ctx;
  #background = null;
  #backgroundLevel = null;
  #menu = new MenuScene();
  constructor(canvas) {
    canvas.width = WORLD.width * RENDER_SCALE;
    canvas.height = WORLD.height * RENDER_SCALE;
    this.#ctx = canvas.getContext("2d");
    this.#ctx.scale(RENDER_SCALE, RENDER_SCALE);
  }

  updateMenu(dt) {
    this.#menu.update(dt);
  }

  // Counter-rotate screen-facing details around their anchor on the course.
  #uprightAt(x, y) {
    if (!this.vertical) return;
    this.#ctx.translate(x, y);
    this.#ctx.rotate(Math.PI / 2);
    this.#ctx.translate(-x, -y);
  }

  draw(f) {
    const ctx = this.#ctx;
    if (f.inMenu) {
      this.#menu.draw(ctx, f.t);
      return;
    }
    if (f.level !== this.#backgroundLevel) {
      this.#background = buildBackground(f.level, f.levelIndex + 1);
      this.#backgroundLevel = f.level;
    }
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);
    ctx.save();
    const s = f.effects.shake;
    if (s > 0)
      ctx.translate(
        (Math.random() - 0.5) * s * 2,
        (Math.random() - 0.5) * s * 2,
      );
    ctx.drawImage(this.#background, 0, 0, WORLD.width, WORLD.height);
    const fade = clamp((f.intro - 0.25) / 0.5, 0, 1);
    ctx.globalAlpha = fade;
    this.#sand(f.level);
    this.#water(f.level, f.t);
    f.ambient.drawFlowers(ctx, f.t);
    ctx.globalAlpha = 1;
    this.#hole(f);
    this.#walls(f.level, f.intro);
    ctx.globalAlpha = fade;
    this.#bumpers(f.level);
    this.#movers(f.level, f.t);
    ctx.globalAlpha = 1;
    this.#flag(f);
    this.#trail(f.effects.trail);
    this.#ball(f.ball);
    this.#aim(f);
    this.#effects(f.effects);
    f.ambient.drawButterflies(ctx);
    this.#iris(f);
    this.#banner(f);
    this.#popups(f.effects);
    this.#atmosphere(f.t);
    ctx.restore();
  }

  #sand(level) {
    const ctx = this.#ctx;
    level.sand.forEach((r) => {
      ctx.fillStyle = "#e8d198";
      ctx.fillRect(...r);
      ctx.strokeStyle = "#c9ad6a";
      ctx.lineWidth = 3;
      ctx.strokeRect(r[0] + 1.5, r[1] + 1.5, r[2] - 3, r[3] - 3);
      ctx.fillStyle = "#cdb577";
      for (let x = r[0]; x < r[0] + r[2]; x += 9)
        for (let y = r[1]; y < r[1] + r[3]; y += 9)
          if (Math.sin(x * 12.9 + y * 78.2) > 0.4)
            ctx.fillRect(x + 3, y + 3, 2, 2);
    });
  }

  #water(level, t) {
    const ctx = this.#ctx;
    level.water.forEach((r) => {
      const grad = ctx.createLinearGradient(
        r[0],
        r[1],
        r[0] + r[2],
        r[1] + r[3],
      );
      grad.addColorStop(0, "#52aaf5");
      grad.addColorStop(1, "#2870c0");
      ctx.fillStyle = grad;
      ctx.fillRect(...r);
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 3;
      ctx.strokeRect(r[0] + 1.5, r[1] + 1.5, r[2] - 3, r[3] - 3);
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 1.5;
      for (let y = r[1] + 10; y < r[1] + r[3]; y += 16) {
        ctx.beginPath();
        for (let x = r[0]; x <= r[0] + r[2]; x += 6) {
          const yy = y + Math.sin(x * 0.12 + t * 3 + y) * 2;
          x === r[0] ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    });
  }

  #hole({ level, t, sinking, sinkT }) {
    const ctx = this.#ctx,
      [hx, hy] = level.hole,
      glow = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255,235,120,${0.12 + glow * 0.12 + (sinking ? 0.3 : 0)})`;
    ctx.beginPath();
    ctx.arc(
      hx,
      hy,
      PHYSICS.holeRadius + 8 + glow * 3 + (sinking ? sinkT * 24 : 0),
      0,
      7,
    );
    ctx.fill();
    ctx.fillStyle = "#2a4a2a";
    ctx.beginPath();
    ctx.arc(hx, hy, PHYSICS.holeRadius + 3, 0, 7);
    ctx.fill();
    const pit = ctx.createRadialGradient(
      hx,
      hy - 3,
      1,
      hx,
      hy,
      PHYSICS.holeRadius,
    );
    pit.addColorStop(0, "#000");
    pit.addColorStop(1, "#222");
    ctx.fillStyle = pit;
    ctx.beginPath();
    ctx.arc(hx, hy, PHYSICS.holeRadius, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /** Walls drop into place one after another at the start of a hole. */
  #walls(level, intro) {
    const ctx = this.#ctx;
    level.walls.forEach((r, i) => {
      const p = clamp((intro - i * 0.07) / 0.5, 0, 1);
      ctx.save();
      ctx.globalAlpha = p;
      const drop = (1 - easeOutBack(p)) * 36;
      if (this.vertical) ctx.translate(drop, 0);
      else ctx.translate(0, -drop);
      this.#woodBlock(r);
      ctx.restore();
    });
  }
  #woodBlock(r) {
    const ctx = this.#ctx;
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.fillRect(r[0] + 5, r[1] + 8, r[2], r[3]);
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fillRect(r[0] + 2, r[1] + 4, r[2], r[3]);
    const grad = ctx.createLinearGradient(r[0], r[1], r[0] + r[2], r[1] + r[3]);
    grad.addColorStop(0, "#b07a40");
    grad.addColorStop(1, "#7a4a1f");
    ctx.fillStyle = grad;
    ctx.fillRect(...r);
    ctx.strokeStyle = "rgba(60,30,5,.45)";
    ctx.lineWidth = 1;
    const horizontal = r[2] > r[3];
    for (let p = 36; p < (horizontal ? r[2] : r[3]); p += 36) {
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(r[0] + p, r[1]);
        ctx.lineTo(r[0] + p, r[1] + r[3]);
      } else {
        ctx.moveTo(r[0], r[1] + p);
        ctx.lineTo(r[0] + r[2], r[1] + p);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,225,170,.4)";
    ctx.fillRect(r[0], r[1], r[2], 2.5);
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.fillRect(r[0], r[1] + r[3] - 2.5, r[2], 2.5);
  }

  #bumpers(level) {
    const ctx = this.#ctx;
    level.bumpers.forEach((b) => {
      const r = b.r * (1 + b.pulse * 0.25);
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.beginPath();
      ctx.arc(b.x + 3, b.y + 5, r, 0, 7);
      ctx.fill();
      ctx.shadowColor = "#ffb300";
      ctx.shadowBlur = b.pulse * 28;
      ctx.fillStyle = "#ffb300";
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#e65100";
      ctx.beginPath();
      ctx.arc(b.x, b.y, r * 0.45, 0, 7);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  #movers(level, t) {
    const ctx = this.#ctx;
    ctx.lineCap = "round";
    level.movers.forEach((m) => {
      const s = m.segmentAt(t);
      ctx.strokeStyle = "#c62828";
      ctx.lineWidth = s.h * 2 + 2;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.lineTo(s.bx, s.by);
      ctx.stroke();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (m.hub) {
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(m.hub.x, m.hub.y, 7, 0, 7);
        ctx.fill();
      }
    });
  }

  #flag({ level, t }) {
    const ctx = this.#ctx,
      [hx, hy] = level.hole,
      w1 = Math.sin(t * 5) * 2.5,
      w2 = Math.sin(t * 5 + 1) * 2;
    ctx.save();
    this.#uprightAt(hx, hy);
    ctx.strokeStyle = "#eee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx, hy - 38);
    ctx.stroke();
    ctx.fillStyle = "#e53935";
    ctx.beginPath();
    ctx.moveTo(hx, hy - 38);
    ctx.quadraticCurveTo(hx + 10, hy - 38 + w1, hx + 22, hy - 31 + w2);
    ctx.quadraticCurveTo(hx + 10, hy - 27 + w1, hx, hy - 24);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(hx, hy - 39, 2, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  #trail(trail) {
    const ctx = this.#ctx;
    ctx.lineCap = "round";
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1],
        b = trail[i],
        f = i / trail.length,
        sp = Math.min(b.speed / BALL.maxSpeed, 1);
      ctx.strokeStyle = `hsla(${200 - sp * 170},95%,${70 - sp * 10}%,${f * 0.6 * (0.3 + sp)})`;
      ctx.lineWidth = BALL.radius * 2 * f * (0.5 + sp * 0.6);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  #ball(ball) {
    if (ball.scale <= 0) return;
    const ctx = this.#ctx,
      r = BALL.radius * ball.scale,
      speed = ball.speed / BALL.maxSpeed,
      lift = ball.z;
    ctx.save();
    this.#uprightAt(ball.x, ball.y);
    ctx.fillStyle = `rgba(0,0,0,${0.3 * Math.max(0, 1 - lift / 140)})`;
    ctx.beginPath();
    ctx.ellipse(
      ball.x + 2,
      ball.y + 3,
      r * (1 + lift / 200),
      r * 0.7 * (1 + lift / 200),
      0,
      0,
      7,
    );
    ctx.fill();
    ctx.translate(0, -lift);
    if (speed > 0.02) {
      ctx.translate(ball.x, ball.y);
      ctx.rotate(Math.atan2(ball.vy, ball.vx) - (this.vertical ? Math.PI / 2 : 0));
      ctx.scale(1 + speed * 0.3, 1 - speed * 0.12);
      ctx.translate(-ball.x, -ball.y);
    }
    const grad = ctx.createRadialGradient(
      ball.x - 2,
      ball.y - 2,
      1,
      ball.x,
      ball.y,
      BALL.radius,
    );
    grad.addColorStop(0, "#fff");
    grad.addColorStop(1, "#cfd8dc");
    ctx.shadowColor = "#ffcc80";
    ctx.shadowBlur = speed * 16;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  #aim({ aim, ball, t, sinking }) {
    const ctx = this.#ctx;
    if (!aim) {
      if (!sinking && ball.speed === 0) this.#readyRing(ball, t);
      return;
    }
    const len = 40 + aim.power * 150;
    ctx.setLineDash([2, 8]);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(ball.x + aim.dx * len, ball.y + aim.dy * len);
    ctx.stroke();
    ctx.setLineDash([]);
    const bx = ball.x - 30,
      by = ball.y - 26;
    ctx.save();
    this.#uprightAt(ball.x, ball.y);
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(bx, by, 60, 8);
    ctx.fillStyle = `hsl(${120 - aim.power * 120},85%,50%)`;
    ctx.fillRect(bx, by, 60 * aim.power, 8);
    ctx.restore();
  }
  #readyRing(ball, t) {
    const ctx = this.#ctx,
      p = (Math.sin(t * 4) + 1) / 2;
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.35 * p})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius + 4 + p * 5, 0, 7);
    ctx.stroke();
  }

  #effects({ ripples, parts }) {
    const ctx = this.#ctx;
    ripples.forEach((q) => {
      ctx.strokeStyle = `rgba(${q.color},${Math.max(0, q.alpha) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.radius, 0, 7);
      ctx.stroke();
    });
    parts.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, 7);
        ctx.fill();
      } else ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  /** Circular reveal that opens from the tee when a hole starts. */
  #iris({ intro, level }) {
    if (intro >= 0.9) return;
    const ctx = this.#ctx,
      radius =
        easeOutCubic(intro / 0.9) * Math.hypot(WORLD.width, WORLD.height);
    ctx.fillStyle = "rgba(10,30,18,.94)";
    ctx.beginPath();
    ctx.rect(0, 0, WORLD.width, WORLD.height);
    ctx.arc(
      level.start[0],
      level.start[1],
      Math.max(1, radius),
      0,
      Math.PI * 2,
    );
    ctx.fill("evenodd");
  }

  /** Hole title slides in from the left, holds, then slides out to the right. */
  #banner({ banner, level, levelIndex, intro }) {
    if (banner <= 0 || intro < 0.5) return;
    const ctx = this.#ctx,
      age = BANNER_TIME - banner,
      slide = 0.45;
    const x =
      age < slide
        ? -(1 - easeOutCubic(age / slide)) * WORLD.width
        : banner < slide
          ? easeOutCubic(1 - banner / slide) * WORLD.width
          : 0;
    ctx.save();
    this.#uprightAt(WORLD.width / 2, WORLD.height / 2);
    ctx.translate(x, 0);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(0, 200, WORLD.width, 90);
    ctx.fillStyle = "#ffd54f";
    ctx.fillRect(0, 200, WORLD.width, 3);
    ctx.fillRect(0, 287, WORLD.width, 3);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 34px system-ui,sans-serif";
    ctx.fillText(`Hole ${levelIndex + 1}: ${level.name}`, WORLD.width / 2, 245);
    ctx.font = "18px system-ui,sans-serif";
    ctx.fillText(`Par ${level.par}`, WORLD.width / 2, 274);
    ctx.restore();
  }

  #popups({ popups }) {
    const ctx = this.#ctx;
    ctx.textAlign = "center";
    ctx.font = "bold 30px system-ui,sans-serif";
    ctx.lineWidth = 5;
    popups.forEach((p) => {
      const x = this.vertical ? p.x : clamp(p.x, 90, WORLD.width - 90);
      const y = this.vertical ? clamp(p.y, 90, WORLD.height - 90) : p.y;
      ctx.save();
      ctx.translate(x, y);
      if (this.vertical) ctx.rotate(Math.PI / 2);
      const rise = p.offset + (p.duration - p.time) * 28;
      ctx.globalAlpha = Math.min(1, p.time * 2);
      ctx.strokeStyle = "rgba(0,0,0,.6)";
      ctx.strokeText(p.text, 0, -rise);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, -rise);
      ctx.restore();
    });
  }

  #atmosphere(t) {
    const ctx = this.#ctx,
      { width: w, height: h } = WORLD;
    for (let i = 0; i < 16; i++) {
      const x = (i * 97 + t * (8 + (i % 5) * 4)) % w,
        y = (i * 53 + Math.sin(t * 0.8 + i) * 24 + i * 11) % h;
      ctx.fillStyle = `rgba(255,255,200,${0.12 + 0.1 * Math.sin(t * 2 + i)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3), 0, 7);
      ctx.fill();
    }
    const vignette = ctx.createRadialGradient(
      w / 2,
      h / 2,
      h * 0.45,
      w / 2,
      h / 2,
      w * 0.62,
    );
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,.35)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }
}
