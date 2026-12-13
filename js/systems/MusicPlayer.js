import { AUDIO } from "../config.js";

/** Looping background music. Starts after the first user gesture (browser autoplay rules),
 *  fades in/out, follows the mute toggle, pauses when the tab is hidden, ignores a missing file. */
export class MusicPlayer {
  #audio;
  #fade = null;
  #started = false;
  #muted = false;
  constructor(bus) {
    this.#audio = new Audio(AUDIO.bgmSrc);
    Object.assign(this.#audio, { loop: true, volume: 0, preload: "auto" });
    this.#audio.addEventListener("error", () => {
      this.#audio = null;
    });
    bus.on("audio:muted", (muted) => this.#setMuted(muted));
    const start = () => this.#start();
    ["pointerdown", "keydown"].forEach((type) =>
      addEventListener(type, start, { once: true }),
    );
    document.addEventListener("visibilitychange", () => this.#onVisibility());
  }
  #start() {
    if (!this.#audio || this.#started || this.#muted) return;
    this.#audio
      .play()
      .then(() => {
        this.#started = true;
        this.#fadeTo(AUDIO.bgmVolume);
      })
      .catch(() => {});
  }
  #setMuted(muted) {
    this.#muted = muted;
    if (!this.#audio) return;
    if (muted) this.#fadeTo(0, () => this.#audio?.pause());
    else if (this.#started)
      this.#audio
        .play()
        .then(() => this.#fadeTo(AUDIO.bgmVolume))
        .catch(() => {});
    else this.#start();
  }
  #onVisibility() {
    if (!this.#audio || !this.#started || this.#muted) return;
    if (document.hidden) this.#audio.pause();
    else this.#audio.play().catch(() => {});
  }
  #fadeTo(target, done) {
    clearInterval(this.#fade);
    this.#fade = setInterval(() => {
      if (!this.#audio) return clearInterval(this.#fade);
      const diff = target - this.#audio.volume;
      if (Math.abs(diff) < 0.02) {
        this.#audio.volume = target;
        clearInterval(this.#fade);
        done?.();
      } else
        this.#audio.volume = Math.min(
          1,
          Math.max(0, this.#audio.volume + Math.sign(diff) * 0.02),
        );
    }, 50);
  }
}
