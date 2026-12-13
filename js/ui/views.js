/** Pure HTML templates: data in, string out. Buttons use data-action (handled centrally). */
export const menuView = ({ best, muted }) => `
  <h1 class="logo">⛳ Fairway</h1><p class="tag">Mini Golf · 3 handcrafted holes</p>
  ${best ? `<p class="best">🏆 Best round: ${best} strokes</p>` : ""}
  <div class="stack">
    <button data-action="play">▶ Play</button>
    <button class="alt" data-action="levels">Select hole</button>
    <button class="alt" data-action="howto">How to play</button>
    <button class="alt" data-action="sound">Sound: ${muted ? "off" : "on"}</button>
  </div>`;

export const howToView = () => `
  <h2>How to play</h2>
  <ol class="rules">
    <li><b>Mouse / touch:</b> press and drag backwards like a slingshot, release to putt.</li>
    <li><b>Controller:</b> left stick aims, hold <b>A</b> (or RT) to charge, release to putt. LB/RB fine-tune, B cancels.</li>
    <li>Sand slows the ball. Water costs +1 stroke.</li>
    <li>Bumpers kick the ball back. Time your shot past moving blades.</li>
    <li><b>R</b> / Y restarts a hole. Start / Menu button returns here.</li>
  </ol>
  <button data-action="menu">← Back</button>`;

export const levelSelectView = (defs) => `
  <h2>Select hole</h2>
  <div class="stack">${defs.map((d, i) => `<button data-action="level" data-level="${i}">${i + 1} · ${d.name}<small>Par ${d.par}</small></button>`).join("")}
  <button class="alt" data-action="menu">← Back</button></div>`;

export const holeCompleteView = ({ label, strokes, par }) => `
  <h2>${label}</h2><p>${strokes} stroke${strokes > 1 ? "s" : ""} (par ${par})</p>
  <button data-action="next">Next hole →</button>`;

export function scorecardView({ defs, scores, total, newBest }) {
  const par = defs.reduce((sum, d, i) => sum + (scores[i] !== null ? d.par : 0), 0), diff = total - par;
  const rows = defs.map((d, i) => `<tr><td>${i + 1}. ${d.name}</td><td>${d.par}</td><td><b>${scores[i] ?? "–"}</b></td></tr>`).join("");
  return `<h2>Round complete!</h2>${newBest ? '<p class="best">🏆 New best round!</p>' : ""}
    <table><tr><th align="left">Hole</th><th>Par</th><th>Score</th></tr>${rows}
    <tr><td><b>Total</b></td><td>${par}</td><td><b>${total}</b> (${diff > 0 ? "+" : ""}${diff})</td></tr></table>
    <div class="stack"><button data-action="play">Play again</button><button class="alt" data-action="menu">Main menu</button></div>`;
}
