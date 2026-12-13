const WOOD_COLORS = ["#fff", "#ffe0b2", "#d9a066"];
const BLADE_COLORS = ["#fff", "#ff8a80"];
const WATER_COLORS = ["#bfe3ff", "#fff", "#5fb0f5"];
const TRAIL_LENGTH = 26;

/** "Game feel": particles, ripples, trail, popups, screen shake. Purely reactive to events. */
export class Effects {
  parts = [];
  ripples = [];
  trail = [];
  popups = [];
  shake = 0;
  #pulsing = new Set();
  constructor(bus) {
    bus.on("level:started", () => this.reset());
    bus.on("ball:shot", (e) => {
      this.#burst(e.x, e.y, -e.dx, -e.dy, 8, ["#fff", "#c8e6c9"], 90);
      this.#ring(e.x, e.y, "255,255,255", 70);
    });
    bus.on("ball:wall", (e) => this.#onWall(e));
    bus.on("ball:bumper", (e) => this.#onBumper(e));
    bus.on("ball:sand", (e) =>
      this.#burst(e.x, e.y, -e.vx, -e.vy, 2, ["#e8d198", "#cdb577"], 50),
    );
    bus.on("ball:water", (e) => this.#onWater(e));
    bus.on("ball:respawn", (e) => {
      this.#ring(e.x, e.y, "255,255,255", 90);
      this.#burst(
        e.x,
        e.y,
        0,
        -1,
        12,
        ["#fff", "#c8e6c9", "#ffd54f"],
        120,
        200,
        true,
      );
    });
    bus.on("ball:land", (e) => {
      this.#ring(e.x, e.y, "255,255,255", 80);
      this.#burst(e.x, e.y, 0, -1, 10, ["#c8e6c9", "#fff"], 90, 160);
    });
    bus.on("ball:sink", (e) => this.#onSink(e));
  }
  reset() {
    this.parts = [];
    this.ripples = [];
    this.popups = [];
    this.trail.length = 0;
    this.shake = 0;
  }

  update(dt, ball, isRolling) {
    for (const p of this.parts) {
      const drag = p.drag ? Math.pow(0.0128, dt) : 1;
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life -= dt * p.decay;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const r of this.ripples) {
      r.radius += r.speed * dt;
      r.alpha -= dt * 2;
    }
    this.ripples = this.ripples.filter((r) => r.alpha > 0);
    this.popups.forEach((p) => {
      p.time -= dt;
    });
    this.popups = this.popups.filter((p) => p.time > 0);
    for (const b of this.#pulsing) {
      b.pulse = Math.max(0, b.pulse - dt * 4);
      if (!b.pulse) this.#pulsing.delete(b);
    }
    this.shake = Math.max(0, this.shake - dt * 25);
    if (isRolling) this.trail.push({ x: ball.x, y: ball.y, speed: ball.speed });
    if (this.trail.length > TRAIL_LENGTH || (!isRolling && this.trail.length))
      this.trail.shift();
  }

  #onWall({ x, y, nx, ny, impact, solid }) {
    this.#burst(
      x,
      y,
      nx,
      ny,
      Math.min(16, 3 + ((impact / 40) | 0)),
      solid ? WOOD_COLORS : BLADE_COLORS,
      Math.min(260, 80 + impact * 0.5),
    );
    this.#ring(x, y, "255,255,255", 60 + impact * 0.1);
    this.shake = Math.max(this.shake, Math.min(5, impact / 120));
  }
  #onBumper({ x, y, nx, ny, bumper }) {
    bumper.pulse = 1;
    this.#pulsing.add(bumper);
    this.#burst(x, y, nx, ny, 10, ["#ffd54f", "#fff", "#ff9800"], 200);
    this.#ring(bumper.x, bumper.y, "255,200,60", 150);
    this.shake = Math.max(this.shake, 2);
  }
  /** Splash: droplet fountain + crown of fast droplets + rising bubbles + staggered rings + "+1" popup. */
  #onWater({ x, y }) {
    this.#burst(x, y, 0, -1, 22, WATER_COLORS, 220, 480, true);
    this.#burst(x, y, 0, -1, 14, ["#e3f2fd", "#fff"], 120, 300, true);
    for (let i = 0; i < 8; i++)
      this.parts.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 20,
        vy: -20 - Math.random() * 30,
        life: 1,
        decay: 0.8,
        size: 2 + Math.random() * 2,
        gravity: -40,
        drag: true,
        round: true,
        color: "rgba(220,240,255,.8)",
      });
    this.#ring(x, y, "255,255,255", 130);
    this.#ring(x, y, "160,210,255", 80);
    this.#ring(x, y, "255,255,255", 45);
    this.popups.push({
      text: "Splash! +1",
      x,
      y,
      offset: 24,
      time: 1.2,
      duration: 1.2,
      color: "#8fd3ff",
    });
    this.trail.length = 0;
    this.shake = Math.max(this.shake, 2);
  }
  #onSink({ x, y, text }) {
    this.#ring(x, y, "255,235,120", 90);
    this.#ring(x, y, "255,255,255", 150);
    this.shake = 3;
    this.popups.push({
      text,
      x,
      y,
      offset: 50,
      time: 1.4,
      duration: 1.4,
      color: "#ffd54f",
    });
    for (let i = 0; i < 50; i++) {
      const a = Math.random() * Math.PI * 2,
        s = 60 + Math.random() * 180;
      this.parts.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 80,
        life: 1,
        decay: 1,
        size: 4,
        gravity: 300,
        drag: false,
        round: false,
        color: `hsl(${Math.random() * 360},90%,60%)`,
      });
    }
  }
  #ring(x, y, color, speed) {
    this.ripples.push({ x, y, radius: 3, speed, alpha: 1, color });
  }
  #burst(x, y, nx, ny, count, colors, speed, gravity = 0, round = false) {
    for (let i = 0; i < count; i++) {
      const a = Math.atan2(ny, nx) + (Math.random() - 0.5) * 2.2,
        v = speed * (0.3 + Math.random());
      this.parts.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 1,
        decay: 2.2 + Math.random() * 2,
        size: 1.5 + Math.random() * 2.5,
        gravity,
        drag: true,
        round,
        color: colors[i % colors.length],
      });
    }
  }
}
