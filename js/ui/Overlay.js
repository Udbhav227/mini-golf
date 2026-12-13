/** Menu, menu subpages and scorecards all use the full viewport. */
export class Overlay {
  constructor(root, card) {
    this.root = root;
    this.card = card;
    this.hud = document.getElementById("hud");
  }

  get isOpen() { return !this.root.hidden; }

  show(html, variant = "dialog") {
    const menu = variant === "menu";
    this.root.dataset.variant = variant;
    this.root.hidden = false;
    this.card.innerHTML = html;
    this.hud.inert = !menu;
    document.body.dataset.screen = variant === "dialog" ? "game" : "menu";
    this.root.scrollTop = 0;
    if (!menu) {
      this.card.setAttribute("role", "dialog");
      this.card.setAttribute("aria-labelledby", "dialog-title");
      this.card.querySelector("h2").id = "dialog-title";
      this.card.tabIndex = -1;
      this.card.focus({ preventScroll: true });
    } else {
      this.card.removeAttribute("role");
      this.card.removeAttribute("aria-labelledby");
      this.card.removeAttribute("tabindex");
    }
  }

  hide() {
    this.root.hidden = true;
    this.hud.inert = false;
    document.body.dataset.screen = "game";
  }
}
