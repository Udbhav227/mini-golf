import { CONFIG } from "../config.js";
import { Ball } from "../entities/Ball.js";
import { Vector2 } from "../math/Vector2.js";
import { Physics } from "../physics/Physics.js";
import { Renderer } from "../systems/Renderer.js";
import { Input } from "../systems/Inputs.js";
import { GameLoop } from "./GameLoop.js";
import { level01 } from "../levels/level01.js";

export class Game {
  constructor(canvas) {
    this.level = level01;

    this.strokes = 0;
    this.completed = false;

    this.ball = new Ball(this.level.spawn.x, this.level.spawn.y);

    this.renderer = new Renderer(canvas);
    this.input = new Input(canvas, this);

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render(),
    );

    this.updateHUD();
  }

  start() {
    this.loop.start();
  }

  stop() {
    this.input.cancel();
    this.loop.stop();
  }

  update(dt) {
    if (this.completed) return;
    Physics.update(this.ball, this.level, dt);
    this.checkHole();
  }

  render() {
    this.renderer.render(this);
  }

  canShoot() {
    return !this.completed && !this.ball.isMoving();
  }

  shoot(velocity) {
    if (!this.canShoot()) return;

    // Ignore accidental tiny drags.
    if (velocity.length() < 10) return;

    this.ball.shoot(velocity);
    this.strokes++;
    this.updateHUD();
  }

  checkHole() {
    const hole = this.level.hole;
    const holePosition = new Vector2(hole.x, hole.y);
    const distance = this.ball.position.distance(holePosition);
    const speed = this.ball.velocity.length();
    const captureRadius = hole.radius - this.ball.radius * 0.5;

    if (distance <= captureRadius && speed <= CONFIG.HOLE_CAPTURE_SPEED) {
      this.ball.position = holePosition;
      this.ball.stop();

      this.completed = true;
    }
  }

  loadLevel(level) {
    this.input.cancel();

    this.level = level;
    this.strokes = 0;
    this.completed = false;

    this.ball.reset(level.spawn.x, level.spawn.y);

    this.updateHUD();
  }

  restart() {
    this.loadLevel(this.level);
  }

  updateHUD() {
    document.getElementById("strokes").textContent = `Strokes: ${this.strokes}`;

    document.getElementById("level").textContent =
      `Level ${String(this.level.id).padStart(2, "0")}`;
  }
}
