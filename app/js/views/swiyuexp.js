// The swiyu Trust Registry as lists (#/dienst/swiyu/register), a check of one DID
// (#/dienst/swiyu/inspect), the count history (#/dienst/swiyu/history) and the map of the
// participants by their seat in the UID register (#/dienst/swiyu/map). Functions and presentation
// follow the open-source «Swiyu Trust Registry Explorer» (decision of Daniel Saeuberli,
// 17.12.2026); the implementation is the radar's own. Data: swiyu_list/<env>-<list>.json,
// swiyu_dids.json and register `swiyu` of infrastructure.json (docs/DATA_CONTRACT.md 2.22.0,
// SV-1 to SV-6, SX-1 to SX-5). Signatures are not verified (SV-4); validity is that at the time
// of fetching (SV-2).
//
// Every state that a user can return to is in the address: environment, list, search, filter,
// sort, page and the opened statement (row=<jti>); DID of the check; time range, scale and series
// of the history; environment of the map. Opening a statement adds a history entry (ui.js
// pushRoute), so that Back closes it at the same position; search, filter and sort replace the
// address of the current entry (ui.js replaceRoute).
import * as data from "../data.js";
import { LANG, locale, t } from "../text.js";
import { esc, uidRef, pushRoute, replaceRoute } from "../ui.js";
import { CLASSES, stamp, pick, vBadge, fetchedNote, didHref, didShort } from "./swiyu.js";
import { usersMap, swiyuExtra } from "./usermap.js";

export const ENVS = ["production", "sandbox"];
export const LISTS = ["identity", "verification", "issuance_auth", "verification_auth", "non_compliance", "protected_issuance"];
export const ABBR = { identity: "idTS", verification: "vqPS", issuance_auth: "piaTS", verification_auth: "pvaTS", non_compliance: "ncTLS", protected_issuance: "piTLS" };
const VIEWS = ["register", "inspect", "history", "map"];
const PAGE = 100;
const TRUST_LISTS = ["non_compliance", "protected_issuance"];
// the categorical order of the series of the history (one hue per list; environment by line style)
const SERIES_VAR = { identity: 1, verification: 2, issuance_auth: 3, verification_auth: 4, non_compliance: 5, protected_issuance: 6 };
const RANGES = ["7", "30", "90", "365", "all"];

// the address of a view of the explorer with its parameters (empty values left out)
export function xHref(view, p = {}) {
  const q = new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString();
  return `#/dienst/swiyu/${view}${q ? "?" + q : ""}`;
}

// base64url-decoding of a JWS part as UTF-8 JSON (RFC 7515 section 2; SX-2); null where it does not decode
function part(s) {
  try {
    const b = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0))));
  } catch { return null; }
}
// header and payload of a row: decoded from `jwt`, or as published where the JWS is withheld (SX-2, SX-4)
export function decoded(r) {
  if (r._d) return r._d;
  const [h, p] = r.jwt ? r.jwt.split(".") : [];
  r._d = r.jwt ? { header: part(h) || {}, payload: part(p) || {} } : { header: r.header || {}, payload: r.payload || {} };
  return r._d;
}

// a localised claim «<claim>#<tag>» of the payload in the page language, else the claim without tag, else another language (Trust Protocol 2.0, «Localization»)
function claim(p, key) {
  const by = {};
  Object.keys(p || {}).forEach((k) => { if (k.startsWith(key + "#")) { const l = k.slice(key.length + 1).toLowerCase().split("-")[0]; if (!by[l]) by[l] = p[k]; } });
  return by[LANG] || (typeof p[key] === "string" && p[key] ? p[key] : "") || by.de || by.fr || by.it || by.en || by.rm || "";
}

const num = (n) => new Intl.NumberFormat(locale()).format(n);
const epochDate = (v) => (typeof v === "number" ? `${stamp(new Date(v * 1000).toISOString().slice(0, 19) + "Z")} (${v})` : esc(JSON.stringify(v)));

// the time window and status classes apart (SX-3), and the combined class of SV-3
const timeBadge = (v) => `<span class="badge${v === "valid" ? " ok" : " warn"}" data-sx-time="${esc(v)}">${esc(t("sx_time_" + v))}</span>`;
const statusBadge = (v) => (v === null || v === undefined ? `<span class="muted small" data-sx-status="none">${esc(t("sx_status_none"))}</span>`
  : `<span class="badge${v === "valid" ? " ok" : v === "status_unknown" ? " wait" : " warn"}" data-sx-status="${esc(v)}">${esc(t("sx_status_" + v))}</span>`);

// the DID log in the Base Registry in short (SX-5, SV-6)
function logShort(l) {
  if (!l) return `<span class="muted small">${esc(t("sx_log_none"))}</span>`;
  if (l.status === "not_read") return `<span class="badge wait" data-sx-log="external">${esc(t("sx_log_external"))}</span>`;
  if (l.status === "unknown") return `<span class="badge wait" data-sx-log="unknown">${esc(t("swy_log_unknown_badge"))}</span>`;
  return `<span data-sx-log="read">${esc(t("sx_log_versions", { n: l.versions ?? "–" }))}${l.deactivated ? ` <span class="badge warn">${esc(t("swy_log_deact"))}</span>` : ""}</span>`;
}

// header of every view: what the page shows, the time of fetching and the note on signatures
function head(view, reg, params) {
  const env = ENVS.includes(params.env) ? params.env : "production";
  const tabs = VIEWS.map((v) => `<a class="tab${v === view ? " on" : ""}" href="${esc(xHref(v, v === "register" || v === "map" ? { env } : {}))}"${v === view ? ' aria-current="page"' : ""} data-sx-view="${v}">${esc(t("sx_view_" + v))}</a>`).join("");
  return `<section class="lead org" data-sx-head><nav class="crumbs" aria-label="${esc(t("crumbs_label"))}"><a href="#/dienst/swiyu">swiyu</a> › <span aria-current="page">${esc(t("sx_view_" + view))}</span></nav>
    <div class="kind">${esc(t("sx_kind"))}</div><h1>${esc(t("sx_h1_" + view))}</h1><p>${esc(t("sx_intro_" + view))}</p>
    ${fetchedNote(reg.fetched_at, reg.checked)}
    <nav class="tabs" aria-label="${esc(t("sx_views_label"))}">${tabs}</nav></section>`;
}

