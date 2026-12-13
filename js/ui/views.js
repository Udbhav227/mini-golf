import { icon } from "./icons.js";

const menuBack = `<button class="back" data-action="menu">${icon("left")} Back</button>`;
const delta = (strokes, par) => {
  if (strokes == null) return "–";
  const diff = strokes - par;
  return diff === 0 ? "E" : diff > 0 ? `+${diff}` : String(diff);
};

export const menuView = ({ best }) => `
  <div class="friends"><img src="assets/art/friends.webp" alt="Five friends standing together with their putters" draggable="false" /></div>
  <div class="welcome">
    <h1><img src="assets/art/minigolf.webp" alt="Mini Golf" draggable="false" /></h1>
    <div class="actions">
      <button class="primary" data-action="play">${icon("play")} Play</button>
      <button data-action="levels">${icon("flag")} Select hole ${icon("chevron")}</button>
      <button data-action="howto">${icon("help")} How to play ${icon("chevron")}</button>
    </div>
  </div>
  ${best ? `<div class="best">${icon("trophy")} Best round <b>${best}</b></div>` : ""}`;

export const howToView = () => `
  <h2>How to play</h2>
  <ul class="rules">
    <li><b>Drag back to aim</b> anywhere on the course. Pull farther for more power, then release to putt.</li>
    <li><b>Watch the hazards.</b> Sand slows the ball. Water adds a stroke. Bumpers kick it back.</li>
    <li><b>On a controller,</b> aim with the left stick. Hold A or RT to charge and release to putt. LB and RB fine-tune your aim. B cancels.</li>
    <li><b>Restart a hole</b> with R or Y. Use the home button or Start to return to the menu.</li>
  </ul>
  ${menuBack}`;

export const levelSelectView = (defs) => `
  <h2>Select hole</h2>
  <div class="levels">
    ${defs.map((d, i) => `
      <button data-action="level" data-level="${i}">
        <span class="number">${i + 1}</span>${d.name}
        <small>Par ${d.par}</small>${icon("chevron")}
      </button>`).join("")}
  </div>
  ${menuBack}`;

export const holeCompleteView = ({ label, strokes, par, name, index, total }) => `
  <div class="eyebrow">${icon("flag")} Hole ${index + 1} · ${name}</div>
  <h2>${label}</h2>
  <div class="result">
    <span>Par <b>${par}</b></span>
    <span>Strokes <b>${strokes}</b></span>
    <span>Total <b>${total}</b></span>
  </div>
  <div class="actions">
    <button class="primary" data-action="next">Next hole ${icon("right")}</button>
    <button class="back" data-action="menu">${icon("home")} Main menu</button>
  </div>`;

export function scorecardView({ defs, scores, total, newBest }) {
  const par = defs.reduce((sum, d, i) => sum + (scores[i] == null ? 0 : d.par), 0);
  const rows = defs.map((d, i) => `
    <tr>
      <th scope="row">${i + 1}. ${d.name}</th>
      <td>${d.par}</td><td>${scores[i] ?? "–"}</td>
      <td>${delta(scores[i], d.par)}</td>
    </tr>`).join("");
  return `
    <div class="eyebrow">${icon("trophy")} ${newBest ? "New personal best!" : "Scorecard"}</div>
    <h2>Round complete!</h2>
    <table aria-label="Round scorecard">
      <thead><tr><th scope="col">Hole</th><th scope="col">Par</th><th scope="col">Strokes</th><th scope="col">+/−</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th scope="row">Total</th><td>${par}</td><td>${total}</td><td>${delta(total, par)}</td></tr></tfoot>
    </table>
    <div class="actions">
      <button class="primary" data-action="play">${icon("restart")} Play again</button>
      <button class="back" data-action="menu">${icon("home")} Main menu</button>
    </div>`;
}
