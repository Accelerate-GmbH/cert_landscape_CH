// Router and shared controls: search with suggestions, role, home organisation.
import * as data from "./data.js";
import * as start from "./views/start.js";
import * as org from "./views/org.js";
import * as compare from "./views/compare.js";
import * as deps from "./views/deps.js";
import * as infra from "./views/infra.js";
import * as service from "./views/service.js";
import * as swiyudid from "./views/swiyudid.js";
import * as swiyuexp from "./views/swiyuexp.js";
import * as uidpage from "./views/uid.js";
import * as basics from "./views/basics.js";
import * as gov from "./views/gov.js";
import * as report from "./views/report.js";
import * as plan from "./views/plan.js";
import * as proc from "./views/proc.js";
import * as lens from "./views/lens.js";
import * as feedback from "./feedback.js";
import { esc, store, remember, reveal } from "./ui.js";
import { LEVEL_ONE, LANG, LANGS, setLang, t } from "./text.js";

const view = document.getElementById("view");

// texts of the page frame (header, footer) in the chosen language
function frame() {
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-t]").forEach((n) => { n.textContent = t(n.dataset.t); });
  document.querySelectorAll("[data-t-ph]").forEach((n) => { n.placeholder = t(n.dataset.tPh); });
  document.querySelectorAll("[data-t-label]").forEach((n) => { n.setAttribute("aria-label", t(n.dataset.tLabel)); });
}
const langSel = document.getElementById("lang");
langSel.innerHTML = Object.keys(LANGS).map((l) => `<option value="${l}"${l === LANG ? " selected" : ""}>${l.toUpperCase()}</option>`).join("");
langSel.addEventListener("change", () => { setLang(langSel.value); frame(); route(); });
frame();
const roleSel = document.getElementById("role");
roleSel.value = store.get("tp.role") || "lay";
roleSel.addEventListener("change", () => { store.set("tp.role", roleSel.value); route(); });

