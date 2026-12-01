import { Game } from "./core/Game.js";

const canvas = document.getElementById("gameCanvas");

const game = new Game(canvas);

document.getElementById("restart").addEventListener("click", () => {
  game.restart();
});

game.start();
