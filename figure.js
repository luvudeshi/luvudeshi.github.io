// Number of connected components of the closure of the range of the divisor
// function sigma_{-r}, for r = 1.80, 1.81, ..., 4.40.
const PIECES = [1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,5,5,5,5,5,5,5,5,5,5,5,5,5,5,7,7,7,7,9,9,9,9,9,9,9,9,9,9,10,10,10,12,12,12,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,15,15,15,16,16,16,16,18,18,18,18,19,20,20,20,20,22,22,22,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,36,36,46,46,46,46,46,46,46,46,46,46,46,46,54,56,62,62,69,76,91,92,92,92,92,92,98,103,103,103,103,108,113,113,116,119,119,125,130,130,130,131,132,132,135,138,140,140,140,140,140,140,140,140,140,140,141,141,195,196,196,196,196,244,244,244,248,248,248,248,248,248,249,249,249,249,251,251,251,253,251,252,252,252,260,262,264,267,274];

const slider = document.getElementById("r");
const line = document.getElementById("marker");
const readout = document.getElementById("readout");

function show() {
  const i = Number(slider.value);
  const r = (1.8 + i / 100).toFixed(2);
  const n = PIECES[i];
  const text = `${n} ${n === 1 ? "piece" : "pieces"} at r = ${r}`;
  line.style.left = `${(100 * i) / (PIECES.length - 1)}%`;
  readout.textContent = text;
  slider.setAttribute("aria-valuetext", text);
}

slider.addEventListener("input", show);
slider.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || e.buttons) return;
  const box = slider.getBoundingClientRect();
  slider.value = Math.round(((e.clientX - box.left) / box.width) * (PIECES.length - 1));
  show();
});
slider.hidden = line.hidden = false;
show();