function envTabs(view, env, extra = {}) {
  return `<nav class="tabs" aria-label="${esc(t("sx_env_label"))}">${ENVS.map((e) => `<a class="tab${e === env ? " on" : ""}" href="${esc(xHref(view, { env: e, ...extra }))}"${e === env ? ' aria-current="true"' : ""} data-sx-env="${e}">${esc(t("env_" + e))}</a>`).join("")}</nav>`;
}

// -- register: the six lists of an environment --------------------------------------------------
// the number of statements of a list (statement kinds: total of SV-3; trust lists: entries of SV-5)
function listCount(e, l) {
  if (!e) return null;
  if (TRUST_LISTS.includes(l)) { const x = e[l]; return x ? (x.actors || x.types || []).length : null; }
  return ((e.statements || {})[l] || {}).total ?? null;
}

// columns per list: [key, label key, cell(row, d, ix, env) -> html, sort value(row, d, ix, env)]
const nameOf = (ix, env, did) => (((ix.dids || {})[did] || {}).name || {})[env] || "";
const logOf = (ix, env, did) => (((ix.dids || {})[did] || {}).log || {})[env] || null;
// flagged: DIDs named by the valid non-compliance trust list of the environment (SV-5), marked next to the name
function columns(list, uids, flagged = new Map()) {
  const flag = (r) => (flagged.get(r.sub) || []).map((f) => `<div class="small" data-swiyu-flag><span class="badge warn">${esc(t("swy_flag"))}</span> ${esc(t("swy_flag_d", { d: stamp(f.flagged_at), r: pick(f.reason) || "–" }))}</div>`).join("");
  const did = ["did", "sx_col_did", (r, d, ix, env) => (r.sub ? `<a class="mono small" href="${esc(didHref(r.sub, env))}" title="${esc(r.sub)}" data-sx-did>${esc(didShort(r.sub))}</a>` : "–"), (r) => r.sub || ""];
  const who = (k) => [k, k === "verifier" ? "sx_col_verifier" : "sx_col_issuer", (r, d, ix, env) => (nameOf(ix, env, r.sub) ? esc(nameOf(ix, env, r.sub)) : `<span class="muted small">${esc(t("swy_no_valid_name"))}</span>`), (r, d, ix, env) => nameOf(ix, env, r.sub).toLowerCase()];
  const issued = ["issued", "swy_col_issued", (r) => esc(stamp(r.issued_at)), (r) => r.issued_at || ""];
  const status = ["status", "sx_col_status", (r) => statusBadge(r.status), (r) => r.status || ""];
  const time = ["time", "sx_col_time", (r) => timeBadge(r.time), (r) => r.time];
  const valid = ["validity", "sx_col_validity", (r) => vBadge(r.validity), (r) => CLASSES.indexOf(r.validity)];
  const base = ["base", "sx_col_base", (r, d, ix, env) => logShort(logOf(ix, env, r.sub)), (r, d, ix, env) => { const l = logOf(ix, env, r.sub); return l && l.status === "read" ? l.versions || 0 : -1; }];
  if (list === "identity") {
    return [["name", "col_name", (r, d) => (r.withheld.length ? `<span class="muted small">${esc(t("swy_name_withheld"))}</span>` : esc(claim(d.payload, "entity_name") || "–")) + (r.validity === "valid" ? flag(r) : ""),
      (r, d) => (claim(d.payload, "entity_name") || "").toLowerCase()],
    ["state", "sx_col_state", (r, d) => (d.payload.is_state_actor === true ? esc(t("yes")) : d.payload.is_state_actor === false ? esc(t("sx_no")) : "–"), (r, d) => (d.payload.is_state_actor ? 1 : 0)],
    ["ids", "sx_col_ids", (r, d) => (Array.isArray(d.payload.registry_ids) ? d.payload.registry_ids.map((x) => `<div class="small">${esc(x.type || "")} ${x.type === "UID" ? uidRef(x.value, uids) : esc(x.value || "")}</div>`).join("") : "–"),
      (r, d) => (Array.isArray(d.payload.registry_ids) ? d.payload.registry_ids.map((x) => x.value).join(" ") : "")],
    did, issued, status, time, valid, base];
  }
  if (list === "verification") {
    return [who("verifier"), did, ["purpose", "sx_col_purpose", (r, d) => `${esc(claim(d.payload, "purpose_name") || "–")}<div class="mono small">${esc(((d.payload.request || {}).scope) || "")}</div>`,
      (r, d) => (claim(d.payload, "purpose_name") + " " + ((d.payload.request || {}).scope || "")).toLowerCase()], issued, status, time, valid];
  }
  if (list === "issuance_auth") {
    return [who("issuer"), did, ["vct", "sx_col_vct", (r, d) => { const c = d.payload.can_issue || {}; return `${esc(claim(c, "vct_name") || "")}<div class="mono small">${esc(c.vct || "–")}</div>`; },
      (r, d) => ((d.payload.can_issue || {}).vct || "")], issued, status, time, valid, base];
  }
  if (list === "verification_auth") {
    return [who("verifier"), did, ["fields", "sx_col_fields", (r, d) => `<span class="mono small">${esc((Array.isArray(d.payload.authorized_fields) ? d.payload.authorized_fields : []).join(", ") || "–")}</span>`,
      (r, d) => (d.payload.authorized_fields || []).join(",")], issued, status, time, valid, base];
  }
  return [["jti", "sx_col_jti", (r) => `<span class="mono small">${esc(r.jti || "–")}</span>`, (r) => r.jti || ""], issued,
    ["from", "swy_col_from", (r) => esc(stamp(r.valid_from)), (r) => r.valid_from || ""], ["until", "swy_col_until", (r) => esc(stamp(r.expires_at)), (r) => r.expires_at || ""], status, time, valid];
}

