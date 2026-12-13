import { icon } from "./icons.js";

/** The same pair of audio buttons stays mounted in the menu and on the course. */
export class Hud {
  constructor(bus) {
    document.getElementById("hud").innerHTML = `
      <div class="hole">
        ${icon("flag")}
        <div><span id="hud-hole"></span><strong id="hud-name"></strong></div>
      </div>
      <div class="counters" aria-live="polite" aria-atomic="true">
        <span>Par <b id="hud-par">0</b></span>
        <span>Strokes <b id="hud-strokes">0</b></span>
        <span>Total <b id="hud-total">0</b></span>
      </div>
      <div class="tools">
        <button data-action="menu" aria-label="Main menu" title="Main menu">${icon("home")}</button>
        <button data-action="restart" aria-label="Restart hole" title="Restart hole (R)" aria-keyshortcuts="r">${icon("restart")}</button>
        <button data-action="sfx" aria-label="Sound effects (SFX)">${icon("sfx")}</button>
        <button data-action="bgm" aria-label="Background music (BGM)">${icon("bgm")}</button>
      </div>`;
    const field = (name) => document.getElementById(`hud-${name}`);
    bus.on("hud:update", ({ index, count, name, par, strokes, total }) => {
      field("hole").textContent = `Hole ${index + 1} / ${count}`;
      field("name").textContent = name;
      field("par").textContent = par;
      field("total").textContent = total;
      const score = field("strokes");
      if (strokes > Number(score.textContent)) {
        score.classList.remove("bump");
        void score.offsetWidth;
        score.classList.add("bump");
      }
      score.textContent = strokes;
    });
    this.#bindChannel(bus, "sfx", "Sound effects");
    this.#bindChannel(bus, "bgm", "Background music");
  }

  #bindChannel(bus, channel, label) {
    const button = document.querySelector(`[data-action="${channel}"]`);
    const key = `fairway.${channel}`;
    let enabled = true;
    try {
      enabled = localStorage.getItem(key) !== "off";
    } catch { /* Private browsing can disable storage. */ }

    const sync = () => {
      button.setAttribute("aria-pressed", String(enabled));
      button.title = `${label} (${channel.toUpperCase()}) · ${enabled ? "On" : "Off"}`;
      bus.emit(`audio:${channel}`, enabled);
    };
    bus.on(`ui:${channel}`, () => {
      enabled = !enabled;
      sync();
      try {
        localStorage.setItem(key, enabled ? "on" : "off");
      } catch { /* The toggle still works for this visit. */ }
    });
    sync();
  }
}
