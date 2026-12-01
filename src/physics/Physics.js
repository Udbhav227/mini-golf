import { CONFIG } from "../config.js";
import { Collision } from "./Collision.js";

export class Physics {
  static update(ball, level, dt) {
    if (!ball.isMoving()) return;

    // 1. Integrate position.
    ball.position = ball.position.add(ball.velocity.scale(dt));

    // 2. Resolve collisions.
    for (let i = 0; i < 3; i++) {
      if (level.outline) {
        Collision.resolveOutline(ball, level.outline);
      } else {
        Collision.resolveWalls(ball, level.bounds);
      }

      for (const obstacle of level.obstacles) {
        if (obstacle.type === "rectangle") {
          Collision.resolveRectangle(ball, obstacle);
        }
      }
    }

    // 3. Apply rolling friction.
    this.applyFriction(ball, dt);
  }

  static applyFriction(ball, dt) {
    const speed = ball.velocity.length();

    const newSpeed = Math.max(0, speed - CONFIG.FRICTION * dt);

    if (newSpeed <= CONFIG.STOP_SPEED) {
      ball.stop();
      return;
    }

    ball.velocity = ball.velocity.normalize().scale(newSpeed);
  }
}
