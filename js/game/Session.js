/** Score keeping for one round. Pure logic, no DOM. */
export class Session {
  constructor(holeCount) {
    this.holeCount = holeCount;
    this.reset();
  }
  reset() {
    this.scores = Array(this.holeCount).fill(null);
    this.strokes = 0;
  }
  startHole() {
    this.strokes = 0;
  }
  addStroke() {
    this.strokes += 1;
  }
  finishHole(index) {
    this.scores[index] = this.strokes;
  }
  get isComplete() {
    return this.scores.every((s) => s !== null);
  }
  get total() {
    return this.scores.reduce((sum, s) => sum + (s ?? 0), 0);
  }
  runningTotal(currentIndex) {
    return (
      this.scores.reduce(
        (sum, s, i) => sum + (i === currentIndex ? 0 : (s ?? 0)),
        0,
      ) + this.strokes
    );
  }
}

export function describeStrokes(strokes, par) {
  const diff = strokes - par;
  if (strokes === 1) return "Hole in one!";
  if (diff <= -2) return "Eagle!";
  return diff === -1
    ? "Birdie!"
    : diff === 0
      ? "Par"
      : diff === 1
        ? "Bogey"
        : `+${diff}`;
}
