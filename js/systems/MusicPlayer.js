import { AUDIO } from "../config.js";

/** Looping background music. Starts after the first user gesture (browser autoplay rules),
 *  fades in/out, follows the mute toggle, pauses when the tab is hidden, ignores a missing file. */
export class MusicPlayer {
  #audio;
  #fade = null;
  #unlocked = false;
  #enabled = true;
  constructor(bus) {
    this.#audio = new Audio(AUDIO.bgmSrc);
    Object.assign(this.#audio, { loop: true, volume: 0, preload: "auto" });
    this.#audio.addEventListener("error", () => {
      this.#audio = null;
    });
    bus.on("audio:bgm", (enabled) => {
      this.#enabled = enabled;
      this.#sync();
    });
    const unlock = () => {
      this.#unlocked = true;
      this.#sync();
    };
    addEventListener("click", unlock, { once: true });
    addEventListener("keydown", unlock, { once: true });
    document.addEventListener("visibilitychange", () => this.#sync());
  }
  #sync() {
    if (!this.#audio || !this.#unlocked) return;
    clearInterval(this.#fade);
    if (document.hidden) return this.#audio.pause();
    if (!this.#enabled) return this.#fadeTo(0, () => this.#audio?.pause());
    this.#audio.play().then(() => {
      if (this.#enabled && !document.hidden) this.#fadeTo(AUDIO.bgmVolume);
    }).catch(() => {});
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
