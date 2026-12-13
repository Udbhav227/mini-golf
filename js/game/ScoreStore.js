import { STORAGE_KEY } from "../config.js";

/** Persist the best full-round score when browser storage is available. */
export class ScoreStore {
  best() {
    try {
      const v = Number(localStorage.getItem(STORAGE_KEY));
      return v > 0 ? v : null;
    } catch {
      return null;
    }
  }
  /** Returns true when the round is a new personal best. */
  submit(total) {
    const best = this.best();
    if (best !== null && total >= best) return false;
    try {
      localStorage.setItem(STORAGE_KEY, String(total));
    } catch {
      /* storage unavailable */
    }
    return true;
  }
}
