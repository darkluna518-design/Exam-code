/* Pure calculation helpers: no DOM access, so they are easy to reason about and test. */
window.LP = window.LP || {};

(() => {
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* Whole months between two yyyy-mm-dd dates (at least 1). */
  LP.monthsBetween = function (a, b) {
    const d0 = new Date(a), d1 = new Date(b);
    if (isNaN(d0) || isNaN(d1) || d1 <= d0) return 1;
    const days = (d1 - d0) / 86400000;
    return Math.max(1, Math.round(days / 30.44));
  };

  /* True when both dates are set and the campaign ends after it starts. */
  LP.isValidRange = function (a, b) {
    const d0 = new Date(a), d1 = new Date(b);
    return !isNaN(d0) && !isNaN(d1) && d1 > d0;
  };

  /* yyyy-mm-dd -> dd-Mon-yyyy */
  LP.fmtDate = function (v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
    return m ? `${m[3]}-${MON[+m[2] - 1]}-${m[1]}` : "";
  };

  /* Work the funnel backwards: revenue target -> customers -> leads -> prospects. */
  LP.funnel = function ({ revenue, aov, leadRate, prospectRate, start, end }) {
    revenue = Math.max(0, revenue || 0);
    aov = Math.max(0, aov || 0);
    const customers = aov > 0 ? Math.ceil(revenue / aov) : 0;
    const leads = Math.ceil(customers / leadRate);
    const prospects = Math.ceil(leads / prospectRate);
    const months = LP.monthsBetween(start, end);
    return { customers, leads, prospects, months };
  };
})();
