// «Karte als Linse»: one series (overall, a category or a building block) on the
// map of Switzerland, per municipality or per canton, in the colours of the
// traffic light. Boundaries come from map-ch.json, built from swiss-maps when the
// site is built (tools/build_map.mjs); values from scores.json.
// Canton scope (#/karte/<series>?canton=<number>): the municipalities whose row in
// index.json names the canton's abbreviation (third cell), framed to their extent.
// An unknown series or canton shows a message; no other view is substituted
// (private #356).
import * as data from "../data.js";
import { t, LAYERS, BLOCK_WHAT, LEVELS as ALL_LEVELS } from "../text.js";
import { esc, fmt, light } from "../ui.js";
import { seriesName } from "./compare.js";

// the levels with a map: municipalities and cantons, named in the current language
const mapLevels = () => ALL_LEVELS.filter(([k]) => k === "municipality" || k === "canton");
let mapCache = null;
export const loadMap = () => (mapCache ||= fetch(`map-ch.json?v=${data.build()}`).then((r) => {
  if (!r.ok) throw new Error(`map-ch.json: ${r.status}`);
  return r.json();
}));

export async function render(el, params) {
  const [sc, meta, ix] = await Promise.all([data.scores(), data.meta(), data.index()]);
  let map;
  try {
    map = await loadMap();
  } catch {
    el.innerHTML = `<section class="lead"><h1>${esc(t("map_title"))}</h1><p>${esc(t("map_missing"))}</p></section>`;
    return;
  }
  // «mail» was a series of its own until the block ext.mail carried the mail value (24.11.2026)
  const key = params.key === "mail" ? "blk:ext.mail" : params.key || "overall";
  const reject = (msg) => {
    el.innerHTML = `<section class="lead"><h1>${esc(t("map_title"))}</h1><p class="notice" data-map-error>${esc(msg)}</p>
      <p><a href="#/karte/overall">${esc(t("map_to_overall"))}</a></p></section>`;
  };
  if (!sc.series.includes(key)) return reject(t("map_unknown_series", { k: key }));
  const series = key;
  const scope = params.canton === undefined ? null : ix.rows.find((r) => r[0] === `canton:${params.canton}`);
  if (params.canton !== undefined && (!scope || !scope[2] || !map.cantons[params.canton])) return reject(t("map_unknown_canton", { c: params.canton }));
  const level = scope ? "municipality" : mapLevels().some(([k]) => k === params.level) ? params.level : "municipality";
  const si = sc.series.indexOf(series), cfg = meta.cfg;
  const names = Object.fromEntries(ix.rows.map((r) => [r[0], r[1]]));
  const inScope = scope ? new Set(ix.rows.filter((r) => r[0].startsWith("municipality:") && r[2] === scope[2]).map((r) => r[0].slice(13))) : null;
  const shapes = level === "canton" ? map.cantons
    : scope ? Object.fromEntries(Object.entries(map.municipalities).filter(([id]) => inScope.has(id))) : map.municipalities;
  const count = { green: 0, yellow: 0, red: 0, none: 0 };
  const paths = Object.entries(shapes).map(([id, d]) => {
    const key = `${level}:${id}`;
    const v = (sc.rows[key] || [])[si] ?? null;
    const l = sc.rows[key] ? light(v, cfg) : "none";
    count[l] += 1;
    // a boundary without an entry in the directory belongs to no municipality (tools/check_map.mjs): no link
    if (level === "municipality" && !(key in names)) {
      count[l] -= 1;
      const lbl = t("map_no_municipality");
      return `<path class="ar none nomun" d="${d}" aria-label="${esc(lbl)}"><title>${esc(lbl)}</title></path>`;
    }
    const label = `${names[key] || id}: ${v === null ? t("no_value") : fmt(v)}`;
    return `<a href="#/org/${encodeURIComponent(key)}" aria-label="${esc(label)}"><path class="ar ${l}" d="${d}"><title>${esc(label)}</title></path></a>`;
  }).join("");
  const borders = scope ? `<path class="cb" d="${map.cantons[params.canton]}"/>`
    : level === "municipality" ? Object.values(map.cantons).map((d) => `<path class="cb" d="${d}"/>`).join("") : "";
  const lakes = map.lakes.map((d) => `<path class="lk" d="${d}"/>`).join("");
  const group = (s) => (s.startsWith("blk:") ? s.slice(4).split(".")[0] : "total");
  const opts = [...new Set(sc.series.map(group))].map((g) => `<optgroup label="${esc(g === "total" ? t("total_and_areas") : (LAYERS[g] || {}).name || g)}">${sc.series
    .filter((s) => group(s) === g).map((s) => `<option value="${esc(s)}"${s === series ? " selected" : ""}>${esc(seriesName(s))}</option>`).join("")}</optgroup>`).join("");
  const scopeQ = scope ? `?canton=${encodeURIComponent(params.canton)}` : `?level=${level}`;
  el.innerHTML = `<section class="lead"><h1>${esc(t("map_title"))}: ${esc(seriesName(series))}${scope ? ` · ${esc(scope[1])}` : ""}</h1>
      ${series.startsWith("blk:") && BLOCK_WHAT[series.slice(4)] ? `<p class="sub" data-map-what>${esc(t("measured_as"))}: ${esc(BLOCK_WHAT[series.slice(4)])}</p>` : ""}
      ${scope ? `<p class="sub" data-map-scope><a href="#/org/${encodeURIComponent(scope[0])}">${esc(scope[1])}</a>: ${esc(t("map_scope", { n: Object.keys(shapes).length }))}</p>` : ""}
      <div class="tabs">${scope ? `<a class="tab" href="#/karte/${encodeURIComponent(series)}?level=municipality">${esc(t("map_whole_ch"))}</a>`
        : mapLevels().map(([k, nm]) => `<a class="tab${k === level ? " on" : ""}" href="#/karte/${encodeURIComponent(series)}?level=${k}">${esc(nm)}</a>`).join("")}</div>
      <div class="filters"><label>${esc(t("show"))} <select data-f="key">${opts}</select></label>
        <span class="legend"><span class="sw green"></span>${esc(t("lg_green", { g: cfg.green }))}: ${count.green}
        <span class="sw yellow"></span>${esc(t("lg_yellow", { y: cfg.yellow, g: cfg.green }))}: ${count.yellow}
        <span class="sw red"></span>${esc(t("lg_red", { y: cfg.yellow }))}: ${count.red}
        <span class="sw none"></span>${esc(t("no_value"))}: ${count.none}</span></div></section>
    <svg class="chmap${scope ? " scoped" : ""}" viewBox="${map.viewBox}" aria-label="${esc(t("map_aria", { s: seriesName(series) }) + (scope ? " · " + scope[1] : ""))}"><g class="areas">${paths}</g>${borders}${lakes}</svg>
    <p class="muted small">${esc(t("map_note"))} ${esc(map.source)}.</p>`;
  el.querySelector("[data-f=key]").addEventListener("change", (ev) => {
    location.hash = `#/karte/${encodeURIComponent(ev.target.value)}${scopeQ}`;
  });
  // canton scope: frame the canton's municipalities (bounding box of the drawn areas, 2 % margin)
  if (scope) {
    const svg = el.querySelector("svg.chmap"), b = svg.querySelector("g.areas").getBBox();
    if (b.width && b.height) {
      const m = 0.02 * Math.max(b.width, b.height);
      svg.setAttribute("viewBox", `${b.x - m} ${b.y - m} ${b.width + 2 * m} ${b.height + 2 * m}`);
    }
  }
}
