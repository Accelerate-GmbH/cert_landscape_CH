// The page of a DID named in the swiyu Trust Registry (#/dienst/swiyu/did/<DID>?env=…):
// every statement of the DID across the statement kinds with its validity at the time of
// fetching, the entries of the trust lists that name it, and the summary of its DID log in the
// swiyu Base Registry (docs/DATA_CONTRACT.md 2.21.0, swiyu_dids.json, swiyu/<id>.json, SV-1 to SV-6).
// Statements that are not valid are shown apart and marked; names only from valid statements.
import * as data from "../data.js";
import { t } from "../text.js";
import { esc, uidRef } from "../ui.js";
import { KINDS, CLASSES, stamp, pick, vBadge, fetchedNote } from "./swiyu.js";
import { xHref } from "./swiyuexp.js";

// content of a statement by kind
function content(r, purposes) {
  if (r.kind === "identity") {
    return r.name ? `${esc(r.name)}${r.state_actor ? ` <span class="muted small">· ${esc(t("reg_swiyu_state"))}</span>` : ""}`
      : `<span class="muted">${esc(t("swy_name_withheld"))}</span>`;
  }
  if (r.kind === "verification") {
    const p = (purposes || {})[r.scope];
    return `${p ? esc(pick(p.name)) + " " : ""}<span class="mono small">${esc(r.scope || "–")}</span>`;
  }
  if (r.kind === "issuance_auth") return `${esc(pick(r.vct_name) || "")} <span class="mono small">${esc(r.vct || "–")}</span>`;
  if (r.kind === "verification_auth") return `<span class="mono small">${esc((r.fields || []).join(", ") || "–")}</span>`;
  return "";
}

const head = () => `<thead><tr>${["swy_col_kind", "swy_col_content", "swy_col_issued", "swy_col_from", "swy_col_until", "swy_col_validity"]
  .map((k) => `<th>${esc(t(k))}</th>`).join("")}</tr></thead>`;
// each statement links to its row in the list of its kind (docs/DATA_CONTRACT.md 2.22.0, ID-24: addressed by jti)
const row = (r, purposes, env) => `<tr data-validity-row="${esc(r.validity)}"><td>${esc(t("swy_kind_" + r.kind))}${r.jti ? `<div class="small"><a href="${esc(xHref("register", { env, list: r.kind, row: r.jti }))}" data-sx-stmt-link>${esc(t("sx_stmt_open"))} ›</a></div>` : ""}</td><td>${content(r, purposes)}</td>
  <td>${esc(stamp(r.issued_at))}</td><td>${esc(stamp(r.valid_from))}</td><td>${esc(stamp(r.expires_at))}</td>
  <td>${vBadge(r.validity)}${r.reason ? `<div class="muted small mono">${esc(r.reason)}</div>` : ""}</td></tr>`;

// statements of one class group: identity and authorisations row by row; verification query
// statements grouped by scope (one verifier can hold more than a thousand), each group unfolding to its rows
function table(rows, purposes, attr, env) {
  if (!rows.length) return "";
  const single = rows.filter((r) => r.kind !== "verification");
  const byScope = new Map();
  rows.filter((r) => r.kind === "verification").forEach((r) => { const k = r.scope || ""; byScope.set(k, [...(byScope.get(k) || []), r]); });
  const groups = [...byScope.entries()].map(([scope, rs], n) => {
    const p = (purposes || {})[scope];
    const first = rs.reduce((a, r) => (!a || (r.issued_at || "") < a ? r.issued_at : a), null);
    const last = rs.reduce((a, r) => ((r.issued_at || "") > (a || "") ? r.issued_at : a), null);
    return `<details data-swiyu-scope="${n}"><summary>${esc(t("swy_kind_verification"))}: ${p ? esc(pick(p.name)) + " " : ""}<span class="mono small">${esc(scope || "–")}</span>
      · ${esc(t("swy_scope_n", { n: rs.length, a: stamp(first), b: stamp(last) }))}</summary>${p && pick(p.description) ? `<p class="small">${esc(pick(p.description))}</p>` : ""}
      <div class="tblwrap" data-rows></div></details>`;
  }).join("");
  return `<div ${attr}>${single.length ? `<div class="tblwrap"><table class="cnt">${head()}<tbody>${single.map((r) => row(r, purposes, env)).join("")}</tbody></table></div>` : ""}${groups}</div>`;
}

