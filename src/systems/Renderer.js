import { CONFIG } from "../config.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    const dpr = window.devicePixelRatio || 1;

    canvas.width = CONFIG.WIDTH * dpr;
    canvas.height = CONFIG.HEIGHT * dpr;

    this.ctx.scale(dpr, dpr);
  }

  render(game) {
    this.clear();

    this.drawCourse(game.level.bounds);
    this.drawHole(game.level.hole);

    for (const obstacle of game.level.obstacles) {
      this.drawObstacle(obstacle);
    }

    this.drawBall(game.ball);

    if (game.input.dragging) {
      this.drawAim(game.ball, game.input);
    }

    if (game.completed) {
      this.drawCompletion(game.strokes);
    }
  }

  clear() {
    this.ctx.clearRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
  }

  drawCourse(bounds) {
    const ctx = this.ctx;

    ctx.fillStyle = "#57956a";

    ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

    ctx.strokeStyle = "#304b37";
    ctx.lineWidth = 8;

    ctx.strokeRect(
      bounds.x - 4,
      bounds.y - 4,
      bounds.width + 8,
      bounds.height + 8,
    );
  }

  drawBall(ball) {
    const ctx = this.ctx;

    ctx.beginPath();

    ctx.arc(ball.position.x, ball.position.y, ball.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  drawHole(hole) {
    const ctx = this.ctx;

    ctx.beginPath();

    ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#142219";
    ctx.fill();
  }

  drawObstacle(obstacle) {
    const ctx = this.ctx;

    ctx.save();

    ctx.translate(obstacle.x, obstacle.y);
    ctx.rotate(obstacle.rotation);

    ctx.fillStyle = "#304b37";

    ctx.fillRect(
      -obstacle.width / 2,
      -obstacle.height / 2,
      obstacle.width,
      obstacle.height,
    );

    ctx.restore();
  }

  drawAim(ball, input) {
    const ctx = this.ctx;
    const shot = input.getShotVector();

    const end = ball.position.add(shot.scale(0.25));

    ctx.save();

    ctx.beginPath();
    ctx.setLineDash([6, 6]);

    ctx.moveTo(ball.position.x, ball.position.y);
    ctx.lineTo(end.x, end.y);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  drawCompletion(strokes) {
    const ctx = this.ctx;

    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 30px Arial";

    ctx.fillText("Hole Complete!", CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2);

    ctx.font = "18px Arial";

    ctx.fillText(
      `Strokes: ${strokes}`,
      CONFIG.WIDTH / 2,
      CONFIG.HEIGHT / 2 + 40,
    );
  }
}
