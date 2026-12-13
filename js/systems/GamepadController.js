import { GAMEPAD } from "../config.js";

const PAD = {
  A: 0,
  B: 1,
  Y: 3,
  LB: 4,
  RB: 5,
  RT: 7,
  START: 9,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15,
};

/**
 * Xbox-style controller support (Gamepad API, also works with PlayStation/Switch pads).
 *  Aim:  left stick = direction, LB/RB or D-pad = fine turn, hold A/RT = charge, release = putt, B = cancel.
 *  Menu: stick/D-pad up-down = move, A = select, B = back.   Start = menu, Y = restart.
 * Polled once per frame; edge detection is done by comparing with the previous frame.
 */
export class GamepadController {
  active = false;
  #prev = {};
  #pad = null;
  #charging = false;
  #charge = 0;
  #angle = 0;
  #level = null;
  #menuIndex = 0;
  #menuRef = null;
  #prevDir = 0;

  constructor({ aim, bus, overlay }) {
    Object.assign(this, { aim, bus, overlay });
    addEventListener("gamepadconnected", (e) =>
      bus.emit("toast", `${e.gamepad.id.split("(")[0].trim()} connected`),
    );
    addEventListener("gamepaddisconnected", () =>
      bus.emit("toast", "Controller disconnected"),
    );
    bus.on("ball:shot", (e) => this.#rumble(0.2, 0.3 + e.power * 0.4, 90));
    bus.on("ball:wall", (e) =>
      this.#rumble(Math.min(1, e.impact / 500), 0.2, 60),
    );
    bus.on("ball:bumper", () => this.#rumble(0.6, 0.6, 90));
    bus.on("ball:water", () => this.#rumble(0.3, 0.8, 220));
    bus.on("ball:sink", () => this.#rumble(0.5, 1, 320));
  }

  update(dt, frame) {
    this.#pad = [...(navigator.getGamepads?.() ?? [])].find(Boolean) ?? null;
    const pad = this.#pad;
    if (!pad) return;
    const pressed = (i) => !!pad.buttons[i]?.pressed;
    const edge = (i) => pressed(i) && !this.#prev[i];
    const sx = pad.axes[0] ?? 0,
      sy = pad.axes[1] ?? 0;
    if (
      Math.hypot(sx, sy) > GAMEPAD.deadzone ||
      pad.buttons.some((b) => b.pressed)
    )
      this.active = true;

    if (edge(PAD.START)) this.bus.emit("ui:menu");
    if (edge(PAD.Y)) this.bus.emit("ui:restart");
    if (this.overlay.isOpen) this.#navigateMenu(edge, sy);
    else this.#aim(dt, frame, edge, pressed, sx, sy);

    pad.buttons.forEach((b, i) => {
      this.#prev[i] = b.pressed;
    });
  }

  #aim(dt, frame, edge, pressed, sx, sy) {
    if (!this.aim.enabled) {
      this.#charging = false;
      this.#charge = 0;
      return;
    }
    if (frame.level !== this.#level) {
      this.#level = frame.level;
      this.#angle = Math.atan2(
        frame.level.hole[1] - frame.ball.y,
        frame.level.hole[0] - frame.ball.x,
      );
    }
    if (Math.hypot(sx, sy) > GAMEPAD.deadzone) {
      this.#angle = this.aim.vertical ? Math.atan2(sx, -sy) : Math.atan2(sy, sx);
    }
    const turn =
      (pressed(PAD.RIGHT) || pressed(PAD.RB) ? 1 : 0) -
      (pressed(PAD.LEFT) || pressed(PAD.LB) ? 1 : 0);
    this.#angle += turn * GAMEPAD.fineTurn * dt;

    if (edge(PAD.B)) {
      this.#charging = false;
      this.#charge = 0;
    } else if (!this.#charging && (edge(PAD.A) || edge(PAD.RT))) {
      this.#charging = true;
      this.#charge = 0;
    }
    const holding = pressed(PAD.A) || pressed(PAD.RT);
    if (this.#charging && holding) this.#charge += dt / GAMEPAD.chargeTime;

    const phase = this.#charge % 2,
      power = this.#charging ? (phase < 1 ? phase : 2 - phase) : 0;
    if (!this.active || this.aim.isDragging) return;
    this.aim.set(Math.cos(this.#angle), Math.sin(this.#angle), power);
    if (this.#charging && !holding) {
      this.#charging = false;
      this.#charge = 0;
      this.aim.fire();
    }
  }

  #navigateMenu(edge, sy) {
    const buttons = [...this.overlay.card.querySelectorAll("button")];
    const audio = this.overlay.hud.querySelectorAll("[aria-pressed]");
    if (this.overlay.root.dataset.variant === "menu") buttons.push(...audio);
    else audio.forEach((b) => b.classList.remove("pad-focus"));
    if (!buttons.length) return;
    if (this.#menuRef !== buttons[0]) {
      this.#menuRef = buttons[0];
      this.#menuIndex = 0;
    }
    const dir = sy < -0.6 ? -1 : sy > 0.6 ? 1 : 0;
    const step =
      (edge(PAD.DOWN) ? 1 : 0) - (edge(PAD.UP) ? 1 : 0) ||
      (dir && dir !== this.#prevDir ? dir : 0);
    this.#prevDir = dir;
    this.#menuIndex =
      (this.#menuIndex + step + buttons.length) % buttons.length;
    buttons.forEach((b, i) =>
      b.classList.toggle("pad-focus", this.active && i === this.#menuIndex),
    );
    if (edge(PAD.A)) buttons[this.#menuIndex].click();
    if (edge(PAD.B))
      this.overlay.card.querySelector('[data-action="menu"]')?.click();
  }

  #rumble(strong, weak, ms) {
    this.#pad?.vibrationActuator
      ?.playEffect?.("dual-rumble", {
        duration: ms,
        strongMagnitude: strong,
        weakMagnitude: weak,
      })
      ?.catch?.(() => {});
  }
}