function parse() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const params = Object.fromEntries(new URLSearchParams(qs || ""));
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "karte") return { name: "start", sub: "lens", params: { ...params, key: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  if (parts[0] === "grundlagen") return { name: "basics", params };
  // observed requirements in procurement (docs/DATA_CONTRACT.md 2.29.0, procurement.json)
  if (parts[0] === "beschaffung") return { name: "gov", sub: "proc", params: { ...params, item: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  if (parts[0] === "governance") return { name: "gov", params: { ...params, law: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  if (parts[0] === "baustein") return { name: "start", sub: "infra", params: { ...params, key: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  if (parts[0] === "abhaengigkeiten") return { name: "deps", params };
  if (parts[0] === "anbieter" && parts[1]) return { name: "deps", sub: "anbieter", params: { ...params, id: decodeURIComponent(parts[1]) } };
  if (parts[0] === "uid" && parts[1]) return { name: "start", sub: "uid", params: { ...params, uid: decodeURIComponent(parts[1]) } };
  // a DID of the swiyu Trust Registry under the swiyu service page (docs/DATA_CONTRACT.md 2.21.0)
  // the lists, the check of a DID, the history and the map of the swiyu Trust Registry (docs/DATA_CONTRACT.md 2.22.0)
  if (parts[0] === "dienst" && parts[1] === "swiyu" && ["register", "inspect", "history", "map"].includes(parts[2])) return { name: "start", sub: "swiyuexp", params: { ...params, view: parts[2] } };
  if (parts[0] === "dienst" && parts[1] === "swiyu" && parts[2] === "did" && parts[3]) return { name: "start", sub: "swiyudid", params: { ...params, did: decodeURIComponent(parts[3]) } };
  if (parts[0] === "dienst" && parts[1]) return { name: "start", sub: "dienst", params: { ...params, id: decodeURIComponent(parts[1]) } };
  if (parts[0] === "anbieter") return { name: "deps", params };
  if (parts[0] === "vergleich") return { name: "compare", params: { ...params, key: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  if (parts[0] === "org" && parts[2] === "plan") return { name: "org", sub: "plan", params: { ...params, key: decodeURIComponent(parts[1] || "") } };
  if (parts[0] === "org" && parts[2] === "bericht") return { name: "org", sub: "report", params: { ...params, key: decodeURIComponent(parts[1] || "") } };
  if (parts[0] === "org") return { name: "org", params: { ...params, key: parts[1] ? decodeURIComponent(parts[1]) : undefined } };
  return { name: "start", params };
}

// scroll position per history entry (ui.js remember): the browser does not restore it, the router does
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
let saveTimer = 0;
window.addEventListener("scroll", () => { clearTimeout(saveTimer); saveTimer = setTimeout(remember, 200); }, { passive: true });
// the position at the moment a link of the site is followed
document.addEventListener("click", (ev) => {
  if (ev.target.closest && ev.target.closest('a[href^="#/"]')) { clearTimeout(saveTimer); remember(); }
}, true);

// nav: the address changed (link, back, forward), not the language or the role
async function route(nav) {
  clearTimeout(saveTimer);
  const r = parse();
  // an entry visited before (back, forward, reload) returns to its scroll position
  const st = history.state, backTo = st && Number.isFinite(st.y) ? st.y : null;
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === r.name));
  view.innerHTML = `<p class="muted">${esc(t("loading"))}</p>`;
  // no data view for data of a version this page cannot display (ADR-024, item 8)
  const c = await data.compat();
  if (!c.ok) {
    view.innerHTML = `<p class="notice" role="alert" id="version-notice">${esc(t("version_unsupported", { v: c.found || t("version_unknown") }))}</p>`;
    return;
  }
  // a view returns the element of the item its address names (drill-down target), if any
  let target = null;
  try {
    if (r.sub === "report") target = await report.render(view, r.params, roleSel.value);
    else if (r.sub === "plan") target = await plan.render(view, r.params);
    else if (r.name === "org") target = await org.render(view, r.params, roleSel.value);
    else if (r.sub === "lens") target = await lens.render(view, r.params);
    else if (r.name === "basics") target = await basics.render(view, r.params);
    else if (r.sub === "proc") target = await proc.render(view, r.params);
    else if (r.name === "gov") target = await gov.render(view, r.params);
    else if (r.sub === "infra") target = await infra.render(view, r.params, roleSel.value);
    else if (r.sub === "uid") target = await uidpage.render(view, r.params);
    else if (r.sub === "swiyudid") target = await swiyudid.render(view, r.params);
    else if (r.sub === "swiyuexp") target = await swiyuexp.render(view, r.params, r.params.view);
    else if (r.sub === "dienst" || r.sub === "anbieter") target = await service.render(view, r.params, r.sub);
    else if (r.name === "deps") target = await deps.renderList(view, r.params);
    else if (r.name === "compare") target = await compare.render(view, r.params, roleSel.value);
    else target = await start.render(view, r.params, roleSel.value);
  } catch (e) {
    view.innerHTML = `<p>${esc(t("load_error", { e: e.message }))}</p>`;
  }
  feedback.render(() => asof);
  if (backTo !== null) window.scrollTo(0, backTo);
  else if (target && target.nodeType === 1 && view.contains(target)) reveal(target);
  else {
    window.scrollTo(0, 0);
    // a new page: the keyboard focus moves to its heading
    const h1 = nav === true && view.querySelector("h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
  }
}
window.addEventListener("hashchange", () => route(true));

// search with suggestions over all entities
const q = document.getElementById("q"), sugg = document.getElementById("sugg");
let rows = [], active = -1;
const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
data.compat().then((c) => c.ok && data.index()).then((ix) => { if (!ix) return; rows = ix.rows.map((r) => [...r, norm(r[1] + " " + (r[4] || ""))]); });
function show(list) {
  sugg.innerHTML = list.map((r, i) => `<li role="option" id="s${i}" data-key="${esc(r[0])}"${i === active ? ' aria-selected="true"' : ""}>
    <b>${esc(r[1])}</b> <span class="muted">${esc(LEVEL_ONE[r[0].split(":")[0]])}${r[2] ? " · " + esc(r[2]) : ""}${r[5] ? " · " + esc(r[0].startsWith("education:") ? t("edu_" + r[5]) : r[5]) : ""}</span></li>`).join("");
  sugg.hidden = !list.length;
  q.setAttribute("aria-expanded", String(!!list.length));
}
let current = [];
q.addEventListener("input", () => {
  const t = norm(q.value.trim());
  active = -1;
  if (t.length < 2) { current = []; show(current); return; }
  current = rows.filter((r) => r[6].includes(t))
    .sort((a, b) => (norm(a[1]).startsWith(t) ? 0 : 1) - (norm(b[1]).startsWith(t) ? 0 : 1) || a[1].length - b[1].length).slice(0, 10);
  show(current);
});
q.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
    ev.preventDefault();
    active = Math.max(0, Math.min(current.length - 1, active + (ev.key === "ArrowDown" ? 1 : -1)));
    show(current);
  } else if (ev.key === "Enter" && current.length) {
    go(current[Math.max(0, active)][0]);
  } else if (ev.key === "Escape") { show([]); }
});
sugg.addEventListener("mousedown", (ev) => { const li = ev.target.closest("li"); if (li) go(li.dataset.key); });
function go(key) { q.value = ""; current = []; show([]); location.hash = `#/org/${encodeURIComponent(key)}`; }

let asof = "";
data.compat().then((c) => c.ok && data.meta()).then((m) => { if (!m) return; asof = (m.data_generated || "").slice(0, 10); document.getElementById("asof").textContent = asof; });
route();
