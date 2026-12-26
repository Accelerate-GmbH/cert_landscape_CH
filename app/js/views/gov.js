// Governance (#/governance, #/governance/<law>, #/governance?blk=<layer.block>):
// the legal bases from governance.json, per law who it applies to, its status
// and per provision the article (link to Fedlex), a summary and the building
// blocks it concerns. Filtered by a block, it shows what applies to that block.
import * as data from "../data.js";
import { BLOCKS, LANG, t, tEnum } from "../text.js";
import { esc } from "../ui.js";

const date = (d) => (d || "").split("-").reverse().map(Number).join(".");
const link = (s) => `<a href="${esc(fedlex(s.url))}" rel="noopener">${esc(s.title)}</a>`;

// texts in the chosen language (governance.json "i18n"), else German
// an act not published in the chosen language is shown in its own language (German
// if published in German, else its first language); acts are not translated
const own = (law) => { const ls = law.languages || ["de"];
  // the chosen language only where the act is published in it and its texts are recorded (GR: de only)
  const has = (l) => l === "de" ? !!law.name : !!((law.i18n || {})[l] || {}).name;
  if (law.level !== "canton" || (ls.includes(LANG) && has(LANG))) return LANG;
  return ls.includes("de") ? "de" : ls.find(has) || ls[0]; };
export const lawText = (law, k) => ((law.i18n || {})[own(law)] || {})[k] || (k === "status_sources" ? null : law[k]);
const provText = (p, law) => (p.i18n || {})[law ? own(law) : LANG] || p.text;
// "only in German" when the act is not published in the chosen language
const langNames = (codes) => { let dn = null; try { dn = new Intl.DisplayNames([LANG], { type: "language" }); } catch { /* old browser */ }
  return codes.map((c) => (dn ? dn.of(c) : c)).join(", "); };
const actLang = (law) => (law.level === "canton" && law.languages && own(law) !== LANG
  ? `<p class="muted small">${esc(t("gov_act_lang", { l: langNames(law.languages), s: langNames([own(law)]) }))}</p>` : "");