// the DID log of the Base Registry (SV-6): read, unknown (never a deactivation), not read
function logView(l) {
  if (!l) return `<p class="muted">${esc(t("swy_log_none"))}</p>`;
  if (l.status === "not_read") return `<p data-swiyu-log-status="not_read">${esc(t("swy_log_not_read"))}</p>`;
  if (l.status === "unknown") {
    return `<p data-swiyu-log-status="unknown"><span class="badge wait">${esc(t("swy_log_unknown_badge"))}</span>
      ${esc(t("swy_log_unknown", { h: l.http || "–" }))}</p>${l.url ? `<p class="small"><a href="${esc(l.url)}" rel="noopener">${esc(t("swy_log_src"))}</a></p>` : ""}`;
  }
  const deact = l.deactivated === true ? `<span class="badge warn">${esc(t("swy_log_deact"))}</span>`
    : l.deactivated === false ? `<span class="badge ok">${esc(t("swy_log_active"))}</span>` : `<span class="badge wait">${esc(t("swy_log_deact_unknown"))}</span>`;
  const how = l.structure === "spec"
    ? `<a href="${esc(l.spec)}" rel="noopener">${esc(t("swy_log_spec", { m: l.method }))}</a>`
    : esc(t("swy_log_unverified", { r: l.reason || "–" }));
  return `<p data-swiyu-log-status="read">${deact} ${esc(t(l.structure === "spec" ? "swy_log_read" : "swy_log_read_raw",
      { n: l.versions, u: stamp(l.updated), c: stamp(l.created) }))}</p>
    <p class="muted small">${how}${l.scid_match === false ? " · " + esc(t("swy_log_scid")) : ""} · <a href="${esc(l.url)}" rel="noopener">${esc(t("swy_log_src"))}</a></p>
    <p class="muted small">${esc(t("swy_log_limits"))}</p>`;
}

function envView(e, env) {
  const rows = e.statements || [];
  const valid = rows.filter((r) => r.validity === "valid"), other = rows.filter((r) => r.validity !== "valid");
  const counts = CLASSES.filter((c) => e.counts && e.counts[c]).map((c) => `${e.counts[c]} ${esc(t("swy_v_" + c))}`).join(", ");
  const flags = (e.flags || []).map((f) => `<li data-swiyu-flag><span class="badge warn">${esc(t("swy_flag"))}</span> ${esc(t("swy_flag_d", { d: stamp(f.flagged_at), r: pick(f.reason) || "–" }))}
    ${f.list_validity !== "valid" ? `<span class="muted small">(${esc(t("swy_list_was", { v: t("swy_v_" + f.list_validity) }))})</span>` : ""} · <a href="${esc(f.src)}" rel="noopener">${esc(t("swy_list_src"))}</a></li>`).join("");
  const pis = (e.protected_issuance || []).map((x) => `<li>${esc(pick(x.name) || "")} <span class="mono small">${esc(x.vct)}</span>
    ${x.list_validity !== "valid" ? `<span class="muted small">(${esc(t("swy_list_was", { v: t("swy_v_" + x.list_validity) }))})</span>` : ""} · <a href="${esc(x.src)}" rel="noopener">${esc(t("swy_list_src"))}</a></li>`).join("");
  return `<div class="swy-did" data-regenv="${esc(env)}">
    <p>${e.name ? `<b>${esc(e.name)}</b>` : `<span class="muted">${esc(t("swy_no_valid_name"))}</span>`}${e.uid ? ` · ${esc(t("reg_uid"))} ${uidRef(e.uid, null)}` : ""}${e.state_actor ? ` · ${esc(t("reg_swiyu_state"))}` : ""}</p>
    ${flags ? `<h3>${esc(t("swy_flags_h"))}</h3><ul data-swiyu-flags>${flags}</ul>` : ""}
    ${pis ? `<h3>${esc(t("swy_pi_h"))}</h3><ul data-swiyu-did-pi>${pis}</ul>` : ""}
    <h3>${esc(t("swy_did_statements"))}</h3><p class="small">${esc(t("swy_did_counts", { n: rows.length }))}${counts ? ": " + counts : ""}</p>
    ${valid.length ? `<h3>${esc(t("swy_did_valid_h", { n: valid.length }))}</h3>${table(valid, e.purposes, "data-swiyu-valid", env)}` : `<p class="muted">${esc(t("swy_did_no_valid"))}</p>`}
    ${other.length ? `<details data-swiyu-invalid${valid.length ? "" : " open"}><summary>${esc(t("swy_did_other_h", { n: other.length }))}</summary>
      <p class="muted small">${esc(t("swy_did_other_d"))}</p>${table(other, e.purposes, "", env)}</details>` : ""}
    <p class="small">${esc(t("swy_did_src"))}: ${KINDS.filter((k) => (e.src || {})[k]).map((k) => `<a href="${esc(e.src[k])}" rel="noopener">${esc(t("swy_kind_" + k))}</a>`).join(" · ")}</p>
    <h3>${esc(t("swy_log_title"))}</h3><p class="small">${esc(t("swy_log_intro"))}</p><div data-swiyu-log>${logView(e.log)}</div></div>`;
}

