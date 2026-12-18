/* Horizontal funnel bar chart drawn as SVG, with hover/tap tooltip. */
window.LP = window.LP || {};

LP.createChart = function ({ svg, tip, wrap }) {
  const SVGNS = "http://www.w3.org/2000/svg";
  const COLORS = { p: "#656e7d", l: "#80899a", c: "#b7bdc9" };
  const DESKTOP_G = { left: 51, right: 546, top: 46.7, bottom: 398.3 };
  const mq = window.matchMedia("(max-width: 1233px)");
  let G = DESKTOP_G;
  function layoutChart() {
    if (!mq.matches) { G = DESKTOP_G; svg.setAttribute("width", 580); svg.setAttribute("height", 466); return; }
    const w = wrap.clientWidth, h = wrap.clientHeight;
    svg.setAttribute("width", w); svg.setAttribute("height", h);
    G = { left: 40, right: w - 22, top: 6, bottom: h - 26 };
  }

  function el(name, attrs, parent) {
    const n = document.createElementNS(SVGNS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent && parent.appendChild(n);
    return n;
  }

  function niceStep(max, count) {
    const raw = max / count;
    const pow = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const n = raw / pow;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
  }

  function drawChart(m, t) {
    layoutChart();
    svg.innerHTML = "";
    const n = m.months;
    const rows = [];
    for (let i = 1; i <= n; i++) {
      rows.push({
        month: i,
        p: Math.round(m.prospects * i / n),
        l: Math.round(m.leads * i / n),
        c: Math.round(m.customers * i / n),
        pr: m.prospects * i / n, lr: m.leads * i / n, cr: m.customers * i / n
      });
    }
    const max = Math.max(1, m.prospects);
    const W = G.right - G.left, H = G.bottom - G.top;
    const x = v => G.left + (v / max) * W;
    const band = H / n;
    const yc = i => G.top + band * (i + 0.5);

    const grid = el("g", { stroke: "rgba(255,255,255,0.1)", "stroke-width": 1, "shape-rendering": "crispEdges" }, svg);
    const step = niceStep(max, mq.matches ? Math.max(2, Math.min(7, Math.floor(W / 72))) : 7);
    const ticks = [];
    for (let v = 0; v <= max + 1e-9; v += step) ticks.push(v);
    ticks.forEach(v => el("line", { x1: x(v), x2: x(v), y1: G.top - 3, y2: G.bottom + 6 }, grid));
    for (let i = 0; i < n; i++) el("line", { x1: G.left, x2: G.right + 1, y1: yc(i), y2: yc(i) }, grid);

    const bars = el("g", {}, svg);
    rows.forEach((r, i) => {
      const cy = yc(i);
      const g = el("g", { class: "bar" }, bars);
      el("rect", { x: G.left, y: cy - band * 0.45, width: x(r.pr) - G.left, height: band * 0.9, fill: COLORS.p }, g);
      el("rect", { x: G.left, y: cy - band * 0.4, width: x(r.lr) - G.left, height: band * 0.8, fill: COLORS.l }, g);
      el("rect", { x: G.left, y: cy - band * 0.335, width: x(r.cr) - G.left, height: band * 0.67, fill: COLORS.c }, g);
      const hit = el("rect", { x: G.left, y: cy - band / 2, width: W, height: band, fill: "transparent" }, g);
      const show = () => {
        tip.innerHTML = `${t.month} #${r.month}<br>${t.prospects}: ${r.p}<br>${t.leads}: ${r.l}<br>${t.customers}: ${r.c}`;
        tip.classList.add("show");
        const maxLeft = wrap.clientWidth - tip.offsetWidth - 2;
        tip.style.left = Math.max(G.left + 8, Math.min(x(r.pr) / 2 + G.left / 2 + 7, maxLeft)) + "px";
        tip.style.top = (cy - tip.offsetHeight / 2) + "px";
      };
      hit.addEventListener("mouseenter", show);
      hit.addEventListener("mousemove", show);
      hit.addEventListener("mouseleave", () => tip.classList.remove("show"));
      hit.addEventListener("touchstart", show, { passive: true });
    });

    const axis = el("g", { "font-size": 9 }, svg);
    // y ticks + labels
    rows.forEach((r, i) => {
      el("line", { x1: G.left - 6, x2: G.left - 1, y1: yc(i), y2: yc(i), stroke: "#c8ccd3", "stroke-width": 1, "shape-rendering": "crispEdges" }, axis);
      const tx = el("text", { x: G.left - 10, y: yc(i) + 3, "text-anchor": "end" }, axis);
      tx.textContent = r.month;
    });
    // x labels
    ticks.forEach(v => {
      el("line", { x1: x(v), x2: x(v), y1: G.bottom, y2: G.bottom + 6, stroke: "#c8ccd3", "stroke-width": 1, "shape-rendering": "crispEdges" }, axis);
      const tx = el("text", { x: x(v), y: G.bottom + 17, "text-anchor": "middle" }, axis);
      tx.textContent = `${+v.toFixed(2)} ${t.people}`;
    });
    const title = el("text", { x: 0, y: 0, "text-anchor": "middle", transform: `translate(${G.left - 17},${(G.top + G.bottom) / 2}) rotate(-90)` }, axis);
    title.textContent = t.months;
  }

  /* tapping outside the chart hides the tooltip on touch screens */
  document.addEventListener("touchstart", e => { if (!svg.contains(e.target)) tip.classList.remove("show"); }, { passive: true });

  return { draw: drawChart };
};