// the parsed statement: JOSE header and claims, dates as UTC with their value in seconds, status reference
function parsed(r, env) {
  const d = decoded(r);
  const val = (k, v) => {
    if (["iat", "nbf", "exp"].includes(k) && typeof v === "number") return esc(epochDate(v));
    if (k === "sub" && typeof v === "string") return `<a class="mono" href="${esc(didHref(v, env))}">${esc(v)}</a>`;
    if (k === "status" && v && typeof v === "object" && v.status_list) {
      return `<div class="small">${esc(t("sx_status_idx"))}: <b>${esc(String(v.status_list.idx))}</b></div><div class="small mono">${esc(t("sx_status_uri"))}: ${esc(String(v.status_list.uri || ""))}</div>`;
    }
    if (v && typeof v === "object") return `<pre class="sx-json">${esc(JSON.stringify(v, null, 2))}</pre>`;
    return `<span class="mono">${esc(String(v))}</span>`;
  };
  const tbl = (o, attr) => `<table class="deps sx-kv" ${attr}><tbody>${Object.entries(o).map(([k, v]) => `<tr><th class="mono small">${esc(k)}</th><td>${val(k, v)}</td></tr>`).join("")}</tbody></table>`;
  return `<h4>${esc(t("sx_header"))}</h4>${tbl(d.header, "data-sx-header")}<h4>${esc(t("sx_payload"))}</h4>${tbl(d.payload, "data-sx-payload")}
    ${r.withheld.length ? `<p class="small" data-sx-withheld>${esc(t("sx_withheld", { c: r.withheld.join(", ") }))}</p>` : ""}`;
}

// the detail of a statement: tabs «Statement» and «Base Registry», parsed and raw
function detail(r, i, list, env, ix, src) {
  const log = logOf(ix, env, r.sub);
  const reason = [r.reason, r.status_reason].filter(Boolean);
  const stTab = `<div role="tabpanel" id="sx-p-${i}-s" aria-labelledby="sx-t-${i}-s" data-sx-panel="statement">
      <p class="small">${esc(t("sx_col_status"))}: ${statusBadge(r.status)} · ${esc(t("sx_col_time"))}: ${timeBadge(r.time)} · ${esc(t("sx_col_validity"))}: ${vBadge(r.validity)}${reason.length ? ` <span class="muted mono small">(${esc(reason.join(", "))})</span>` : ""}</p>
      <div data-sx-parsed>${parsed(r, env)}</div>
      <p><button class="link" data-sx-raw aria-expanded="false" aria-controls="sx-raw-${i}">${esc(t("sx_raw_show"))}</button></p>
      <div id="sx-raw-${i}" hidden data-sx-rawbox>${r.jwt ? `<p class="small muted">${esc(t("sx_raw_d"))}</p><pre class="sx-json sx-jwt" data-sx-jwt>${esc(r.jwt)}</pre>` : `<p class="small" data-sx-raw-withheld>${esc(t("sx_raw_withheld"))}</p>`}
        <pre class="sx-json">${esc(JSON.stringify(decoded(r), null, 2))}</pre></div>
      <p class="small">${r.sub ? `<a href="${esc(didHref(r.sub, env))}" data-sx-didpage>${esc(t("sx_did_page"))} ›</a> · <a href="${esc(xHref("inspect", { did: r.sub }))}">${esc(t("sx_inspect_this"))} ›</a> · ` : ""}<a href="${esc(src + (r.sub && !TRUST_LISTS.includes(list) ? "&sub=" + encodeURIComponent(r.sub) : ""))}" rel="noopener">${esc(t("sx_in_registry"))}</a></p></div>`;
  const baseTab = `<div role="tabpanel" id="sx-p-${i}-b" aria-labelledby="sx-t-${i}-b" data-sx-panel="base" hidden>
      ${r.sub ? `<p>${logShort(log)}</p><p class="small">${esc(t(!log ? "sx_log_none_d" : log.status === "not_read" ? "sx_log_external_d" : log.status === "unknown" ? "sx_log_unknown_d" : "sx_log_read_d"))}</p>
        <p class="small"><a href="${esc(didHref(r.sub, env))}">${esc(t("sx_log_more"))} ›</a></p>` : `<p class="muted">${esc(t("sx_log_no_sub"))}</p>`}</div>`;
  const tab = (k, on) => `<button role="tab" id="sx-t-${i}-${k}" aria-controls="sx-p-${i}-${k}" aria-selected="${on}" tabindex="${on ? 0 : -1}" class="tab${on ? " on" : ""}" data-sx-tab="${k}">${esc(t(k === "s" ? "sx_tab_statement" : "sx_tab_base"))}</button>`;
  return `<div class="sx-detail-in"><div class="tabs" role="tablist" aria-label="${esc(t("sx_detail_label"))}">${tab("s", true)}${tab("b", false)}</div>${stTab}${baseTab}</div>`;
}

// the head of a trust list: the list statement's own dates and classes (SV-5, SX-3)
function listHead(doc) {
  const r = doc.statements[0];
  if (!doc.read || !r) return `<p class="muted" data-sx-list-unread>${esc(t("swy_list_not_read"))}</p>`;
  return `<table class="deps sx-kv" data-sx-listhead><tbody>
    <tr><th>${esc(t("swy_col_issued"))} (iat)</th><td>${esc(stamp(r.issued_at))}</td></tr>
    <tr><th>${esc(t("swy_col_from"))} (nbf)</th><td>${esc(stamp(r.valid_from))}</td></tr>
    <tr><th>${esc(t("swy_col_until"))} (exp)</th><td>${esc(stamp(r.expires_at))}</td></tr>
    <tr><th>${esc(t("sx_col_status"))}</th><td>${statusBadge(r.status)}</td></tr>
    <tr><th>${esc(t("sx_col_time"))}</th><td>${timeBadge(r.time)}</td></tr>
    <tr><th>${esc(t("sx_col_validity"))}</th><td>${vBadge(r.validity)}</td></tr></tbody></table>
    ${r.validity !== "valid" ? `<p class="small" data-swiyu-list-invalid>${esc(t("swy_list_invalid"))}</p>` : ""}`;
}

