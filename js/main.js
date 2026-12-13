import { EventBus } from "./core/EventBus.js";
import { Loop } from "./core/Loop.js";
import { LEVEL_DEFS } from "./levels.js";
import { Game } from "./game/Game.js";
import { ScoreStore } from "./game/ScoreStore.js";
import { Physics } from "./systems/Physics.js";
import { AimController } from "./systems/AimController.js";
import { GamepadController } from "./systems/GamepadController.js";
import { SoundEngine } from "./systems/SoundEngine.js";
import { MusicPlayer } from "./systems/MusicPlayer.js";
import { Effects } from "./systems/Effects.js";
import { Renderer } from "./render/Renderer.js";
import { Overlay } from "./ui/Overlay.js";
import { Hud } from "./ui/Hud.js";
import { Toast } from "./ui/Toast.js";

// Composition root: the only place where concrete classes are wired together.
const bus = new EventBus();
const canvas = document.getElementById("game");
const overlay = new Overlay(
  document.getElementById("overlay"),
  document.getElementById("card"),
);
const aim = new AimController(canvas, bus);

new Hud(bus);
new Toast(bus);
new MusicPlayer(bus);
const game = new Game({
  bus,
  levelDefs: LEVEL_DEFS,
  overlay,
  aim,
  physics: new Physics(bus),
  effects: new Effects(bus),
  audio: new SoundEngine(bus),
  store: new ScoreStore(),
});
const pad = new GamepadController({ aim, bus, overlay });
const renderer = new Renderer(canvas);

// Central UI delegation: any [data-action] element becomes a "ui:<action>" event.
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  bus.emit("ui:click");
  bus.emit(`ui:${el.dataset.action}`, { ...el.dataset });
});
addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") bus.emit("ui:restart");
});

new Loop(
  (dt) => {
    pad.update(dt, game.frame);
    game.update(dt);
    renderer.update(dt);
  },
  () => renderer.draw(game.frame),
).start();
