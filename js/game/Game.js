import {
  PHYSICS,
  SINK_ANIM,
  SPLASH_ANIM,
  INTRO,
  BANNER_TIME,
} from "../config.js";
import { distance } from "../core/math.js";
import { StateMachine } from "../core/StateMachine.js";
import { Ambient } from "../render/Ambient.js";
import {
  menuView,
  howToView,
  levelSelectView,
  holeCompleteView,
  scorecardView,
} from "../ui/views.js";
import { Ball } from "./Ball.js";
import { Level } from "./Level.js";
import { Session, describeStrokes } from "./Session.js";

/**
 * Orchestrator. Receives all collaborators through its constructor (dependency injection) and runs a
 * state machine: menu -> intro -> aim -> roll -> (splash | sink -> complete). Exposes a read-only frame.
 */
export class Game {
  t = 0;
  banner = 0;
  sinkT = 0;
  introT = 0;
  #landed = false;
  #spiral = { angle: 0, radius: 0 };

  constructor({
    bus,
    levelDefs,
    physics,
    aim,
    effects,
    overlay,
    store,
    audio,
  }) {
    Object.assign(this, {
      bus,
      levelDefs,
      physics,
      aim,
      effects,
      overlay,
      store,
      audio,
    });
    this.ball = new Ball();
    this.session = new Session(levelDefs.length);
    this.levelIndex = 0;
    this.sm = new StateMachine(this.#createStates());
    this.#bindEvents();
    this.#loadLevel(0);
    this.sm.go("menu");
  }

  update(dt) {
    this.sm.update(dt);
    this.t += dt;
    this.banner = Math.max(0, this.banner - dt);
    this.ambient.update(dt);
    this.effects.update(dt, this.ball, this.sm.is("roll"));
  }

  /** Read-only snapshot consumed by the renderer. */
  get frame() {
    return {
      level: this.level,
      levelIndex: this.levelIndex,
      ball: this.ball,
      t: this.t,
      aim: this.aim.current,
      effects: this.effects,
      ambient: this.ambient,
      banner: this.banner,
      intro: this.introT,
      sinkT: this.sinkT,
      sinking: this.sm.is("sink"),
      inMenu: this.sm.is("menu"),
    };
  }

  #createStates() {
    return {
      menu: {
        enter: () => {
          this.#lockAim();
          this.overlay.show(
            menuView({ best: this.store.best(), muted: this.audio.muted }),
            "menu",
          );
        },
      },
      intro: {
        enter: () => this.#beginIntro(),
        update: (dt) => this.#animateIntro(dt),
      },
      aim: {
        enter: () => {
          this.aim.enabled = true;
          this.overlay.hide();
        },
      },
      roll: {
        enter: () => this.#lockAim(),
        update: (dt) => this.#rollPhysics(dt),
      },
      splash: {
        enter: () => this.#beginSplash(),
        update: (dt) => this.#animateSplash(dt),
      },
      sink: {
        enter: () => this.#beginSink(),
        update: (dt) => this.#animateSink(dt),
      },
      complete: { enter: () => this.#showResult() },
    };
  }

  #lockAim() {
    this.aim.enabled = false;
    this.aim.cancel();
  }

  #bindEvents() {
    const on = (event, fn) => this.bus.on(event, fn);
    on("ui:play", () => this.#startRound(0));
    on("ui:level", ({ level }) => this.#startRound(Number(level)));
    on("ui:next", () => this.#startHole(this.levelIndex + 1));
    on(
      "ui:restart",
      () => this.sm.is("aim", "roll") && this.#startHole(this.levelIndex),
    );
    on("ui:menu", () => this.sm.go("menu"));
    on("ui:levels", () =>
      this.overlay.show(levelSelectView(this.levelDefs), "sub"),
    );
    on("ui:howto", () => this.overlay.show(howToView(), "sub"));
    on("ui:sound", () => {
      this.audio.toggle();
      if (this.sm.is("menu")) this.sm.go("menu");
    });
    on("aim:shoot", (shot) => this.#onShoot(shot));
  }

  #startRound(index) {
    this.session.reset();
    this.#startHole(index);
  }
  #startHole(index) {
    this.session.startHole();
    this.#loadLevel(index);
    this.sm.go("intro");
  }

  #loadLevel(index) {
    this.levelIndex = index;
    this.level = new Level(this.levelDefs[index]);
    this.ambient = new Ambient(this.level, index + 1);
    this.ball.reset(...this.level.start);
    this.t = 0;
    this.banner = BANNER_TIME;
    this.introT = 0;
    this.bus.emit("level:loaded", { index });
    this.#syncHud();
  }