// the entries of a trust list: flagged actors with the reason in every language; protected types with their issuers
function entries(doc, env) {
  const x = doc.entries;
  if (!x) return "";
  if (doc.list === "non_compliance") {
    if (!x.length) return `<p class="muted" data-sx-nc-none>${esc(t("swy_nc_none"))}</p>`;
    return `<div class="tblwrap"><table class="cnt" data-sx-entries><thead><tr><th>${esc(t("col_name"))}</th><th>${esc(t("sx_col_did"))}</th><th>${esc(t("swy_col_flagged"))}</th><th>${esc(t("swy_col_reason"))}</th></tr></thead><tbody>
      ${x.map((a) => `<tr data-sx-nc-actor><td>${a.name ? esc(a.name) : `<span class="muted small">${esc(t("swy_no_valid_name"))}</span>`}</td>
        <td><a class="mono small" href="${esc(didHref(a.did, env))}" title="${esc(a.did)}" data-sx-did>${esc(didShort(a.did))}</a></td><td>${esc(stamp(a.flagged_at))}</td>
        <td>${Object.entries(a.reason || {}).map(([l, s]) => `<div lang="${esc(l)}"><span class="badge">${esc(l.toUpperCase())}</span> ${esc(s)}</div>`).join("") || "–"}</td></tr>`).join("")}</tbody></table></div>`;
  }
  return `<div class="tblwrap"><table class="cnt" data-sx-entries><thead><tr><th>${esc(t("swy_col_type"))}</th><th>${esc(t("swy_col_issuers"))}</th></tr></thead><tbody>
    ${x.map((ty, n) => `<tr data-sx-pi-type><td>${ty.name ? `<b>${esc(pick(ty.name))}</b>` : ""}<div class="mono small">${esc(ty.vct)}</div></td>
      <td>${ty.issuers.length ? `<details data-sx-pi-issuers="${n}"><summary>${esc(t("sx_pi_n", { n: ty.issuers.length }))}</summary><ul class="small">${ty.issuers.map((i) => `<li><a href="${esc(didHref(i.did, env))}" title="${esc(i.did)}">${i.name ? esc(i.name) : esc(didShort(i.did))}</a></li>`).join("")}</ul></details>`
        : `<span class="muted">${esc(t("swy_pi_none"))}</span>`}</td></tr>`).join("")}</tbody></table></div>`;
}

