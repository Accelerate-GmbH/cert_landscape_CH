import { LIGHT_WORD, UNKNOWN_KEY, locale, t } from "./text.js";
export { LIGHT_WORD };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Display of a number field (docs/DATA_CONTRACT.md NUM-3): at most one decimal place, the
// precision of shares, means, series, rankings and overview cells; a field of precision 0
// (rated score, count) holds integers and so shows none. Decimal separator of the language.
// A non-zero value whose one-decimal rounding is 0 shows as «< 0.1», so a positive value never
// reads as 0; a missing value (null, undefined, not a number) shows as «no value», never as 0.
export const fmt = (v) => {
  const x = v === null || v === undefined || v === "" ? NaN : Number(v);
  if (!Number.isFinite(x)) return t("no_value");
  const nf = new Intl.NumberFormat(locale(), { maximumFractionDigits: 1, useGrouping: false });
  const r = Math.round(Math.abs(x) * 10) / 10;
  if (x !== 0 && r === 0) return `${x < 0 ? "−" : ""}< ${nf.format(0.1)}`;
  return (x < 0 ? "−" : "") + nf.format(r);
};

export function light(v, cfg) {
  if (v === null || v === undefined) return "none";
  const g = (cfg && cfg.green) || 80, y = (cfg && cfg.yellow) || 50;
  return v >= g ? "green" : v >= y ? "yellow" : "red";
}

// a traffic light; a light this page does not know shows grey and is labelled «unknown» (contract CV-4)
const LIGHTS = ["green", "yellow", "red", "none"];
export function dot(l, label) {
  const known = LIGHTS.includes(l);
  return `<span class="dot ${known ? l : "none"}" role="img" aria-label="${esc(label || (known ? LIGHT_WORD[l] : t(UNKNOWN_KEY)))}"${known ? "" : " data-unknown"}></span>`;
}

// a check status (pass, partial, fail) as a light; «–» for n/a or no status; «unknown» for any other
// value (docs/DATA_CONTRACT.md CV-4)
const STATUS_LIGHT = { pass: "green", partial: "yellow", fail: "red" };
export function statusDot(s) {
  if (Object.hasOwn(STATUS_LIGHT, s)) return dot(STATUS_LIGHT[s]);
  if (s === "n/a" || s === null || s === undefined || s === "") return '<span class="muted">–</span>';
  return `<span class="muted small" data-unknown>${esc(t(UNKNOWN_KEY))}</span>`;
}

// own value against the benchmark, on a 0–100 scale
export function bar(own, best, bestLabel) {
  const o = own === null || own === undefined ? null : Math.max(0, Math.min(100, own));
  const b = best === null || best === undefined ? null : Math.max(0, Math.min(100, best));
  return `<div class="bar" role="img" aria-label="${esc(t("bar_label", { o: fmt(o), b: bestLabel, v: fmt(b) }))}">
    ${o !== null ? `<span class="own" style="width:${o}%"></span>` : ""}
    ${b !== null ? `<span class="best" style="left:${b}%" title="${esc(bestLabel)}: ${fmt(b)}"></span>` : ""}
  </div>`;
}

export const cc = (c) => (c ? `<span class="cc${c === "CH" ? "" : " abroad"}">${esc(c)}</span>` : "");
// a UID with a page (uids.json) links to it; the name too where given
export const hasUid = (u, set) => !!(u && set && set.has(String(u).replace(/\D/g, "")));
export const uidName = (u, name, set) => (hasUid(u, set) ? `<a href="#/uid/${encodeURIComponent(u)}">${esc(name)}</a>` : esc(name));
export const uidRef = (u, set) => (!u ? "" : hasUid(u, set) ? `<a href="#/uid/${encodeURIComponent(u)}">${esc(u)}</a>` : uidLink(u));
export const uidLink = (u) => (u ? `<a href="https://www.uid.admin.ch/Detail.aspx?uid_id=${encodeURIComponent(u)}" target="_blank" rel="noopener" title="${esc(t("uid_title"))}">${esc(u)}</a>` : "");

export const HOME_KEY = "tp.home";
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } },
};

// Drill-down context (requirement of 14.12.2026: a drill-down stays in the context of the navigation).
// Every drill-down has an address naming the item it opens; the view that renders an address returns the
// element of that item, and the router brings it into view below the sticky header, moves the keyboard
// focus to it and marks it. Each history entry keeps its scroll position (state «y»), so that the browser's
// back and forward buttons return to the position of the moment the user left it.
export function remember() {
  try { history.replaceState({ ...(history.state || {}), y: Math.round(window.scrollY) }, ""); } catch { /* history not writable */ }
}
// a drill-down inside a view: a new history entry without rendering the view again (no hashchange event)
export function pushRoute(hash) {
  remember();
  try { history.pushState(null, "", hash); } catch { location.hash = hash; }
}
// the address of the current entry changes (e.g. a detail is closed); its scroll position is kept
export function replaceRoute(hash) {
  try { history.replaceState(history.state, "", hash); } catch { /* history not writable */ }
}
export function reveal(el) {
  if (!el) return;
  for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
  const hdr = document.querySelector("header.top");
  const sticky = hdr && getComputedStyle(hdr).position === "sticky";
  el.style.scrollMarginTop = `${(sticky ? hdr.getBoundingClientRect().height : 0) + 12}px`;
  if (!el.matches("a[href], button, input, select, textarea, summary, [tabindex]")) el.setAttribute("tabindex", "-1");
  el.scrollIntoView({ block: "start" });
  el.focus({ preventScroll: true });
  el.classList.remove("drill-hit");
  void el.offsetWidth;
  el.classList.add("drill-hit");
}
