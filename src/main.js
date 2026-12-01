import { Game } from "./core/Game.js";
import { level01 } from "./levels/level01.js";
import { level02 } from "./levels/level02.js";

const canvas = document.getElementById("gameCanvas");
const game = new Game(canvas);
const menu = document.getElementById("level-select");
const gameScreen = document.getElementById("game-screen");
const back = document.getElementById("back");
const levels = { 1: level01, 2: level02 };
let selectedButton;

for (const button of menu.querySelectorAll("[data-level]")) {
  button.addEventListener("click", () => {
    selectedButton = button;
    game.loadLevel(levels[button.dataset.level]);
    menu.hidden = true;
    gameScreen.hidden = false;
    game.start();
    back.focus();
  });
}

back.addEventListener("click", () => {
  game.stop();
  gameScreen.hidden = true;
  menu.hidden = false;
  selectedButton.focus();
});

document.getElementById("restart").addEventListener("click", () => {
  game.restart();
});
