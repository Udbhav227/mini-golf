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
import { surroundCourse } from "./render/Surroundings.js";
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

new SoundEngine(bus);
new MusicPlayer(bus);
new Hud(bus);
new Toast(bus);
surroundCourse(document.getElementById("rough"), canvas);
const game = new Game({
  bus,
  levelDefs: LEVEL_DEFS,
  overlay,
  aim,
  physics: new Physics(bus),
  effects: new Effects(bus),
  store: new ScoreStore(),
});
const pad = new GamepadController({ aim, bus, overlay });
const renderer = new Renderer(canvas);

// Only the course turns. Menus, scorecards and the simulation keep their own axes.
const portrait = matchMedia("(orientation: portrait) and (max-width: 1024px)");
function orientCourse() {
  document.body.classList.toggle("vertical-course", portrait.matches);
  renderer.vertical = portrait.matches;
  aim.vertical = portrait.matches;
  aim.cancel();
}
portrait.addEventListener("change", orientCourse);
orientCourse();

// Central UI delegation: any [data-action] element becomes a "ui:<action>" event.
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  bus.emit(`ui:${el.dataset.action}`, el.dataset);
  bus.emit("ui:click");
});
addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") bus.emit("ui:restart");
  if (e.key === "Escape" && overlay.isOpen) {
    overlay.card.querySelector('[data-action="menu"]')?.click();
  }
});

new Loop(
  (dt) => {
    const frame = game.frame;
    pad.update(dt, frame);
    game.update(dt);
    if (frame.inMenu) renderer.updateMenu(dt);
  },
  () => renderer.draw(game.frame),
).start();