// Fedlex has every act in German, French and Italian: same link, other language
// the collections of Bern (BELEX), Fribourg (BDLF) and Valais (Lex VS) are German and
// French: French readers get the French version (article routes tested 23.11.2026)
export const fedlex = (u) => (LANG === "fr" || LANG === "it") && /fedlex\.admin\.ch\/eli\//.test(u || "")
  ? u.replace(/\/de(?=#|$)/, "/" + LANG)
  : LANG === "fr" && /(belex\.sites\.be\.ch|bdlf\.fr\.ch|lex\.vs\.ch)\/app\/de\//.test(u || "") ? u.replace("/app/de/", "/app/fr/") : u;
// article labels in the notation of the language (Art. 2 Abs. 1 Bst. b)
const ART = {
  fr: [[/^Art\./, "art."], [/ Abs\. /g, ", al. "], [/ Bst\. /g, ", let. "], [/ und /g, " et "]],
  it: [[/^Art\./, "art."], [/ Abs\. /g, " cpv. "], [/ Bst\. /g, " lett. "], [/ und /g, " e "]],
  en: [[/ Abs\. /g, " para. "], [/ Bst\. /g, " let. "], [/ und /g, " and "]],
};
export const artLabel = (a) => (ART[LANG] || []).reduce((s, [re, r]) => s.replace(re, r), a || "");
const REF = { fr: [[/^SR /, "RS "], [/^BBl /, "FF "]], it: [[/^SR /, "RS "], [/^BBl /, "FF "]] };
const refLabel = (r) => (REF[LANG] || []).reduce((s, [re, x]) => s.replace(re, x), r || "");

// cantonal abbreviations that already start with the canton (TG DSG) lose it next to the canton badge
const ktAbbr = (l) => { const a = lawText(l, "abbr") || ""; return l.canton && a.startsWith(l.canton + " ") ? a.slice(l.canton.length + 1) : a; };

export const statusWord = (law) => t(law.status === "in_force" ? "gov_in_force" : law.status === "issued" ? "gov_issued" : "gov_adopted");

// binding type (docs/DATA_CONTRACT.md 2.29.0; private issue #412, decision 7, option A): the kind of the item
// and for whom it is binding or a recommendation, each rule with its source; nothing where not recorded
const INSTRUMENT = ["agreement", "standard", "recommendation"];
export const isInstrument = (law) => INSTRUMENT.includes(law.kind);
const kindBadge = (law) => (law.kind ? ` <span class="badge kind" data-gov-kind-of="${esc(law.kind)}">${esc(tEnum("gov_kind_", law.kind))}</span>` : "");
export function bindingRows(law) {
  const rules = law.binding || [];
  if (!rules.length) return "";
  const forText = (r) => (r.for === null ? t("gov_for_scope") : ((r.i18n || {})[LANG] || {}).for || r.for);
  return `<div class="binding" data-gov-binding><b>${esc(t("gov_binding"))}</b><ul>${rules.map((r) =>
    `<li data-effect="${esc(r.effect)}"><span class="badge eff-${esc(r.effect)}">${esc(tEnum("gov_eff_", r.effect))}</span> ${esc(t("gov_for"))} ${esc(forText(r))}
      <span class="muted small">· ${esc(t("sources"))}: ${r.basis.map((b) => link(b)).join(" · ")}</span></li>`).join("")}</ul></div>`;
}

// a block name that leads to the laws concerning it
export const blockChip = (key, on) =>
  `<a class="chip${on ? " on" : ""}" href="#/governance?blk=${encodeURIComponent(key)}">${esc(BLOCKS[key] || key)}</a>`;

export function provisionRows(law, only) {
  return law.provisions.filter((p) => !only || p.blocks.includes(only)).map((p) =>
    `<tr><th><a href="${esc(fedlex(p.url))}" rel="noopener">${esc(isInstrument(law) ? p.art : artLabel(p.art))}</a></th><td>${esc(provText(p, law))}
      <div class="chips">${p.blocks.map((b) => blockChip(b, b === only)).join("")}</div></td></tr>`).join("");
}

export async function render(el, params) {
  const g = await data.governance();
  const only = params.blk && BLOCKS[params.blk] ? params.blk : "";
  const cantons = [...new Set(g.laws.filter((l) => l.level === "canton").map((l) => l.canton))].sort();
  const kt = cantons.includes(params.canton) ? params.canton : "";
  // jurisdiction (private #368): all, the Confederation only, or one canton together with federal law
  const fedOnly = !kt && params.jur === "federal";
  const laws = g.laws.filter((l) => (!only || l.blocks.includes(only)) && (l.level !== "canton" ? true : !fedOnly && (!kt || l.canton === kt)));
  // tasks: the building blocks named by at least one provision, in the order of the text file
  const named = new Set(g.laws.flatMap((l) => l.provisions.flatMap((p) => p.blocks)));
  const tasks = Object.keys(BLOCKS).filter((b) => named.has(b));
  // federal acts; agreements, standards and recommendations apart, so that none reads as law
  const fed = laws.filter((l) => l.level !== "canton" && !isInstrument(l)), can = laws.filter((l) => l.level === "canton");
  const inst = laws.filter((l) => l.level !== "canton" && isInstrument(l));
  const qs = (o) => "#/governance?" + new URLSearchParams(Object.entries(o).filter(([, v]) => v)).toString();
  const one = (l) => `<section class="law" id="law-${esc(l.id)}">
      <h2>${l.canton ? `<span class="kt">${esc(l.canton)}</span> ` : ""}${esc(ktAbbr(l))} <span class="badge ${l.status === "in_force" ? "ok" : "wait"}">${esc(statusWord(l))}</span>${kindBadge(l)}</h2>
      <p class="sub"><a href="${esc(fedlex(l.url))}" rel="noopener">${esc(lawText(l, "name"))}</a> · ${esc(refLabel(l.ref))}</p>${actLang(l)}
      <p class="small">${esc(lawText(l, "status_text"))} <span class="muted">${esc(t("sources"))}: ${(l.status_sources || []).map((s, i) => link({ ...s, title: (lawText(l, "status_sources") || [])[i] || s.title })).join(" · ")}</span></p>
      <p><b>${esc(t("gov_scope"))}:</b> ${esc(lawText(l, "scope"))}</p>${bindingRows(l)}
      <table class="deps gov"><thead><tr><th>${esc(t("gov_art"))}</th><td>${esc(t("gov_provision"))}</td></tr></thead>
        <tbody>${provisionRows(l, only)}</tbody></table></section>`;
  // the three levels of the Swiss state and the law recorded for each (own graphic, no third-party image)
  const ALL = ["ZH", "BE", "LU", "UR", "SZ", "OW", "NW", "GL", "ZG", "FR", "SO", "BS", "BL", "SH", "AR", "AI", "SG", "GR", "AG", "TG", "TI", "VD", "VS", "NE", "GE", "JU"];
  const fedAll = g.laws.filter((l) => l.level !== "canton" && !isInstrument(l));
  const missing = ALL.filter((c) => !cantons.includes(c));
  const levels = only || kt || fedOnly ? "" : `<figure class="levels" aria-label="${esc(t("lvl_title"))}">
    <div class="lv"><div class="lvh">${esc(t("lvl_bund"))}</div>
      <div class="chips">${fedAll.map((l) => `<a class="chip" href="#/governance/${encodeURIComponent(l.id)}">${esc(lawText(l, "abbr"))}</a>`).join("")}</div></div>
    <div class="lvarrow" aria-hidden="true">↓</div>
    <div class="lv"><div class="lvh">${esc(t("lvl_kt"))} <span class="muted small">${esc(t("lvl_kt_n", { n: cantons.length }))}</span></div>
      <div class="chips">${ALL.map((c) => cantons.includes(c)
        ? `<a class="chip" href="#/governance?canton=${c}">${c}</a>` : `<span class="chip off" title="${esc(t("lvl_missing"))}">${c}</span>`).join("")}</div>
      ${missing.length ? `<p class="muted small">${esc(t("lvl_missing_list", { c: missing.join(", ") }))}</p>` : ""}</div>
    <div class="lvarrow" aria-hidden="true">↓</div>
    <div class="lv"><div class="lvh">${esc(t("lvl_gem"))}</div><p class="small">${esc(t("lvl_gem_t"))}</p></div>
    <figcaption class="muted small">${esc(t("lvl_caption"))}</figcaption></figure>`;
  el.innerHTML = `<section class="lead"><h1>${esc(t("gov_h1"))}</h1>
      <p>${esc(t("gov_intro"))}</p>
      ${only ? `<p>${esc(t("gov_filtered", { b: BLOCKS[only] }))} · <a href="${qs({ canton: kt, jur: fedOnly ? "federal" : "" })}">${esc(t("gov_show_all"))}</a></p>` : ""}
      <div class="filters" data-gov-filters><label>${esc(t("gov_task"))} <select id="govblk"><option value="">${esc(t("gov_task_all"))}</option>
        ${tasks.map((b) => `<option value="${esc(b)}"${b === only ? " selected" : ""}>${esc(BLOCKS[b] || b)}</option>`).join("")}</select></label>
      <label>${esc(t("gov_jur"))} <select id="govjur"><option value="">${esc(t("gov_jur_all"))}</option><option value="federal"${fedOnly ? " selected" : ""}>${esc(t("gov_jur_fed"))}</option>
        ${cantons.map((c) => `<option value="${esc(c)}"${c === kt ? " selected" : ""}>${esc(t("gov_jur_kt", { c }))}</option>`).join("")}</select></label></div>
      <p class="muted small" data-gov-kind>${esc(t("gov_kind_note"))}</p>
      <p class="small"><a href="#/beschaffung" data-pr-link>${esc(t("pr_title"))} ›</a> <span class="muted">${esc(t("pr_link_note"))}</span></p>
      <p class="muted small">${esc(t("checked_on", { d: date(g.checked) }))} · ${esc(t("gov_de_only"))}</p></section>
    ${levels}
    ${fed.length ? `<h2 class="lvl">${esc(t("gov_federal"))}</h2>${fed.map(one).join("")}` : ""}
    ${inst.length ? `<h2 class="lvl" data-gov-instruments>${esc(t("gov_instruments"))}</h2><p class="sub">${esc(t("gov_instruments_note"))}</p>${inst.map(one).join("")}` : ""}
    ${can.length ? `<h2 class="lvl">${esc(t("gov_cantonal"))}</h2><p class="sub">${esc(t("gov_cantonal_note"))}</p>${kt || only
      ? can.map(one).join("")
      // without a chosen canton: one collapsed section per canton
      : [...new Set(can.map((l) => l.canton))].map((c) => { const ls = can.filter((l) => l.canton === c);
          return `<details class="kt-group"><summary><span class="kt">${esc(c)}</span> ${ls.map((l) => esc(ktAbbr(l))).join(", ")}
            <span class="muted small">· ${esc(t("gov_acts", { n: ls.length }))}</span></summary>${ls.map(one).join("")}</details>`; }).join("")}` : ""}
    ${laws.length ? "" : `<p class="muted">${esc(t("gov_none"))}</p>`}`;
  el.querySelector("#govjur")?.addEventListener("change", (ev) => { const v = ev.target.value;
    location.hash = qs({ blk: only, canton: v === "federal" ? "" : v, jur: v === "federal" ? "federal" : "" }); });
  el.querySelector("#govblk")?.addEventListener("change", (ev) => { location.hash = qs({ blk: ev.target.value, canton: kt, jur: fedOnly ? "federal" : "" }); });
  // the act named by the address (#/governance/<law>) is the target; main.js opens a collapsed canton around it
  return params.law ? el.querySelector(`#law-${CSS.escape(params.law)}`) : null;
}
