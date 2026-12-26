// Standard terms of a provider on its page (#/anbieter/<id>): references to the documents the provider
// publishes without login, with the retrieval date, the SHA-256 of the retrieved text and, per switch-cost
// category, the clause reference (docs/DATA_CONTRACT.md 2.29.0, `terms`, TM-1, TM-2; private issue #412,
// decision 6). They are the provider's standard terms; the page says that the contract of an organisation
// can deviate (TM-1). No clause text is shown.
import { t, tEnum } from "../text.js";
import { esc } from "../ui.js";

const date = (d) => (d || "").split("-").reverse().map(Number).join(".");

function doc(d) {
  const clauses = (d.clauses || []).map((c) => `<li>${esc(tEnum("tm_cat_", c.category))}: <a href="${esc(c.url)}" rel="noopener">${esc(c.ref)}</a></li>`).join("");
  const check = d.check ? ` · <span data-tm-check="${esc(d.check.result)}">${esc(tEnum("tm_check_", d.check.result, { d: date(d.check.date) }))}</span>` : "";
  return `<li data-tm-doc="${esc(d.doc)}"><b>${esc(tEnum("tm_doc_", d.doc))}</b>: <a href="${esc(d.url)}" rel="noopener" lang="${esc(d.lang)}">${esc(d.title)}</a>
    <div class="muted small">${d.version_text ? `${esc(t("tm_version"))}: «<span lang="${esc(d.lang)}">${esc(d.version_text)}</span>» · ` : ""}${esc(t("tm_retrieved", { d: date(d.retrieved) }))}
      · SHA-256 <span class="mono" title="${esc(d.sha256)}">${esc(d.sha256.slice(0, 12))}…</span>${check} · ${esc(t("checked_on", { d: date(d.checked) }))}</div>
    ${clauses ? `<ul class="tm-clauses small" data-tm-clauses>${clauses}</ul>` : `<div class="muted small">${esc(t("tm_no_clause"))}</div>`}</li>`;
}

export function termsSection(terms) {
  if (!Array.isArray(terms) || !terms.length) return "";
  return `<section data-provider-terms><h2>${esc(t("tm_title"))}</h2>
    <p class="notice" data-tm-scope>${esc(t("tm_scope"))}</p>
    <p class="muted small">${esc(t("tm_intro"))}</p>
    <ul class="tm-docs">${terms.map(doc).join("")}</ul></section>`;
}
