/* Accessible custom range slider (pointer + keyboard). Returns a getter for the value as a 0–1 fraction. */
window.LP = window.LP || {};

LP.makeSlider = function makeSlider(el, valEl, onChange) {
  const fill = el.querySelector(".fill"), knob = el.querySelector(".knob");
  const set = v => {
    v = Math.min(100, Math.max(1, v));
    el.dataset.value = v;
    el.setAttribute("aria-valuenow", v.toFixed(2));
    fill.style.width = v + "%";
    knob.style.left = v + "%";
    valEl.textContent = v.toFixed(2) + "%";
    onChange();
  };
  const fromEvent = e => {
    const r = el.getBoundingClientRect();
    set(Math.round(((e.clientX - r.left) / r.width) * 100));
  };
  el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); fromEvent(e); el.focus(); });
  el.addEventListener("pointermove", e => { if (el.hasPointerCapture(e.pointerId)) fromEvent(e); });
  el.addEventListener("keydown", e => {
    const v = +el.dataset.value;
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (step) { e.preventDefault(); set(v + step); }
    if (e.key === "Home") { e.preventDefault(); set(1); }
    if (e.key === "End") { e.preventDefault(); set(100); }
  });
  set(+el.dataset.value);
  return () => +el.dataset.value / 100;
};
