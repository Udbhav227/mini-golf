import { Vector2 } from "../math/Vector2.js";
import { CONFIG } from "../config.js";

export class Collision {
  static clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  static reflect(ball, normal) {
    const dot = ball.velocity.dot(normal);

    // Only reflect if moving into the surface.
    if (dot >= 0) return;

    const impulse = normal.scale((1 + CONFIG.RESTITUTION) * dot);

    ball.velocity = ball.velocity.sub(impulse);
  }

  static resolveWalls(ball, bounds) {
    const left = bounds.x;
    const right = bounds.x + bounds.width;

    const top = bounds.y;
    const bottom = bounds.y + bounds.height;

    const p = ball.position;
    const r = ball.radius;

    if (p.x - r < left) {
      p.x = left + r;

      this.reflect(ball, new Vector2(1, 0));
    }

    if (p.x + r > right) {
      p.x = right - r;

      this.reflect(ball, new Vector2(-1, 0));
    }

    if (p.y - r < top) {
      p.y = top + r;

      this.reflect(ball, new Vector2(0, 1));
    }

    if (p.y + r > bottom) {
      p.y = bottom - r;

      this.reflect(ball, new Vector2(0, -1));
    }
  }

  static resolveRectangle(ball, rect) {
    const center = new Vector2(rect.x, rect.y);

    // Convert ball position to local space.
    const local = ball.position.sub(center).rotate(-rect.rotation);

    const hw = rect.width / 2;
    const hh = rect.height / 2;

    const closest = new Vector2(
      this.clamp(local.x, -hw, hw),
      this.clamp(local.y, -hh, hh),
    );

    const difference = local.sub(closest);
    const distance = difference.length();

    if (distance >= ball.radius) return;

    let localNormal;
    let penetration;

    if (distance > 0.000001) {
      localNormal = difference.normalize();

      penetration = ball.radius - distance;
    } else {
      // Ball center is inside the rectangle.
      // Find the nearest edge.

      const dx = hw - Math.abs(local.x);
      const dy = hh - Math.abs(local.y);

      if (dx < dy) {
        localNormal = new Vector2(local.x >= 0 ? 1 : -1, 0);

        penetration = ball.radius + dx;
      } else {
        localNormal = new Vector2(0, local.y >= 0 ? 1 : -1);

        penetration = ball.radius + dy;
      }
    }

    // Convert normal back to world space.
    const normal = localNormal.rotate(rect.rotation);

    // Push ball outside the obstacle.
    ball.position = ball.position.add(normal.scale(penetration + 0.001));

    // Reflect its velocity.
    this.reflect(ball, normal);
  }
}
