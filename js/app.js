/* Wires the form, sliders, stat cards and chart together. */
(() => {
  const $ = id => document.getElementById(id);
  let t = LP.i18n.en;

  /* ---------- remember the last inputs between visits ---------- */
  const STORAGE_KEY = "leadPredictor:v1";
  const FIELDS = ["language", "currency", "start", "end", "revenue", "aov"];
  const SLIDERS = ["leadRate", "prospectRate"];

  function loadState() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) { return; }
    if (!saved || typeof saved !== "object") return;
    FIELDS.forEach(id => {
      const el = $(id);
      if (typeof saved[id] !== "string") return;
      if (el.tagName === "SELECT" && ![...el.options].some(o => o.value === saved[id])) return;
      el.value = saved[id];
    });
    SLIDERS.forEach(id => {
      const v = +saved[id];
      if (v >= 1 && v <= 100) $(id).dataset.value = v;
    });
  }

  function saveState() {
    const state = {};
    FIELDS.forEach(id => state[id] = $(id).value);
    SLIDERS.forEach(id => state[id] = +$(id).dataset.value);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage disabled */ }
  }

  loadState();

  const chart = LP.createChart({ svg: $("chart"), tip: $("tooltip"), wrap: $("chartWrap") });

  function readInputs() {
    return {
      revenue: +$("revenue").value,
      aov: +$("aov").value,
      leadRate: getLeadRate(),
      prospectRate: getProspectRate(),
      start: $("start").value,
      end: $("end").value
    };
  }

  function renderStats(m) {
    const pct = v => (m.prospects ? Math.round((v / m.prospects) * 100) : 0);
    $("valP").textContent = m.prospects.toLocaleString();
    $("valL").textContent = m.leads.toLocaleString();
    $("valC").textContent = m.customers.toLocaleString();
    $("pctP").textContent = (m.prospects ? 100 : 0) + "%";
    $("pctL").textContent = pct(m.leads) + "%";
    $("pctC").textContent = pct(m.customers) + "%";
    $("barP").style.width = (m.prospects ? 100 : 0) + "%";
    $("barL").style.width = (m.prospects ? (m.leads / m.prospects) * 100 : 0) + "%";
    $("barC").style.width = (m.prospects ? (m.customers / m.prospects) * 100 : 0) + "%";
  }

  /* Flag an end date on or before the start date instead of silently treating it as one month. */
  function validateDates() {
    const start = $("start").value, end = $("end"), err = $("endError");
    if (start) {
      const next = new Date(start + "T00:00:00Z");
      next.setUTCDate(next.getUTCDate() + 1);
      end.min = next.toISOString().slice(0, 10);
    }
    const ok = LP.isValidRange(start, end.value);
    end.parentElement.classList.toggle("invalid", !ok);
    end.setAttribute("aria-invalid", String(!ok));
    err.textContent = t.endBeforeStart;
    err.hidden = ok;
  }

  function render() {
    $("startText").textContent = LP.fmtDate($("start").value);
    $("endText").textContent = LP.fmtDate($("end").value);
    validateDates();
    const m = LP.funnel(readInputs());
    renderStats(m);
    chart.draw(m, t);
    saveState();
  }

  function applyLanguage() {
    t = LP.i18n[$("language").value] || LP.i18n.en;
    const labels = document.querySelectorAll(".sidebar label");
    ["language", "currency", "start", "end", "revenue", "aov"].forEach((k, i) => labels[i].textContent = t[k]);
    document.querySelector(".prospects .stat-name").textContent = t.prospects;
    document.querySelector(".leads .stat-name").textContent = t.leads;
    document.querySelector(".customers .stat-name").textContent = t.customers;
    $("leadRateLbl").textContent = t.leadRate;
    $("prospectRateLbl").textContent = t.prospectRate;
    document.documentElement.lang = $("language").value;
    render();
  }

  let ready = false;
  const onSlide = () => ready && render();
  const getLeadRate = LP.makeSlider($("leadRate"), $("leadRateVal"), onSlide);
  const getProspectRate = LP.makeSlider($("prospectRate"), $("prospectRateVal"), onSlide);
  ready = true;

  ["revenue", "aov", "start", "end"].forEach(id => $(id).addEventListener("input", render));
  function applyCurrency() {
    document.querySelectorAll(".cur").forEach(s => s.textContent = $("currency").value);
    saveState();
  }
  $("currency").addEventListener("change", applyCurrency);
  $("language").addEventListener("change", applyLanguage);

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(render, 80); });

  applyCurrency();
  applyLanguage(); // also renders
})();
