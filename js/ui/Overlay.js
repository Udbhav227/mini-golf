/** Shows/hides screens. Variants: "menu" (floating title screen), "sub" (card on the menu scene), "dialog" (card over the course). */
export class Overlay {
  constructor(root, card) { this.root = root; this.card = card; }
  get isOpen() { return this.root.style.display === "flex"; }
  show(html, variant = "dialog") {
    this.card.innerHTML = html; this.root.dataset.variant = variant; this.root.style.display = "flex";
    document.body.dataset.screen = variant === "dialog" ? "game" : "menu";
    this.card.style.animation = "none"; void this.card.offsetWidth; this.card.style.animation = "";
  }
  hide() { this.root.style.display = "none"; document.body.dataset.screen = "game"; }
}
