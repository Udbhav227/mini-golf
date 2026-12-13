/** Updates the scoreboard DOM in response to events. */
export class Hud {
  #last = 0;
  constructor(bus) {
    const $ = (id) => document.getElementById(id);
    this.el = { hole: $("hud-hole"), par: $("hud-par"), strokes: $("hud-strokes"), total: $("hud-total"), sound: $("hud-sound") };
    bus.on("hud:update", (s) => this.#render(s));
    bus.on("audio:muted", (m) => { this.el.sound.textContent = `Sound: ${m ? "off" : "on"}`; });
  }
  #render({ hole, par, strokes, total }) {
    this.el.hole.textContent = hole; this.el.par.textContent = par; this.el.total.textContent = total;
    this.el.strokes.textContent = strokes;
    if (strokes > this.#last) { this.el.strokes.classList.remove("bump"); void this.el.strokes.offsetWidth; this.el.strokes.classList.add("bump"); }
    this.#last = strokes;
  }
}
