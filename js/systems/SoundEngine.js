import { AUDIO } from "../config.js";

/** Listens to gameplay events. Plays your sound file if provided (AUDIO.useSfxFiles), else a synthesised fallback. */
export class SoundEngine {
  #muted = false;
  #playing = new Set();
  #ctx = null;
  #files = {};
  #last = {};
  constructor(bus) {
    bus.on("audio:sfx", (enabled) => {
      this.#muted = !enabled;
      if (!enabled) {
        this.#playing.forEach((sound) => sound.pause());
        this.#playing.clear();
      }
    });
    if (AUDIO.useSfxFiles) this.#preload();
    const on = (event, name, synth, throttleMs = 0) =>
      bus.on(event, (e) => {
        if (throttleMs && !this.#throttle(name, throttleMs)) return;
        this.#play(name, () => synth(e));
      });
    on("ball:shot", "shot", (e) =>
      this.#tone(180 + e.power * 200, 0.12, "triangle"),
    );
    on("ball:wall", "wall", (e) =>
      this.#tone(300 + Math.min(e.impact, 400), 0.06, "square", 0.06),
    );
    on("ball:bumper", "bumper", () => this.#tone(620, 0.1));
    on("ball:sand", "sand", () => this.#noise(0.09, 1800, 0.05), 110);
    on("ball:water", "splash", () => this.#splash());
    on("ball:sink", "cup", () => {
      this.#tone(520, 0.15);
      this.#tone(780, 0.3);
    });
    on("ball:land", "land", () => this.#tone(140, 0.1, "sine", 0.1));
    on("level:started", "whoosh", () => this.#sweep());
    on("ui:click", "click", () => this.#tone(660, 0.05, "triangle", 0.07));
    on("round:complete", "win", () =>
      [523, 659, 784, 1047].forEach((f, i) =>
        setTimeout(() => this.#tone(f, 0.25, "triangle", 0.1), i * 120),
      ),
    );
  }

  #preload() {
    for (const [name, file] of Object.entries(AUDIO.sfxFiles)) {
      const audio = new Audio(file.startsWith("data:") ? file : AUDIO.sfxDir + file);
      audio.preload = "auto";
      audio.addEventListener("error", () => {
        this.#files[name] = null;
      });
      this.#files[name] = audio;
    }
  }
  #play(name, synth) {
    if (this.#muted) return;
    const file = this.#files[name];
    if (file && file.readyState >= 2) {
      const clone = file.cloneNode();
      clone.volume = AUDIO.sfxVolume;
      this.#playing.add(clone);
      const release = () => this.#playing.delete(clone);
      clone.addEventListener("ended", release, { once: true });
      clone.play().catch(release);
    } else synth();
  }
  #throttle(key, ms) {
    const now = performance.now();
    if (now - (this.#last[key] ?? 0) < ms) return false;
    this.#last[key] = now;
    return true;
  }
  #context() {
    try {
      return (this.#ctx ??= new AudioContext());
    } catch {
      return null;
    }
  }

  #tone(freq, duration, type = "sine", volume = 0.12) {
    if (this.#muted) return;
    const ctx = this.#context();
    if (!ctx) return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      now = ctx.currentTime;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(now + duration);
  }
  #noise(duration, cutoff, volume) {
    const ctx = this.#context();
    if (!ctx) return;
    const buffer = ctx.createBuffer(
        1,
        Math.max(1, ctx.sampleRate * duration),
        ctx.sampleRate,
      ),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  }
  #splash() {
    this.#noise(0.5, 1300, 0.2);
    this.#tone(90, 0.35, "sine", 0.1);
    [420, 540, 480].forEach((f, i) =>
      setTimeout(() => this.#tone(f, 0.07, "sine", 0.05), 130 + i * 90),
    );
  }
  #sweep() {
    const ctx = this.#context();
    if (!ctx) return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      now = ctx.currentTime;
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.4);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.45);
  }
}
