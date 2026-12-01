import { Vector2 } from "../math/Vector2.js";
import { CONFIG } from "../config.js";

export class Ball {
  constructor(x, y) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2();

    this.radius = CONFIG.BALL_RADIUS;
  }

  isMoving() {
    return this.velocity.length() > 0;
  }

  shoot(velocity) {
    this.velocity = velocity.clone();
  }

  stop() {
    this.velocity = new Vector2();
  }

  reset(x, y) {
    this.position = new Vector2(x, y);
    this.stop();
  }
}
