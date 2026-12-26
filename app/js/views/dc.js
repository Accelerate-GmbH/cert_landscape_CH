// Sovereign democratic control (docs/DATA_CONTRACT.md 2.28.0, «Sovereign democratic control», DC-1 and DC-2;
// private repository issue #411, decisions of Daniel Saeuberli, 14.12.2026 and 22.12.2026): information, not
// rated. Shown as labels only, without explanatory prose (decision 12), each classification with its sources,
// their source type and the check date on the same page (docs/EDITORIAL.md ED-1, ED-9). A missing member or
// `not_established` reads «nicht ermittelt», never «nein» or 0 (ED-3, DC-4); a value this page does not know
// reads «unknown» (CV-4). Used by the provider directory (deps.js), the provider page (service.js) and the
// organisation page (org.js).
import { BLOCKS, LAYERS, t, tEnum } from "../text.js";
import { esc, fmt, uidRef } from "../ui.js";

export const G_VALUES = ["public_body", "public_majority", "public_collective", "public_minority", "foreign_public", "private", "not_established"];
const day = (s) => (s || "").split("-").reverse().map(Number).join(".");
const g = (dc) => (dc ? dc.g : "not_established");
export const gText = (dc) => tEnum("dcg_", g(dc));
// G-2 … G-4 with their label (keys dcc_G2 … dcc_G4); G-1 is the classification «public body» itself
const crit = (c) => (!c ? "" : c === "G-1" ? esc(c) : `${esc(c)} · ${esc(tEnum("dcc_", String(c).replace("-", "")))}`);
const pct = (v) => (v === null || v === undefined ? "" : `${fmt(v)} %`);

export const infoBadge = () => `<span class="badge" data-dc-info>${esc(t("dc_info"))}</span>`;

// one line in a row of the provider directory
export const directoryLabel = (dc) => `<div class="small" data-dc="${esc(g(dc))}"><span class="muted">${esc(t("dc_g"))}:</span> ${esc(gText(dc))}</div>`;

