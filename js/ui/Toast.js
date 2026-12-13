/** Small transient message (e.g. "Controller connected"). */
export class Toast {
  #timer = null;
  constructor(bus) {
    this.el = document.getElementById("toast");
    bus.on("toast", (message) => {
      this.el.textContent = message; this.el.classList.add("show");
      clearTimeout(this.#timer); this.#timer = setTimeout(() => this.el.classList.remove("show"), 2500);
    });
  }
}