async function renderRegister(el, params, reg, uids) {
  const env = ENVS.includes(params.env) ? params.env : "production";
  const list = LISTS.includes(params.list) ? params.list : "identity";
  const e = (reg.envs || {})[env];
  const [doc, ix] = await Promise.all([data.swiyuList(env, list), data.swiyuDids().catch(() => ({ dids: {} }))]);
  const rows = doc.statements.map((r, i) => ({ ...r, _i: i }));
  const nc = (e || {}).non_compliance;
  const flagged = new Map(nc && nc.validity === "valid" ? nc.actors.map((a) => [a.did, nc.actors.filter((x) => x.did === a.did)]) : []);
  const cols = columns(list, uids, flagged);
  const state = { q: params.q || "", only: params.only === "valid", sort: params.sort || "", page: Math.max(0, parseInt(params.page, 10) || 0) };
  const listTabs = `<nav class="tabs sx-lists" aria-label="${esc(t("sx_lists_label"))}">${LISTS.map((l) => {
    const n = listCount(e, l);
    return `<a class="tab${l === list ? " on" : ""}" href="${esc(xHref("register", { env, list: l }))}"${l === list ? ' aria-current="true"' : ""} data-sx-list-tab="${l}" title="${esc(t("sx_name_" + l))}"><b>${esc(ABBR[l])}</b> <span class="small">${esc(t("sx_list_" + l))}</span>${n !== null ? ` <span class="muted small">${num(n)}</span>` : ""}</a>`;
  }).join("")}</nav>`;
  const nValid = rows.filter((r) => r.validity === "valid").length;
  const isTL = TRUST_LISTS.includes(list);
  const controls = isTL ? "" : `<div class="filters sx-controls" data-sx-controls>
      <label>${esc(t("sx_search"))} <input type="search" data-sx-q value="${esc(state.q)}" aria-describedby="sx-count"></label>
      <fieldset class="sx-only"><legend class="sr">${esc(t("sx_filter_label"))}</legend>
        <label><input type="radio" name="sx-only" value="" ${state.only ? "" : "checked"} data-sx-only> ${esc(t("sx_all", { n: num(rows.length) }))}</label>
        <label><input type="radio" name="sx-only" value="valid" ${state.only ? "checked" : ""} data-sx-only> ${esc(t("sx_valid_only", { n: num(nValid) }))}</label></fieldset>
      <span class="muted small" id="sx-count" data-sx-count aria-live="polite"></span></div>`;
  const help = `<div class="sx-help small" id="sx-help" hidden data-sx-help><p><b>${esc(t("sx_col_status"))}:</b> ${esc(t("sx_help_status"))}</p><p><b>${esc(t("sx_col_time"))}:</b> ${esc(t("sx_help_time"))}</p>
    <p><b>${esc(t("sx_col_validity"))}:</b> ${esc(t("sx_help_validity"))}</p>${list === "identity" || list === "issuance_auth" || list === "verification_auth" ? `<p><b>${esc(t("sx_col_base"))}:</b> ${esc(t("sx_help_base"))}</p>` : ""}</div>`;
  el.innerHTML = `${head("register", reg, params)}
    <section data-sx-register data-sx-env-on="${esc(env)}">${envTabs("register", env, { list })}${listTabs}
      <h2 data-sx-list="${esc(list)}">${esc(t("sx_name_" + list))} (${esc(doc.abbr)})</h2>
      <p class="small">${esc(t("sx_d_" + list))}</p>
      <p class="small sx-api" data-sx-api>${esc(t("sx_api"))}: <a class="mono" href="${esc(doc.src)}" rel="noopener">${esc(doc.src)}</a> · <a href="${esc(doc.api_spec)}" rel="noopener">${esc(t("sx_api_spec"))}</a> · <a href="${esc(doc.spec)}" rel="noopener">${esc(t("sx_type_spec", { a: doc.abbr }))}</a></p>
      ${isTL ? listHead(doc) + `<h3>${esc(t("sx_entries_h"))}</h3>${list === "non_compliance" ? `<p class="small">${esc(t("swy_nc_intro"))}</p>` : `<p class="small">${esc(t("swy_pi_intro"))}</p>`}${entries(doc, env)}<h3>${esc(t("sx_list_statement_h"))}</h3>` : ""}
      ${controls}${help}<div class="tblwrap" data-sx-tablewrap></div><nav class="sx-pager" data-sx-pager aria-label="${esc(t("sx_pages_label"))}"></nav></section>`;
  const wrap = el.querySelector("[data-sx-tablewrap]"), pager = el.querySelector("[data-sx-pager]"), count = el.querySelector("[data-sx-count]");
  const addr = (extra = {}) => xHref("register", { env, list, q: state.q, only: state.only ? "valid" : "", sort: state.sort, page: state.page || "", ...extra });
  // the statement the address names: its page is shown and the statement opened
  let target = null;
  const sel = () => {
    const q = state.q.trim().toLowerCase();
    let xs = rows.filter((r) => (!state.only || r.validity === "valid") && (!q || [r.sub, r.jti, ...cols.map((c) => String(c[3](r, decoded(r), ix, env)))].join(" ").toLowerCase().includes(q)));
    const sk = state.sort.replace(/^-/, ""), dir = state.sort.startsWith("-") ? -1 : 1;
    const c = cols.find((x) => x[0] === sk);
    if (c) {
      const key = (r) => c[3](r, decoded(r), ix, env);
      xs = xs.slice().sort((a, b) => { const x = key(a), y = key(b); return dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))); });
    }
    return xs;
  };
  const draw = (openJti) => {
    const xs = sel();
    if (openJti) { const at = xs.findIndex((r) => r.jti === openJti); if (at >= 0) state.page = Math.floor(at / PAGE); }
    const pages = Math.max(1, Math.ceil(xs.length / PAGE));
    state.page = Math.min(state.page, pages - 1);
    const shown = xs.slice(state.page * PAGE, state.page * PAGE + PAGE);
    if (count) count.textContent = t("sx_count", { n: num(xs.length), m: num(rows.length) });
    const th = cols.map((c) => {
      const on = state.sort.replace(/^-/, "") === c[0];
      const aria = on ? ` aria-sort="${state.sort.startsWith("-") ? "descending" : "ascending"}"` : "";
      const q = ["status", "time", "validity", "base"].includes(c[0]) ? ` <button class="link qh" data-sx-qh aria-expanded="false" aria-controls="sx-help" aria-label="${esc(t("sx_help_label", { c: t(c[1]) }))}">?</button>` : "";
      return `<th${aria}><button class="link sort" data-sx-sort="${c[0]}">${esc(t(c[1]))}${on ? (state.sort.startsWith("-") ? " ↓" : " ↑") : ""}</button>${q}</th>`;
    }).join("");
    wrap.innerHTML = shown.length ? `<table class="cnt reg sx-table" data-sx-table><thead><tr><th><span class="sr">${esc(t("sx_detail_label"))}</span></th>${th}</tr></thead><tbody>
      ${shown.map((r) => { const d = decoded(r); return `<tr data-sx-row="${r._i}"${r.jti ? ` data-sx-jti="${esc(r.jti)}"` : ""} data-validity-row="${esc(r.validity)}"${list === "identity" && r.validity === "valid" && flagged.has(r.sub) ? " data-swiyu-flagged" : ""}>
        <td><button class="link sx-exp" data-sx-exp="${r._i}" aria-expanded="false" aria-controls="sx-d-${r._i}" aria-label="${esc(t("sx_open_label", { j: r.jti || r._i + 1 }))}">▸</button></td>
        ${cols.map((c) => `<td>${c[2](r, d, ix, env)}</td>`).join("")}</tr>
        <tr class="sx-detail" id="sx-d-${r._i}" hidden><td colspan="${cols.length + 1}"></td></tr>`; }).join("")}</tbody></table>`
      : `<p class="muted" data-sx-empty>${esc(t(rows.length ? "sx_none_match" : "sx_none"))}</p>`;
    pager.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, n) => `<a class="tab${n === state.page ? " on" : ""}" href="${esc(addr({ page: n || "", row: "" }))}"${n === state.page ? ' aria-current="page"' : ""} data-sx-page="${n}">${n * PAGE + 1}–${Math.min(xs.length, n * PAGE + PAGE)}</a>`).join("") : "";
    wire();
  };
  const open = (i, on, push) => {
    const btn = wrap.querySelector(`[data-sx-exp="${i}"]`), box = el.querySelector(`#sx-d-${i}`);
    if (!btn || !box) return null;
    const r = rows[i];
    btn.setAttribute("aria-expanded", String(on));
    btn.textContent = on ? "▾" : "▸";
    box.hidden = !on;
    if (on && !box.firstElementChild.childElementCount) { box.firstElementChild.innerHTML = detail(r, i, list, env, ix, doc.src); wireDetail(box); }
    if (push && r.jti) (on ? pushRoute : replaceRoute)(addr({ row: on ? r.jti : "" }));
    return btn.closest("tr");
  };
  const wireDetail = (box) => {
    const tabs = [...box.querySelectorAll("[role=tab]")];
    const pick = (b) => { tabs.forEach((x) => { const on = x === b; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; x.classList.toggle("on", on); box.querySelector("#" + x.getAttribute("aria-controls")).hidden = !on; }); };
    tabs.forEach((b, n) => {
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        ev.preventDefault();
        const nb = tabs[(n + (ev.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        pick(nb); nb.focus();
      });
    });
    const raw = box.querySelector("[data-sx-raw]");
    raw.addEventListener("click", () => {
      const rb = box.querySelector("[data-sx-rawbox]"), on = raw.getAttribute("aria-expanded") !== "true";
      raw.setAttribute("aria-expanded", String(on)); rb.hidden = !on; raw.textContent = t(on ? "sx_raw_hide" : "sx_raw_show");
    });
  };
  const wire = () => {
    wrap.querySelectorAll("[data-sx-exp]").forEach((b) => b.addEventListener("click", () => open(+b.dataset.sxExp, b.getAttribute("aria-expanded") !== "true", true)));
    wrap.querySelectorAll("[data-sx-sort]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.sxSort;
      state.sort = state.sort === k ? "-" + k : k;
      state.page = 0;
      replaceRoute(addr()); draw();
      const nb = wrap.querySelector(`[data-sx-sort="${k}"]`); if (nb) nb.focus();
    }));
    wrap.querySelectorAll("[data-sx-qh]").forEach((b) => b.addEventListener("click", () => {
      const h = el.querySelector("[data-sx-help]"), on = h.hidden;
      h.hidden = !on;
      wrap.querySelectorAll("[data-sx-qh]").forEach((x) => x.setAttribute("aria-expanded", String(on)));
    }));
  };
  const qIn = el.querySelector("[data-sx-q]");
  if (qIn) qIn.addEventListener("input", () => { state.q = qIn.value; state.page = 0; replaceRoute(addr()); draw(); });
  el.querySelectorAll("[data-sx-only]").forEach((x) => x.addEventListener("change", () => { state.only = x.value === "valid"; state.page = 0; replaceRoute(addr()); draw(); }));
  draw(params.row);
  if (params.row) {
    const r = rows.find((x) => x.jti === params.row);
    if (r) target = open(r._i, true, false);
  }
  // a change of list or environment keeps the list tabs in view (drill-down target)
  return target || (params.list || params.env ? el.querySelector("[data-sx-register]") : null);
}

