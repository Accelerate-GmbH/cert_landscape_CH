// swiyu Trust Registry: validity of statements, trust lists and links to the page of a DID
// (docs/DATA_CONTRACT.md 2.21.0, «swiyu statement validity» SV-1 to SV-6). Shared by the
// register tables of the service page (infra.js) and the page of a DID (swiyudid.js).
import { LANG, t } from "../text.js";
import { esc } from "../ui.js";

export const KINDS = ["identity", "verification", "issuance_auth", "verification_auth"];
export const CLASSES = ["valid", "not_yet_valid", "expired", "malformed", "revoked", "suspended", "status_unknown"];
const date = (d) => (d || "").slice(0, 10).split("-").reverse().map(Number).join(".");
// an instant YYYY-MM-DDTHH:MM:SSZ as «d.m.yyyy hh:mm UTC»
export const stamp = (s) => (s ? `${date(s)} ${s.slice(11, 16)} UTC` : "–");

// a text per language in the page language, else German, French, Italian, English, Romansh, else the first
export function pick(o) {
  if (!o || typeof o !== "object") return "";
  return o[LANG] || o.de || o.fr || o.it || o.en || o.rm || Object.values(o)[0] || "";
}

// the page of a DID under the service page
export const didHref = (did, env) => `#/dienst/swiyu/did/${encodeURIComponent(did)}${env ? "?env=" + encodeURIComponent(env) : ""}`;
export const didShort = (d) => "…" + (d || "").split(":").pop().slice(0, 8);

// a validity class as a badge: «valid» plain, every other class marked
export const vBadge = (v) => `<span class="badge${v === "valid" ? " ok" : " warn"}" data-validity="${esc(v)}">${esc(t("swy_v_" + v))}</span>`;

// the time of fetching and the note that signatures are not verified (SV-2, SV-4)
export function fetchedNote(fetchedAt, checked) {
  return `<p class="muted small" data-swiyu-unverified>${esc(t("swy_fetched", { d: fetchedAt ? stamp(fetchedAt) : date(checked) }))}
    · <span class="badge warn">${esc(t("swy_unverified_badge"))}</span> ${esc(t("swy_unverified"))}</p>`;
}

// the counts per statement kind: valid of total, the other classes named
export function countsLine(st) {
  if (!st) return "";
  return `<ul class="small" data-swiyu-counts>${KINDS.filter((k) => st[k] && st[k].total).map((k) => {
    const c = st[k];
    const rest = CLASSES.filter((x) => x !== "valid" && c[x]).map((x) => `${c[x]} ${esc(t("swy_v_" + x))}`);
    return `<li>${esc(t("swy_count", { v: c.valid, n: c.total, k: t("swy_kind_" + k) }))}${rest.length ? ` <span class="muted">(${rest.join(", ")})</span>` : ""}</li>`;
  }).join("")}</ul>`;
}

// the flags of the non-compliance trust list next to a participant
export const flagBadge = (flags) => (flags || []).map((f) => `<div class="small" data-swiyu-flag><span class="badge warn">${esc(t("swy_flag"))}</span>
  ${esc(t("swy_flag_d", { d: stamp(f.flagged_at), r: pick(f.reason) || "–" }))}</div>`).join("");

// head line of a trust list statement: issue time, validity window, its own validity
function listMeta(l) {
  return `<p class="muted small">${esc(t("swy_list_meta", { i: stamp(l.issued_at), f: stamp(l.valid_from), e: stamp(l.expires_at) }))} ${vBadge(l.validity)}
    · <a href="${esc(l.src)}" rel="noopener">${esc(t("swy_list_src"))}</a></p>
    ${l.validity !== "valid" ? `<p class="small" data-swiyu-list-invalid>${esc(t("swy_list_invalid"))}</p>` : ""}`;
}

// the non-compliance trust list and the protected issuance trust list of one environment (SV-5)
export function trustLists(e, env) {
  const nc = e.non_compliance, pi = e.protected_issuance;
  const name = (x) => x.name ? esc(x.name) : `<span class="muted">${esc(t("swy_no_valid_name"))}</span>`;
  const ncHtml = `<div class="swy-list" data-swiyu-nc><h3>${esc(t("swy_nc_title"))}</h3><p class="small">${esc(t("swy_nc_intro"))}</p>
    ${nc ? listMeta(nc) + (nc.actors.length ? `<div class="tblwrap"><table class="cnt"><thead><tr><th>${esc(t("col_name"))}</th><th>DID</th><th>${esc(t("swy_col_flagged"))}</th><th>${esc(t("swy_col_reason"))}</th></tr></thead><tbody>
      ${nc.actors.map((a) => `<tr data-swiyu-nc-actor><td>${name(a)}</td><td class="mono small"><a href="${esc(didHref(a.did, env))}" title="${esc(a.did)}">${esc(didShort(a.did))}</a></td>
        <td>${esc(stamp(a.flagged_at))}</td><td>${esc(pick(a.reason) || "–")}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="muted">${esc(t("swy_nc_none"))}</p>`) : `<p class="muted">${esc(t("swy_list_not_read"))}</p>`}</div>`;
  const piHtml = `<div class="swy-list" data-swiyu-pi><h3>${esc(t("swy_pi_title"))}</h3><p class="small">${esc(t("swy_pi_intro"))}</p>
    ${pi ? listMeta(pi) + `<div class="tblwrap"><table class="cnt"><thead><tr><th>${esc(t("swy_col_type"))}</th><th>${esc(t("swy_col_issuers"))}</th></tr></thead><tbody>
      ${pi.types.map((ty) => `<tr data-swiyu-pi-type><td>${ty.name ? `<b>${esc(pick(ty.name))}</b><div class="mono small">${esc(ty.vct)}</div>` : `<span class="mono small">${esc(ty.vct)}</span>`}</td>
        <td>${ty.issuers.length ? ty.issuers.map((i) => `<div><a href="${esc(didHref(i.did, env))}" title="${esc(i.did)}">${i.name ? esc(i.name) : esc(didShort(i.did))}</a></div>`).join("")
          : `<span class="muted">${esc(t("swy_pi_none"))}</span>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">${esc(t("swy_list_not_read"))}</p>`}</div>`;
  return ncHtml + piHtml;
}

// DIDs whose identity trust statements are all not valid: folded, marked, without a name (R-OOR-3)
export function otherList(e, env) {
  const o = e.other || [];
  if (!o.length) return "";
  return `<details data-swiyu-other><summary>${esc(t("swy_other_title", { n: o.length }))}</summary><p class="muted small">${esc(t("swy_other_d"))}</p>
    <ul class="small">${o.map((x) => `<li>${vBadge(x.validity)} <a class="mono" href="${esc(didHref(x.did, env))}" title="${esc(x.did)}">${esc(didShort(x.did))}</a>
      <span class="muted">· ${esc(t("swy_other_dates", { i: date(x.issued), e: date(x.expires), n: x.statements }))}</span> · <a href="${esc(x.src)}" rel="noopener">${esc(t("reg_swiyu_statement"))}</a></li>`).join("")}</ul></details>`;
}
