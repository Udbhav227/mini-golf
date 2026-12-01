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

    if (game.level.outline) {
      this.drawOutline(game.level);
    } else {
      this.drawCourse(game.level.bounds);
    }
    this.drawHole(game.level.hole);
    if (game.level.flag) this.drawFlag(game.level.hole);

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

  tracePolygon(points) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) {
      ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
  }

  drawOutline(level) {
    const ctx = this.ctx;
    ctx.save();
    this.tracePolygon(level.outline);
    ctx.fillStyle = "#57956a";
    ctx.fill();
    this.tracePolygon(level.wood);
    ctx.fillStyle = "#ac713e";
    ctx.fill();
    ctx.strokeStyle = "#754924";
    ctx.lineWidth = 5;
    ctx.stroke();
    this.tracePolygon(level.outline);
    ctx.strokeStyle = "#304b37";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  drawFlag({ x, y }) {
    const ctx = this.ctx;
    const top = y - 68;
    ctx.fillStyle = "#ffcc77";
    this.tracePolygon([{ x, y: top }, { x: x + 26, y: top + 10 }, { x, y: top + 20 }]);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - 10);
    ctx.lineTo(x, top);
    ctx.strokeStyle = "#fff4d6";
    ctx.lineWidth = 2;
    ctx.stroke();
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
