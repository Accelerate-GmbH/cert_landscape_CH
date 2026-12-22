// Award notices of simap.ch (docs/DATA_CONTRACT.md 2.27.0, «Award notices of simap.ch», AW-1 to AW-7):
// on the page of an organisation the notices it awarded, on the page of a provider the notices that name it.
// The values are shown as published by simap.ch, set apart from the radar's texts, with the notice of the
// API terms (AW-2), the source and the coverage limitation (AW-3).
import * as data from "../data.js";
import { esc, uidName } from "../ui.js";
import { LANG, t } from "../text.js";

const day = (s) => (s ? s.split("-").reverse().map(Number).join(".") : "–");
const label = (o) => (o ? o[LANG] || o.de || o.fr || o.it || o.en || "" : "");
const simapUrl = (u) => (u ? u.replace("https://www.simap.ch/de/", `https://www.simap.ch/${LANG}/`) : "");

// the frame every display of simap.ch data carries: notice in the page language, source, coverage, date of the read
function frame(doc, state) {
  const n = (doc && doc.notice) || {};
  const notice = n[LANG] || n.de || "";
  const law = doc && doc.coverage ? doc.coverage.law : { title: "BöB (SR 172.056.1) Art. 48 Abs. 1", url: "https://www.fedlex.admin.ch/eli/cc/2020/126/de#art_48" };
  const st = doc || state || {};
  const cpv = (doc && doc.coverage && doc.coverage.cpv) || [];
  return `${notice ? `<p class="aw-notice" data-aw-notice lang="${esc(n[LANG] ? LANG : "de")}">${esc(notice)}</p>` : ""}
    <p class="muted small" data-aw-coverage>${esc(t("aw_coverage"))} <a href="${esc(law.url)}" rel="noopener">${esc(law.title)}</a>.
      ${cpv.length ? `${esc(t("aw_cpv"))} ${cpv.map((c) => `<span title="${esc(c.label)}">${esc(c.code)}</span>`).join(", ")}.` : ""}</p>
    <p class="muted small" data-aw-source>${esc(t("aw_source"))}: <a href="https://www.simap.ch" rel="noopener">simap.ch</a>
      · ${esc(t("aw_fetched", { d: day(st.fetched) }))}${st.stale ? ` · <span data-aw-stale>${esc(t("aw_stale", { d: day(st.fetched) }))}</span>` : ""}</p>`;
}

function vendorCell(v, uids, org) {
  if (v.withheld) return `<span class="muted" data-aw-withheld>${esc(t("aw_withheld"))}</span>`;
  const name = v.provider
    ? `<a href="#/anbieter/${encodeURIComponent(v.provider)}${org ? `?org=${encodeURIComponent(org)}` : ""}" data-aw-provider>${esc(v.name)}</a>`
    : uidName(v.uid, v.name, uids);
  return `${name}${v.uid ? ` <span class="muted small">${esc(v.uid)}</span>` : ""}`;
}

function authorityCell(a) {
  const ents = a.entities || [];
  return `<span class="aw-val">${esc(a.name)}</span>${ents.length ? `<div class="small">${ents.map((e) => `<a href="#/org/${encodeURIComponent(e.key)}">${esc(e.name)}</a>`).join(" · ")}</div>` : ""}`;
}

// table of the notices; who: "vendors" (page of an organisation) or "authority" (page of a provider)
const FIRST = 20;
function table(doc, uids, who, org) {
  const row = (a) => `<tr data-aw-row>
      <td>${esc(day(a.date))}</td>
      <td>${a.url ? `<a href="${esc(simapUrl(a.url))}" rel="noopener">${esc(a.ref)}</a>` : esc(a.ref)}${a.lot ? ` <span class="muted small">${esc(t("aw_lot", { n: a.lot }))}</span>` : ""}
        <div class="muted small">${esc(t("aw_type_" + a.type))}${a.process ? " · " + esc(t("aw_proc_" + a.process)) : ""}${a.corrected ? " · " + esc(t("aw_corrected")) : ""}</div></td>
      <td><span class="aw-val">${esc(a.cpv.code)}</span><div class="small">${esc(label(a.cpv.label))}</div></td>
      <td>${who === "authority" ? authorityCell(a.authority) : (a.vendors.length ? a.vendors.map((v) => vendorCell(v, uids, org)).join("<br>") : "–")}</td></tr>`;
  const head = `<thead><tr><th>${esc(t("aw_date"))}</th><th>${esc(t("aw_ref"))}</th>
      <th>${esc(t("aw_cpv_col"))}</th><th>${esc(who === "authority" ? t("aw_authority") : t("aw_vendor"))}</th></tr></thead>`;
  // the newest notices first; the others behind a disclosure element (no script needed)
  const rest = doc.awards.slice(FIRST);
  return `<div class="scroll"><table class="evt aw" data-aw-table>${head}<tbody>${doc.awards.slice(0, FIRST).map(row).join("")}</tbody></table></div>
    ${rest.length ? `<details data-aw-more><summary>${esc(t("aw_more", { n: rest.length }))}</summary>
      <div class="scroll"><table class="evt aw">${head}<tbody>${rest.map(row).join("")}</tbody></table></div></details>` : ""}`;
}

// section of the page of an organisation: path = entity member `awards` (null without notices)
export async function entitySection(path, meta, uids, key) {
  const state = (meta && meta.awards) || null;
  let doc = null;
  if (path) { try { doc = await data.awards(path); } catch { doc = null; } }
  let body;
  if (doc && doc.awards.length) {
    body = `<p class="sub">${esc(t("aw_sub_org", { n: doc.awards.length }))}</p>${frame(doc)}${table(doc, uids, "vendors", key)}`;
  } else if (state && state.status === "not_assessed") {
    body = `<p data-aw-none>${esc(t("aw_not_assessed"))}</p>`;
  } else if (path) {
    body = `<p data-aw-none>${esc(t("load_error", { e: path }))}</p>`;
  } else {
    body = `<p data-aw-none>${esc(t("aw_none_org"))}</p>${frame(null, state)}`;
  }
  return `<section id="awardsec" data-awards><h2>${esc(t("aw_title_org"))}</h2>${body}</section>`;
}

// section of the page of a provider: path = provider member `awards`
export async function providerSection(path, uids) {
  if (!path) return "";
  let doc = null;
  try { doc = await data.awards(path); } catch { return ""; }
  if (!doc || !doc.awards.length) return "";
  return `<section id="awardsec" data-awards><h2>${esc(t("aw_title_prov"))}</h2>
    <p class="sub">${esc(t("aw_sub_prov", { n: doc.awards.length }))}</p>${frame(doc)}${table(doc, uids, "authority")}</section>`;
}