// -- inspect: one DID across the lists ----------------------------------------------------------
async function renderInspect(el, params, reg) {
  const ix = await data.swiyuDids().catch(() => ({ dids: {} }));
  const did = (params.did || "").trim();
  const all = Object.entries(ix.dids || {});
  let result = "";
  if (did) {
    const x = (ix.dids || {})[did];
    if (x) {
      result = `<div data-sx-found>${x.envs.map((env) => {
        const ls = (x.lists || {})[env] || [];
        return `<div class="swy-did" data-sx-found-env="${esc(env)}"><h3>${esc(t("env_" + env))}: ${esc(((x.name || {})[env]) || t("swy_no_valid_name"))}</h3>
          <p data-sx-found-n><b>${esc(t("sx_found_n", { n: ls.length, m: LISTS.length }))}</b></p>
          <table class="deps"><tbody>${LISTS.map((l) => `<tr${ls.includes(l) ? " data-sx-hit" : ""}><th>${esc(ABBR[l])} <span class="small muted">${esc(t("sx_list_" + l))}</span></th>
            <td>${ls.includes(l) ? `<span class="badge ok">${esc(t("sx_hit"))}</span> <a href="${esc(xHref("register", { env, list: l, q: TRUST_LISTS.includes(l) ? "" : did }))}">${esc(t("sx_hit_open"))} ›</a>` : `<span class="muted">${esc(t("sx_no_hit"))}</span>`}</td></tr>`).join("")}
            <tr><th>${esc(t("sx_col_base"))}</th><td data-sx-found-log>${logShort((x.log || {})[env])}</td></tr></tbody></table></div>`;
      }).join("")}<p><a href="${esc(didHref(did, x.envs[0]))}" data-sx-didpage>${esc(t("sx_did_page"))} ›</a></p></div>`;
    } else {
      const q = did.toLowerCase();
      const hits = all.filter(([d, v]) => d.toLowerCase().includes(q) || Object.values(v.name || {}).some((n) => (n || "").toLowerCase().includes(q))).slice(0, 25);
      result = hits.length ? `<div data-sx-candidates><p>${esc(t("sx_candidates", { n: hits.length }))}</p><ul>${hits.map(([d, v]) => `<li><a href="${esc(xHref("inspect", { did: d }))}">${esc(Object.values(v.name || {}).find(Boolean) || t("swy_no_valid_name"))}</a> <span class="mono small">${esc(d)}</span></li>`).join("")}</ul></div>`
        : `<p data-sx-notfound>${esc(t("sx_notfound", { d: stamp(reg.fetched_at) }))}</p>`;
    }
  }
  el.innerHTML = `${head("inspect", reg, params)}<section data-sx-inspect>
    <form data-sx-inspect-form class="sx-inspect"><label for="sx-did">${esc(t("sx_inspect_label"))}</label>
      <input id="sx-did" class="regq mono" type="search" name="did" value="${esc(did)}" autocomplete="off" spellcheck="false" placeholder="did:webvh:…">
      <button type="submit" class="tab">${esc(t("sx_inspect_go"))}</button></form>
    <p class="muted small">${esc(t("sx_inspect_d", { n: num(all.length) }))}</p>
    <div data-sx-result>${result}</div></section>`;
  el.querySelector("[data-sx-inspect-form]").addEventListener("submit", (ev) => {
    ev.preventDefault();
    location.hash = xHref("inspect", { did: el.querySelector("#sx-did").value.trim() });
  });
  return did ? el.querySelector("[data-sx-result]") : null;
}

// -- history: counts per environment and list over time ----------------------------------------
const DAY = 86400000;
const dayOf = (s) => Date.parse(s + "T00:00:00Z");
const dstr = (ms) => new Date(ms).toISOString().slice(0, 10);
const dshow = (ms) => new Date(ms).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const SERIES = ENVS.flatMap((env) => LISTS.map((l) => `${env}.${l}`));
const PRESETS = { all_production: SERIES.filter((s) => s.startsWith("production.")), all_sandbox: SERIES.filter((s) => s.startsWith("sandbox.")),
  ...Object.fromEntries(LISTS.map((l) => ["all_" + l, ENVS.map((e) => `${e}.${l}`)])) };