export async function render(el, params) {
  const did = params.did || "";
  const idx = await data.swiyuDids().catch(() => ({ dids: {} }));
  const ent = (idx.dids || {})[did];
  const back = `<a href="#/dienst/swiyu${params.env ? "?env=" + encodeURIComponent(params.env) : ""}">← swiyu</a>`;
  if (!ent) {
    el.innerHTML = `<section class="lead"><p>${back}</p><h1>${esc(t("swy_did_unknown"))}</h1><p class="mono small">${esc(did)}</p></section>`;
    return null;
  }
  const doc = await data.swiyuDid(ent.path);
  const envs = Object.keys(doc.envs || {});
  const first = envs.includes(params.env) ? params.env : envs[0];
  const named = envs.map((x) => doc.envs[x].name).find(Boolean);
  const tabs = envs.length > 1 ? `<div class="tabs">${envs.map((x) => `<a class="tab${x === first ? " on" : ""}" href="#" data-regtab="${esc(x)}">${esc(t("env_" + x))}</a>`).join("")}</div>` : "";
  el.innerHTML = `<section class="lead org" data-swiyu-did-view><nav class="crumbs" aria-label="${esc(t("crumbs_label"))}">${back} › <span aria-current="page">DID</span></nav>
      <div class="kind">${esc(t("swy_did_kind"))}</div><h1>${esc(named || t("swy_did_title_none"))}</h1>
      <p class="mono small" data-swiyu-did-value>${esc(doc.did)}</p>${envs.length === 1 ? `<p><span class="badge${first === "production" ? " ok" : " wait"}">${esc(t("env_" + first))}</span></p>` : ""}
      ${fetchedNote(doc.fetched_at, doc.checked)}<p class="small"><a href="${esc(xHref("inspect", { did: doc.did }))}" data-sx-inspect-link>${esc(t("sx_inspect_this"))} ›</a></p>${tabs}</section>
    <section>${envs.map((x) => envView(doc.envs[x], x).replace('class="swy-did"', `class="swy-did"${x === first ? "" : " hidden"}`)).join("")}</section>`;
  // the tabs switch the environment
  el.querySelectorAll("[data-regtab]").forEach((a) => a.addEventListener("click", (ev) => {
    ev.preventDefault();
    el.querySelectorAll("[data-regtab]").forEach((b) => b.classList.toggle("on", b === a));
    el.querySelectorAll(".swy-did[data-regenv]").forEach((d) => { d.hidden = d.dataset.regenv !== a.dataset.regtab; });
  }));
  // the rows of a scope group are built when it is opened (a verifier can hold more than a thousand)
  envs.forEach((x) => {
    const box = el.querySelector(`.swy-did[data-regenv="${x}"]`);
    const e = doc.envs[x];
    box.querySelectorAll("details[data-swiyu-scope]").forEach((d) => d.addEventListener("toggle", () => {
      const holder = d.querySelector("[data-rows]");
      if (!d.open || holder.childElementCount) return;
      const inValid = !!d.closest("[data-swiyu-valid]");
      const scopes = [...new Set((e.statements || []).filter((r) => r.kind === "verification" && (r.validity === "valid") === inValid).map((r) => r.scope || ""))];
      const scope = scopes[+d.dataset.swiyuScope];
      const rs = (e.statements || []).filter((r) => r.kind === "verification" && (r.scope || "") === scope && (r.validity === "valid") === inValid);
      holder.innerHTML = `<table class="cnt">${head()}<tbody>${rs.map((r) => row(r, e.purposes, x)).join("")}</tbody></table>`;
    }));
  });
  return null;
}