  // ---- intro: course builds itself, ball drops from above ----
  #beginIntro() {
    this.#lockAim();
    this.overlay.hide();
    this.introT = 0;
    this.#landed = false;
    this.ball.scale = 0;
    this.bus.emit("level:started", { index: this.levelIndex });
  }
  #animateIntro(dt) {
    this.introT += dt;
    const ball = this.ball,
      k = (this.introT - INTRO.dropStart) / INTRO.dropTime;
    if (k >= 0) {
      ball.scale = 1;
      ball.z =
        k < 1
          ? INTRO.dropHeight * (1 - k * k)
          : k < 1.35
            ? 14 * Math.sin((Math.PI * (k - 1)) / 0.35)
            : 0;
      if (k >= 1 && !this.#landed) {
        this.#landed = true;
        this.bus.emit("ball:land", { x: ball.x, y: ball.y });
      }
    }
    if (this.introT >= INTRO.total) {
      ball.z = 0;
      this.sm.go("aim");
    }
  }

  #onShoot({ dx, dy, power }) {
    if (!this.sm.is("aim")) return;
    this.bus.emit("ball:shot", {
      x: this.ball.x,
      y: this.ball.y,
      dx,
      dy,
      power,
    });
    this.ball.launch(dx, dy, power);
    this.session.addStroke();
    this.#syncHud();
    this.sm.go("roll");
  }

  #rollPhysics(dt) {
    const steps = Math.max(1, Math.round(dt / PHYSICS.step));
    for (let i = 0; i < steps && this.sm.is("roll"); i++) {
      const outcome = this.physics.step(
        this.ball,
        this.level,
        this.t + i * PHYSICS.step,
      );
      if (outcome === "water") this.sm.go("splash");
      else if (outcome === "sunk") this.sm.go("sink");
      else if (outcome === "stopped") {
        this.ball.stop();
        this.sm.go("aim");
      }
    }
  }

  // ---- splash: ball sinks into the water, then reappears at its last safe spot ----
  #beginSplash() {
    this.ball.stop();
    this.sinkT = 0;
    this.bus.emit("ball:water", { x: this.ball.x, y: this.ball.y });
    this.session.addStroke();
    this.#syncHud();
  }
  #animateSplash(dt) {
    this.sinkT += dt;
    this.ball.scale = Math.max(0, 1 - this.sinkT / SPLASH_ANIM.sinkTime);
    if (this.sinkT < SPLASH_ANIM.totalTime) return;
    this.ball.returnToLastSafe();
    this.ball.scale = 1;
    this.bus.emit("ball:respawn", { x: this.ball.x, y: this.ball.y });
    this.sm.go("aim");
  }

  // ---- sink: ball spirals into the cup ----
  #beginSink() {
    const [hx, hy] = this.level.hole;
    this.sinkT = 0;
    this.#spiral = {
      angle: Math.atan2(this.ball.y - hy, this.ball.x - hx),
      radius: Math.max(distance(this.ball.x, this.ball.y, hx, hy), 3),
    };
    this.bus.emit("ball:sink", {
      x: hx,
      y: hy,
      text: describeStrokes(this.session.strokes, this.level.par),
    });
  }
  #animateSink(dt) {
    this.sinkT += dt;
    const p = Math.min(1, this.sinkT / SINK_ANIM.spinTime),
      a = this.#spiral.angle + this.sinkT * SINK_ANIM.spinSpeed;
    const r = this.#spiral.radius * (1 - p) * (1 - p);
    this.ball.x = this.level.hole[0] + Math.cos(a) * r;
    this.ball.y = this.level.hole[1] + Math.sin(a) * r;
    this.ball.scale = 1 - p * p;
    if (this.sinkT > SINK_ANIM.totalTime) this.sm.go("complete");
  }

  #showResult() {
    const { session, level, levelDefs } = this;
    session.finishHole(this.levelIndex);
    if (this.levelIndex < levelDefs.length - 1) {
      const label = describeStrokes(session.strokes, level.par);
      this.overlay.show(
        holeCompleteView({ label, strokes: session.strokes, par: level.par }),
      );
      return;
    }
    const newBest = session.isComplete && this.store.submit(session.total);
    this.bus.emit("round:complete", { total: session.total, newBest });
    this.overlay.show(
      scorecardView({
        defs: levelDefs,
        scores: session.scores,
        total: session.total,
        newBest,
      }),
    );
  }

  #syncHud() {
    const { session, level, levelIndex, levelDefs } = this;
    this.bus.emit("hud:update", {
      hole: `Hole ${levelIndex + 1}/${levelDefs.length} · ${level.name}`,
      par: level.par,
      strokes: session.strokes,
      total: session.runningTotal(levelIndex),
    });
  }
}