export function chart(points, sel, range, scale, end) {
  const W = 760, H = 320, L = 52, R = 16, T = 14, B = 34;
  const first = dayOf(points[0].date);
  const last = Math.max(dayOf(points[points.length - 1].date), end);
  // the time axis ends at the last read whose data are published; it starts at the first point at the earliest
  const x1 = last;
  let x0 = range === "all" ? first : Math.max(first, last - (+range) * DAY);
  if (x1 - x0 < DAY) x0 = x1 - DAY;
  // the value of a series on a day: that of the last point on or before the day (a point states the counts first read on its date)
  const at = (s, ms) => { const [env, l] = s.split("."); let v = null; points.forEach((p) => { if (dayOf(p.date) <= ms) v = ((p.envs || {})[env] || {})[l] ?? null; }); return v; };
  const vals = sel.flatMap((s) => [at(s, x0), ...points.filter((p) => dayOf(p.date) >= x0).map((p) => at(s, dayOf(p.date)))]).filter((v) => v !== null);
  const max = Math.max(1, ...vals);
  const log = scale === "log";
  // linear axis: steps of 1, 2 or 5 times a power of ten, at least four; logarithmic axis: up to the next power of ten
  const mag = 10 ** Math.floor(Math.log10(max / 4 || 1));
  const step = [1, 2, 5, 10].map((f) => f * mag).find((st) => max / st <= 5) || 10 * mag;
  const top = log ? 10 ** Math.ceil(Math.log10(max + 1)) : Math.max(step, Math.ceil(max / step) * step);
  const yv = (v) => (log ? Math.log10(1 + v) / Math.log10(1 + top) : v / top);
  const x = (ms) => L + ((ms - x0) / (x1 - x0)) * (W - L - R);
  const y = (v) => T + (1 - yv(v)) * (H - T - B);
  // y ticks: linear 5 steps; log powers of ten (with 0 at the base line)
  const ticks = log ? [0, ...[1, 10, 100, 1000, 10000, 100000, 1000000].filter((v) => v <= top)]
    : Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const grid = ticks.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`).join("");
  // date labels at both ends and in the middle, each date once
  const seen = new Set();
  const xt = [x0, (x0 + x1) / 2, x1].map((ms, i) => (seen.has(dshow(ms)) || !seen.add(dshow(ms)) ? "" : `<text class="ax" x="${x(ms)}" y="${H - 10}" text-anchor="${["start", "middle", "end"][i]}">${esc(dshow(ms))}</text>`)).join("");
  const lines = sel.map((s) => {
    const [env, l] = s.split(".");
    const pts = [[x0, at(s, x0)], ...points.filter((p) => dayOf(p.date) > x0 && dayOf(p.date) <= x1).map((p) => [dayOf(p.date), at(s, dayOf(p.date))]), [x1, at(s, x1)]].filter(([, v]) => v !== null);
    if (!pts.length) return "";
    // step function: the count holds until the next point
    let d = `M${x(pts[0][0]).toFixed(1)},${y(pts[0][1]).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) d += `H${x(pts[i][0]).toFixed(1)}V${y(pts[i][1]).toFixed(1)}`;
    const marks = points.filter((p) => dayOf(p.date) >= x0 && dayOf(p.date) <= x1).map((p) => { const v = at(s, dayOf(p.date)); return v === null ? "" :
      `<circle class="mk" cx="${x(dayOf(p.date))}" cy="${y(v)}" r="4"><title>${esc(`${t("env_" + env)} · ${ABBR[l]} · ${dshow(dayOf(p.date))}: ${num(v)}`)}</title></circle>`; }).join("");
    return `<g class="sx-s s${SERIES_VAR[l]}${env === "sandbox" ? " sbx" : ""}" data-sx-series="${esc(s)}"><path d="${d}"/>${marks}</g>`;
  }).join("");
  return `<svg class="sx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("sx_chart_label", { a: dshow(x0), b: dshow(x1), s: t("sx_scale_" + scale) }))}" data-sx-chart data-sx-range="${esc(range)}" data-sx-scale="${esc(scale)}">
    ${grid}<line class="axl" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>${xt}${lines}</svg>`;
}

