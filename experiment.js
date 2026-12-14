import { runs } from "./iris-runs.js";

const slider = document.querySelector("#seed");
const buttons = document.querySelectorAll(".presets button");
const reference = runs[42];
const baseline = new Set(reference.ids);
const matrix = document.querySelector("#matrix");
const cells = Array.from({ length: 150 }, (_, index) => {
  const cell = document.createElement("i");
  cell.title = "Iris record " + (index + 1);
  matrix.append(cell);
  return cell;
});

function render() {
  const current = runs[slider.value];
  const selected = new Set(current.ids);
  let shared = 0;
  cells.forEach((cell, index) => {
    const paper = baseline.has(index);
    const repo = selected.has(index);
    if (paper && repo) shared++;
    cell.classList.toggle("paper", paper);
    cell.classList.toggle("repo", repo);
    cell.classList.toggle("both", paper && repo);
  });
  document.querySelector("#seed-value").value = slider.value;
  document.querySelector("#seed-label").textContent = slider.value;
  document.querySelector("#score").textContent = current.f1.toFixed(6);
  document.querySelector("#overlap").textContent = shared + " / " + current.ids.length;
  document.querySelector("#try-seed").href = "?example=seeds&seed=" + slider.value + "#workspace";
  buttons.forEach(button => button.setAttribute("aria-pressed", String(button.value === slider.value)));
}

document.querySelector("#baseline").textContent = reference.f1.toFixed(6);
const initialSeed = new URLSearchParams(location.search).get("seed");
if (/^\d{1,2}$/.test(initialSeed)) slider.value = Number(initialSeed);
buttons.forEach(button => button.addEventListener("click", () => {
  slider.value = button.value;
  render();
}));
slider.addEventListener("input", render);
render();
