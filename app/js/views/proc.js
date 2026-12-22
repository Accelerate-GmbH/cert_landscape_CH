// Observed requirements in procurement (#/beschaffung, ?thema=<topic>, ?org=<entity key>, ?blk=<block>):
// requirement texts of public buyers quoted from notices on simap.ch, approved entries only
// (docs/DATA_CONTRACT.md 2.25.0, entry procurement.json, PR-1 to PR-7; private issue #407).
// Every view that shows an entry shows the notice of the simap.ch terms (PR-4); the quoted text is shown
// unchanged and apart from the texts of this page, as an observed requirement of the named buyer, not as
// a recommendation of the radar. The organisation page and the building-block page show the entries of
// their context with section().
import * as data from "../data.js";
import { BLOCKS, hasText, locale, t, tEnum } from "../text.js";
import { esc } from "../ui.js";

export const TOPICS = ["data_location", "law_jurisdiction", "foreign_access", "exit_portability", "open_standards",
  "key_custody", "subcontractors", "certification", "public_component"];

const date = (d) => (d || "").split("-").reverse().map(Number).join(".");
// time of retrieval (UTC in the data) in the time zone of the publication's terms: Europe/Zurich
const zurich = (s) => {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s || "";
  return d.toLocaleString(locale(), { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
};
// the publication type is a value of simap.ch (not an enumeration of the contract): its text where this page has
// one, else the value as received
const pubType = (v) => (typeof v === "string" && hasText("pr_type_" + v) ? t("pr_type_" + v) : v || "");

// the notice the terms of the simap.ch API require on every view that shows their data (German, as prescribed)
export const notice = (pr) => `<p class="simap-notice" lang="de" data-simap-notice>${esc(pr.notice)}</p>`;

// the quoted parts as received: paragraphs and list items in document order (PR-3)
function quote(parts, lang) {
  const body = parts.map((q) => {
    let html = "", list = [];
    const flush = () => { if (list.length) { html += `<ul>${list.join("")}</ul>`; list = []; } };
    for (const b of q.blocks) {
      if (b.kind === "li") list.push(`<li>${esc(b.text).replace(/\n/g, "<br>")}</li>`);
      else { flush(); html += `<p>${esc(b.text).replace(/\n/g, "<br>")}</p>`; }
    }
    flush();
    return `<div class="qpart"><div class="qlabel muted small" lang="de">${esc(q.label)}</div>${html}</div>`;
  }).join("");
  return `<blockquote class="simap" lang="${esc(lang)}" data-simap-quote>${body}</blockquote>`;
}

// one entry: what kind of requirement, whose, the text as published, where it was published and when it was read
export function card(i, pr, names) {
  const comp = i.component ? (pr.components || []).find((c) => c.id === i.component) : null;
  const ent = (k, n) => (k && names[k] ? `<a href="#/org/${encodeURIComponent(k)}">${esc(n)}</a>` : esc(n));
  const s = i.source;
  const compLine = comp ? `<p class="small" data-pr-component>${esc(t("pr_component"))}: ${comp.service
    ? `<a href="#/${(comp.blocks || []).length ? "dienst" : "anbieter"}/${encodeURIComponent(comp.service)}">${esc(comp.name)}</a>` : esc(comp.name)}
      <span class="muted">(${esc(comp.operator)}; <a href="${esc(comp.url)}" rel="noopener">${esc(t("pr_component_src"))}</a>)</span>${i.own_component ? ` · ${esc(t("pr_own_component"))}` : ""}</p>` : "";
  const crit = i.criterion ? `<p class="small"><span class="muted">${esc(t("pr_criterion"))}:</span> <span lang="${esc(i.lang)}">${esc(i.criterion.title)}</span>${
    Number.isInteger(i.criterion.weighting) ? ` · ${esc(t("pr_weighting", { n: i.criterion.weighting }))}` : ""}</p>` : "";
  return `<article class="pr-item" id="pr-${esc(i.id)}" data-pr-item="${esc(i.id)}" data-pr-class="${esc(i.class)}">
    <div class="kind"><span class="badge pr-${esc(i.class)}">${esc(tEnum("pr_class_", i.class))}</span> · ${esc(tEnum("pr_topic_", i.topic))}</div>
    <h3 data-pr-buyer>${esc(t("pr_observed_by"))} ${ent(i.buyer.entity, i.buyer.name)}${i.buyer.recipient ? ` <span class="muted small">· ${esc(t("pr_for"))} ${ent(i.buyer.recipient_entity, i.buyer.recipient)}</span>` : ""}</h3>
    <p class="sub" lang="${esc(i.lang)}">${esc(s.title)}</p>${compLine}${crit}
    ${quote(i.quote, i.lang)}
    <p class="muted small" data-pr-source>${esc(t("pr_source", { n: s.number, ty: pubType(s.type), d: date(s.date), f: s.label }))}${
      s.lot ? ` · ${esc(t("pr_lot", { n: s.lot.number, l: s.lot.title }))}` : ""}${s.corrected ? ` · ${esc(t("pr_corrected"))}` : ""}
      · <a href="${esc(s.url)}" rel="noopener">${esc(t("pr_on_simap"))}</a> · <a href="${esc(s.api)}" rel="noopener" title="${esc(s.field)}">${esc(t("pr_api"))}</a>
      · ${esc(t("pr_retrieved", { d: zurich(i.retrieved) }))} · ${esc(t("checked_on", { d: date(i.checked) }))}${i.original ? "" : ` · ${esc(t("pr_translation"))}`}</p>
  </article>`;
}

// the entries of one context (organisation: as buyer or requiring office; block: by the component), with the
// notice; "" where none applies
export function section(pr, names, ctx) {
  const svc = (i) => ((pr.components || []).find((c) => c.id === i.component) || {}).service;
  const items = (pr && pr.items || []).filter((i) => (ctx.org ? i.buyer.entity === ctx.org || i.buyer.recipient_entity === ctx.org : true)
    && (ctx.blk ? (i.blocks || []).includes(ctx.blk) : true) && (ctx.service ? svc(i) === ctx.service : true));
  if (!items.length) return "";
  const more = ctx.org ? `#/beschaffung?org=${encodeURIComponent(ctx.org)}` : ctx.blk ? `#/beschaffung?blk=${encodeURIComponent(ctx.blk)}` : "#/beschaffung";
  return `<section data-pr-section><h2>${esc(t("pr_title"))}</h2><p class="sub">${esc(t(ctx.org ? "pr_org_sub" : "pr_blk_sub"))}</p>
    ${notice(pr)}${items.map((i) => card(i, pr, names)).join("")}<p><a href="${more}">${esc(t("pr_all"))} ›</a></p></section>`;
}

export async function render(el, params) {
  const [pr, ix] = await Promise.all([data.procurement().catch(() => null), data.index()]);
  const names = Object.fromEntries(ix.rows.map((r) => [r[0], r[1]]));
  const all = (pr && pr.items) || [];
  const topic = TOPICS.includes(params.thema) ? params.thema : "";
  const org = params.org && names[params.org] ? params.org : "";
  const blk = params.blk && BLOCKS[params.blk] ? params.blk : "";
  const items = all.filter((i) => (!topic || i.topic === topic) && (!org || i.buyer.entity === org || i.buyer.recipient_entity === org)
    && (!blk || (i.blocks || []).includes(blk)));
  const qs = (o) => "#/beschaffung" + (Object.values(o).some(Boolean) ? "?" + new URLSearchParams(Object.entries(o).filter(([, v]) => v)).toString() : "");
  const topics = TOPICS.filter((x) => all.some((i) => i.topic === x));
  const ctx = org ? t("pr_filtered_org", { o: names[org] }) : blk ? t("pr_filtered_blk", { b: BLOCKS[blk] }) : "";
  el.innerHTML = `<section class="lead"><h1>${esc(t("pr_title"))}</h1>
      <p>${esc(t("pr_intro"))}</p>
      <p class="muted small" data-pr-scope>${esc(t("pr_scope"))}</p>
      ${ctx ? `<p>${esc(ctx)} · <a href="${qs({ thema: topic })}">${esc(t("pr_show_all"))}</a></p>` : ""}
      ${topics.length > 1 ? `<div class="filters" data-pr-filters><label>${esc(t("pr_topic"))} <select id="prtopic"><option value="">${esc(t("pr_topic_all"))}</option>
        ${topics.map((x) => `<option value="${esc(x)}"${x === topic ? " selected" : ""}>${esc(tEnum("pr_topic_", x))}</option>`).join("")}</select></label></div>` : ""}
      ${pr && pr.checked ? `<p class="muted small">${esc(t("checked_on", { d: date(pr.checked) }))} · ${esc(t("pr_count", { n: items.length }))}</p>` : ""}</section>
    ${items.length ? `${notice(pr)}<section data-pr-list>${items.map((i) => card(i, pr, names)).join("")}</section>`
      : `<p class="muted" data-pr-none>${esc(t(all.length ? "pr_none_filter" : "pr_none"))}</p>`}`;
  el.querySelector("#prtopic")?.addEventListener("change", (ev) => { location.hash = qs({ thema: ev.target.value, org, blk }); });
  return params.item ? el.querySelector(`#pr-${CSS.escape(params.item)}`) : null;
}