async function renderHistory(el, params, reg) {
  const pts = (reg.history || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  const range = RANGES.includes(params.range) ? params.range : "all";
  const scale = params.scale === "log" ? "log" : "lin";
  const sel = (params.sel ? params.sel.split(",") : PRESETS.all_production).filter((s) => SERIES.includes(s));
  const end = dayOf(reg.checked || (pts.length ? pts[pts.length - 1].date : "1970-01-01"));
  const base = { range, scale, sel: sel.join(",") };
  const link = (p, label, on, attr) => `<a class="tab${on ? " on" : ""}" href="${esc(xHref("history", { ...base, ...p }))}"${on ? ' aria-current="true"' : ""} ${attr}>${esc(label)}</a>`;
  const first = pts.length ? pts[0].date : null;
  const legend = sel.map((s) => { const [env, l] = s.split("."); return `<li><svg class="sx-key" width="28" height="10" aria-hidden="true"><line class="sx-s s${SERIES_VAR[l]}${env === "sandbox" ? " sbx" : ""}" x1="1" x2="27" y1="5" y2="5"/></svg> ${esc(t("env_" + env))} · ${esc(ABBR[l])} <span class="muted small">${esc(t("sx_list_" + l))}</span></li>`; }).join("");
  const table = pts.length ? `<details data-sx-histtable><summary>${esc(t("sx_table"))}</summary><div class="tblwrap"><table class="trendtab"><thead><tr><th>${esc(t("sx_date"))}</th>${SERIES.map((s) => `<th>${esc(t("env_" + s.split(".")[0]))} ${esc(ABBR[s.split(".")[1]])}</th>`).join("")}${ENVS.flatMap((e) => ["participants", "verifiers", "issuers"].map((k) => `<th>${esc(t("env_" + e))} ${esc(t("sx_h_" + k))}</th>`)).join("")}</tr></thead>
    <tbody>${pts.map((p) => `<tr><td>${esc(dshow(dayOf(p.date)))}</td>${SERIES.map((s) => { const [e, l] = s.split("."); const v = ((p.envs || {})[e] || {})[l]; return `<td>${v ?? "–"}</td>`; }).join("")}${ENVS.flatMap((e) => ["participants", "verifiers", "issuers"].map((k) => `<td>${((p.envs || {})[e] || {})[k] ?? "–"}</td>`)).join("")}</tr>`).join("")}</tbody></table></div></details>` : "";
  el.innerHTML = `${head("history", reg, params)}<section data-sx-history>
    <p class="small">${esc(t("sx_hist_d"))}</p>
    ${first ? `<p class="small" data-sx-since>${esc(t("sx_hist_since", { d: dshow(dayOf(first)), n: pts.length, c: dshow(end) }))}</p>` : ""}
    <div class="sx-hctl"><span class="small muted">${esc(t("sx_range"))}</span><nav class="tabs" aria-label="${esc(t("sx_range"))}">${RANGES.map((r) => link({ range: r }, t("sx_range_" + r), r === range, `data-sx-range-tab="${r}"`)).join("")}</nav>
    <span class="small muted">${esc(t("sx_scale"))}</span><nav class="tabs" aria-label="${esc(t("sx_scale"))}">${["lin", "log"].map((s) => link({ scale: s }, t("sx_scale_" + s), s === scale, `data-sx-scale-tab="${s}"`)).join("")}</nav>
    <span class="small muted">${esc(t("sx_presets"))}</span><nav class="tabs" aria-label="${esc(t("sx_presets"))}">${Object.entries(PRESETS).map(([k, v]) => link({ sel: v.join(",") }, k === "all_production" || k === "all_sandbox" ? t("sx_preset_" + k) : t("sx_preset_list", { a: ABBR[k.slice(4)] }), v.join(",") === sel.join(","), `data-sx-preset="${k}"`)).join("")}</nav></div>
    <fieldset class="sx-series"><legend>${esc(t("sx_series"))}</legend>${SERIES.map((s) => `<label class="small"><input type="checkbox" value="${esc(s)}" ${sel.includes(s) ? "checked" : ""} data-sx-series-box> ${esc(t("env_" + s.split(".")[0]))} ${esc(ABBR[s.split(".")[1]])}</label>`).join("")}</fieldset>
    <div data-sx-chartbox>${pts.length && sel.length ? chart(pts, sel, range, scale, end) : `<p class="muted" data-sx-nochart>${esc(t(pts.length ? "sx_no_series" : "sx_no_history"))}</p>`}</div>
    <ul class="sx-legend small" data-sx-legend>${legend}</ul>
    <p class="muted small">${esc(t("sx_hist_note"))}${scale === "log" ? " " + esc(t("sx_log_note")) : ""}</p>${table}</section>`;
  // a series switched on or off: the address of this entry and the view change in place, the focus stays on the box
  el.querySelectorAll("[data-sx-series-box]").forEach((b) => b.addEventListener("change", async () => {
    const s = [...el.querySelectorAll("[data-sx-series-box]:checked")].map((x) => x.value);
    const p = { ...params, sel: s.join(",") || "none" };
    replaceRoute(xHref("history", { range, scale, sel: p.sel }));
    await renderHistory(el, p, reg);
    const nb = el.querySelector(`[data-sx-series-box][value="${b.value}"]`);
    if (nb) nb.focus();
  }));
  return params.range || params.scale || params.sel ? el.querySelector("[data-sx-chartbox]") : null;
}

// -- map: participants at their seat in the UID register --------------------------------------
async function renderMap(el, params, reg, inf, uids) {
  const env = ENVS.includes(params.env) ? params.env : "production";
  const ix = await data.index();
  const imp = ((inf.blocks || {})["trust.swiyu"] || { implementations: [] }).implementations.find((i) => i.environment === env) || { users_list: [] };
  const keys = (imp.users_list || []).filter((u) => u.role !== "hint" && u.role !== "law").map((u) => u.key);
  const m = await usersMap(keys, ix, swiyuExtra(reg, env, keys, ix, uids));
  el.innerHTML = `${head("map", reg, params)}<section data-sx-map data-sx-env-on="${esc(env)}">${envTabs("map", env)}
    <p class="small">${esc(t("sx_map_d"))}</p>${m.html}</section>`;
  m.bind(el);
  return params.env ? el.querySelector("[data-sx-map]") : null;
}

export async function render(el, params, view) {
  const [inf, uids] = await Promise.all([data.infrastructure(), data.uids()]);
  const reg = ((inf.blocks || {})["trust.swiyu"] || {}).register;
  if (!reg || reg.kind !== "swiyu") {
    el.innerHTML = `<section class="lead"><h1>${esc(t("not_found"))}</h1></section>`;
    return null;
  }
  if (view === "inspect") return renderInspect(el, params, reg);
  if (view === "history") return renderHistory(el, params, reg);
  if (view === "map") return renderMap(el, params, reg, inf, uids);
  return renderRegister(el, params, reg, uids);
}

// the Trust Registry in short on the service page: per environment the six lists with their counts,
// each leading to its list, and the other views
export function summary(reg) {
  if (!reg || reg.kind !== "swiyu") return "";
  const envs = Object.keys(reg.envs || {});
  return `<section data-sx-summary><h2>${esc(t("reg_title_swiyu"))}</h2><p>${esc(t("reg_intro_swiyu"))}</p><p class="small">${esc(t("swy_valid_note"))}</p>${fetchedNote(reg.fetched_at, reg.checked)}
    ${envs.map((env) => { const e = reg.envs[env];
      return `<div data-regenv="${esc(env)}"${env === envs[0] ? "" : " hidden"}><div class="tblwrap"><table class="cnt" data-sx-sumtable><thead><tr><th>${esc(t("sx_list_h"))}</th><th>${esc(t("sx_col_validity"))}</th><th></th></tr></thead><tbody>
        ${LISTS.map((l) => { const c = (e.statements || {})[l]; const x = e[l];
          const what = TRUST_LISTS.includes(l) ? (x ? `${vBadge(x.validity)} <span class="small">${esc(t("sx_entries_n", { n: (x.actors || x.types || []).length }))}</span>` : `<span class="muted">${esc(t("swy_list_not_read"))}</span>`)
            : c ? `${esc(t("sx_valid_of", { v: num(c.valid), n: num(c.total) }))}${CLASSES.filter((k) => k !== "valid" && c[k]).map((k) => ` <span class="muted small">· ${c[k]} ${esc(t("swy_v_" + k))}</span>`).join("")}` : "–";
          return `<tr data-sx-sum="${l}"><th><b>${esc(ABBR[l])}</b> ${esc(t("sx_list_" + l))}</th><td>${what}</td><td><a href="${esc(xHref("register", { env, list: l }))}">${esc(t("sx_open_list"))} ›</a></td></tr>`; }).join("")}</tbody></table></div>
        <p>${["inspect", "history", "map"].map((v) => `<a href="${esc(xHref(v, v === "map" ? { env } : {}))}" data-sx-sumlink="${v}">${esc(t("sx_view_" + v))} ›</a>`).join(" · ")}</p></div>`; }).join("")}
    <p class="muted small">${esc(t("reg_fetched", { c: (reg.checked || "").split("-").reverse().map(Number).join(".") }))} · ${esc(t("sources"))}: <a href="${esc(reg.source.url)}" rel="noopener">${esc(reg.source.title)}</a></p></section>`;
}