// the sources of a classification with their type: «Erlass: <title>»
const sourceList = (srcs) => `<ul class="dc-src">${(srcs || []).map((s) => `<li><span class="muted">${esc(tEnum("dcst_", s.source_type))}:</span> <a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join("")}</ul>`;
const leiLink = (lei) => (lei ? `<a href="https://search.gleif.org/#/record/${encodeURIComponent(lei)}" rel="noopener">${esc(lei)}</a>` : "");

// the section of a provider page (DC-1)
export function providerSection(dc, uidSet) {
  const rows = [[t("dc_g"), `<span data-dc-g="${esc(g(dc))}">${esc(gText(dc))}</span>${dc && dc.reason ? ` · <span class="muted" data-dc-reason="${esc(dc.reason)}">${esc(tEnum("dcr_", dc.reason))}</span>` : ""}`]];
  if (dc) {
    if (dc.criterion) rows.push([t("dc_criterion"), crit(dc.criterion)]);
    const e = dc.entity || {};
    rows.push([t("dc_entity"), [esc(e.name), e.uid ? uidRef(e.uid, uidSet) : "", e.lei ? `${esc(t("lei"))} ${leiLink(e.lei)}` : ""].filter(Boolean).join(" · ")]);
    if ((dc.bodies || []).length) rows.push([t("dc_bodies"), dc.bodies.map((b) => [esc(b.name), b.level ? esc(tEnum("dcl_", b.level)) : "", pct(b.share)].filter(Boolean).join(" · ")).join("<br>")]);
    if ((dc.chain || []).length) rows.push([t("dc_chain"), dc.chain.map((l) => `<div data-dc-link>${esc(l.name)} → ${esc(l.holder)}${l.share !== null && l.share !== undefined ? " · " + pct(l.share) : ""} · ${esc(tEnum("dcb_", l.basis))}${l.gap ? ` · <span class="badge wait" data-dc-gap>${esc(t("dc_gap"))}</span>` : ""}${sourceList(l.sources)}</div>`).join("")]);
    if (dc.stake) rows.push([t("dc_stake"), `${pct(dc.stake.value)}${dc.stake.statement ? `${dc.stake.value !== null ? " · " : ""}«${esc(dc.stake.statement)}»` : ""}${sourceList(dc.stake.sources)}`]);
    rows.push([t("sources"), sourceList(dc.sources)]);
    rows.push([t("dc_checked"), esc(t("dc_checked_v", { d: day(dc.checked), r: day(dc.due) }))]);
  }
  return `<section data-dc-provider><h2>${esc(t("dc_title"))}</h2><p>${infoBadge()}</p>
    <dl class="repl">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl></section>`;
}

// the section of an organisation page (DC-2): per block the result, per operator governance and technology
export function orgSection(d, dir, provHref, uidSet) {
  const dcs = d.democratic_control;
  const byId = new Map(((dir && dir.rows) || []).map((r) => [r.id, r]));
  const blockName = (k) => `${(LAYERS[k.split(".")[0]] || {}).name || ""}: ${BLOCKS[k] || k}`;
  if (!dcs) return `<section id="dcsec" data-dc-org><h2>${esc(t("dc_title"))}</h2><p>${infoBadge()}</p><p data-dc-v="not_established">${esc(tEnum("dcv_", "not_established"))}</p></section>`;
  const keys = Object.keys(dcs).sort((a, b) => (dcs[b].ops.length ? 1 : 0) - (dcs[a].ops.length ? 1 : 0));
  const opName = (o) => (o.provider === "self" ? `${esc(o.name)} <span class="muted small">${esc(t("dc_self"))}</span>`
    : byId.has(o.provider) ? `<a href="${provHref(o.provider)}">${esc(o.name)}</a>` : esc(o.name));
  const tCell = (o) => `${esc(tEnum("dct_", o.t))}${o.scope ? ` <span class="muted small">(${esc(tEnum("dcs_", o.scope))})</span>` : ""}`;
  const ev = (o) => esc((o.ev || []).map((x) => [x[1], x[2]].filter(Boolean).join(" ")).join("; "));
  const rows = keys.map((k) => {
    const b = dcs[k], ops = b.ops || [];
    const head = `<th rowspan="${Math.max(1, ops.length)}">${esc(blockName(k))}</th><td rowspan="${Math.max(1, ops.length)}" data-dc-v="${esc(b.v)}">${esc(tEnum("dcv_", b.v))}</td>`;
    if (!ops.length) return `<tr data-dc-block="${esc(k)}">${head}<td class="muted">–</td><td class="muted">–</td><td class="muted">–</td><td class="muted">–</td></tr>`;
    return ops.map((o, i) => `<tr${i ? "" : ` data-dc-block="${esc(k)}"`}>${i ? "" : head}<td data-dc-op="${esc(o.provider)}">${opName(o)}</td>
      <td data-dc-g="${esc(o.g)}">${esc(tEnum("dcg_", o.g))}</td><td data-dc-t="${esc(o.t)}">${tCell(o)}</td><td class="small mono">${ev(o)}</td></tr>`).join("");
  }).join("");
  // the classifications named on this page with their sources and check date (ED-9)
  const named = [...new Set(keys.flatMap((k) => dcs[k].ops.map((o) => o.provider)))].filter((id) => byId.has(id) && byId.get(id).democratic_control);
  const srcs = named.map((id) => {
    const r = byId.get(id), dc = r.democratic_control;
    return `<li data-dc-src="${esc(id)}"><a href="${provHref(id)}">${esc(r.name)}</a> · ${esc(gText(dc))}${dc.criterion ? " · " + crit(dc.criterion) : ""} · ${esc(t("dc_checked_v", { d: day(dc.checked), r: day(dc.due) }))}${sourceList(dc.sources)}</li>`;
  }).join("");
  const selfSrc = (d.uid && keys.some((k) => dcs[k].ops.some((o) => o.provider === "self" && o.g !== "not_established")))
    ? `<li data-dc-src="self">${esc(t("dc_self"))} · ${esc(tEnum("dcg_", "public_body"))} · <span class="muted">${esc(tEnum("dcst_", "uid_register"))}:</span> ${uidRef(d.uid, uidSet)}</li>` : "";
  return `<section id="dcsec" data-dc-org><h2>${esc(t("dc_title"))}</h2><p>${infoBadge()}</p>
    <div class="scroll"><table class="evt dc"><thead><tr><th>${esc(t("dc_block"))}</th><th>${esc(t("dc_v"))}</th><th>${esc(t("dc_ops"))}</th>
      <th>${esc(t("dc_g"))}</th><th>${esc(t("dc_t"))}</th><th>${esc(t("dc_ev"))}</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${srcs || selfSrc ? `<h3>${esc(t("sources"))}</h3><ul class="dc-named">${srcs}${selfSrc}</ul>` : ""}</section>`;
}
