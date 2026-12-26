// «Meine Organisation»: the entity's own layers against the best of its level,
// the weakest checks as next steps, dependencies and the weakest services.
import * as data from "../data.js";
import { LAYERS, BLOCKS, BLOCK_WHAT, LEVEL_ONE, LEVEL_MANY, LEVEL_DAT, APPS, CATS, WHY, checkName, checkText, t, tx, tEnum } from "../text.js";
import { esc, fmt, light, dot, statusDot, bar, cc, uidRef, store, HOME_KEY, LIGHT_WORD, pushRoute, replaceRoute, reveal } from "../ui.js";
import * as trend from "./trend.js";
import * as pqc from "./pqc.js";
import * as evid from "./evidence.js";
import * as exp from "../export.js";
import * as aw from "./awards.js";
import { orgSection } from "./dc.js";
import { section as procSection } from "./proc.js";

const ORDER = ["apps", "dpi", "ext", "trust", "cloud", "net"];
const share = (k) => {
  if (!k) return null;
  const n = k.assessed ?? (k.pass || 0) + (k.partial || 0) + (k.fail || 0);
  return n ? (100 * ((k.pass || 0) + 0.5 * (k.partial || 0))) / n : null;
};

// hostname history from ctlogs.dev: host names first seen per year, then the list (name, first seen, last expiry)
function historyView(h) {
  if (!h || !(h.hosts || []).length) return `<p class="muted">${esc(t("ct_hist_none"))}</p>`;
  const years = {};
  for (const r of h.hosts) { const y = String(r[1]).slice(0, 4); years[y] = (years[y] || 0) + 1; }
  const ys = Object.keys(years).sort(), max = Math.max(...Object.values(years));
  const yrows = ys.map((y) => `<tr><td>${esc(y)}</td><td class="num">${years[y]}</td>
    <td><span class="ctbar" style="display:inline-block;height:8px;background:var(--accent);width:${Math.max(1, Math.round(160 * years[y] / max))}px"></span></td></tr>`).join("");
  const cut = (h.queries || []).filter((x) => !x.complete).map((x) => `<p class="small">${esc(t("ct_hist_cut", { q: x.name }))}</p>`).join("");
  const list = h.hosts.map((r) => `<tr><td class="mono">${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[3] || "–")}</td></tr>`).join("");
  const qs = (h.queries || []).map((x) => `<a href="${esc(x.url)}" rel="noopener noreferrer">${esc(x.name)}</a>`).join(", ");
  return `<div class="scroll"><table class="evt"><thead><tr><th>${esc(t("ct_hist_year"))}</th><th>${esc(t("ct_hist_new"))}</th><th></th></tr></thead><tbody>${yrows}</tbody></table></div>
    ${cut}<details><summary>${esc(t("ct_hist_list", { n: h.hosts.length }))}</summary>
    <div class="scroll"><table class="evt"><thead><tr><th>${esc(t("ct_hist_name"))}</th><th>${esc(t("ct_hist_first"))}</th><th>${esc(t("ct_hist_last"))}</th></tr></thead><tbody>${list}</tbody></table></div></details>
    <p class="muted small">${esc(t("ct_hist_query"))}: ${qs}${h.fetched ? ` · ${esc(t("ct_hist_fetched", { d: h.fetched }))}` : ""}</p>`;
}

export async function render(el, params, role) {
  const key = params.key || store.get(HOME_KEY);
  if (!key) {
    el.innerHTML = `<section class="lead"><h1>${esc(t("my_org"))}</h1><p>${esc(t("my_org_intro"))}</p></section>`;
    return;
  }
  let d;
  try {
    d = await data.entity(key);
  } catch {
    el.innerHTML = `<section class="lead"><h1>${esc(t("not_found"))}</h1><p>${esc(key)}</p></section>`;
    return;
  }
  const [meta, bm, hist, dir, idx, uidSet, pr] = await Promise.all([data.meta(), data.benchmarks(), data.history(d.key).catch(() => null), data.providers().catch(() => null),
    d.parent ? data.index().catch(() => null) : null, data.uids(), data.procurement().catch(() => null)]);
  // observed requirements of this organisation as buyer or requiring office (docs/DATA_CONTRACT.md 2.29.0)
  const prItems = pr ? (pr.items || []).filter((i) => i.buyer.entity === d.key || i.buyer.recipient_entity === d.key) : [];
  const procHtml = prItems.length ? procSection(pr, Object.fromEntries([[d.key, d.name],
    ...prItems.flatMap((i) => [[i.buyer.entity, i.buyer.name], [i.buyer.recipient_entity, i.buyer.recipient]]).filter(([k]) => k)]), { org: d.key }) : "";
  // an office: its department, and the source of its name (Annex 1 RVOV)
  const parentName = d.parent ? ((idx && idx.rows.find((r) => r[0] === d.parent)) || [])[1] || d.parent.split(":")[1] : "";
  const ofLine = d.parent ? ` · ${esc(t("office_of"))} <a href="#/org/${encodeURIComponent(d.parent)}">${esc(parentName)}</a>`
    + (d.office ? ` · <a href="${esc(d.office.src)}" rel="noopener" title="${esc(t("office_src"))}">${esc(tx(d.office, "abbr"))}</a>` : "") : "";
  // website domain of an office supplied by the Staatskalender (data contract 2.23.0, office.via.source): attribution and date
  const skVia = (o) => (o && o.via && o.via.source === "staatskalender"
    ? `<div class="muted small">${esc(t("office_sk"))} <a href="${esc(o.via.url)}" rel="noopener">${esc(t("office_sk_name"))}</a>, ${esc(t(o.via.stale ? "office_sk_stale" : "office_sk_date", { d: o.via.checked.split("-").reverse().map(Number).join(".") }))}</div>`
    : "");
  const kos = Object.fromEntries((d.hosts || []).filter((h) => h.knockout).map((h) => [h.host, h.knockout]));
  // rating rules 0.2.0 (data contract 2.14.0): hosts without a served certificate do not count when not_counted is present
  const counted = (d.posture || {}).not_counted ? false : undefined;
  // knock-outs by reason, in words (docs/RATING.md, Knock-outs)
  const koCount = {};
  Object.values(kos).forEach((r) => { const k = evid.koKind(r); koCount[k] = (koCount[k] || 0) + 1; });
  const koSplit = Object.keys(koCount).length ? ` (${Object.entries(koCount).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${esc(t("ko_short_" + k))}`).join(", ")})` : "";
  const provId = new Map((dir ? dir.rows : []).map((r) => [r.name, r.id]));
  // addresses of the drill-downs of this page (#/org/<key>?blk=<block>&fail=<checks>&to=<section>), and of a
  // provider opened from it: at the level of this entity, with the function and this entity marked
  const qs = (q) => new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  const here = (q = {}) => `#/org/${encodeURIComponent(d.key)}${qs(q) ? "?" + qs(q) : ""}`;
  const provHref = (id, fn) => `#/anbieter/${encodeURIComponent(id)}?${qs({ level: d.kind, fn, org: d.key })}`;
  const cfg = meta.cfg, B = bm[d.kind] || {};
  const p = d.posture || {};
  const home = store.get(HOME_KEY) === d.key;
  // the best 5 % by their mean (a threshold is often 0 or 100 because many share it); the single best where the group is small
  const bestLabel = (b) => (!b ? "" : b.mode === "top" ? t("best_top", { p: Math.round(b.share * 100) }) : t("best_one"));
  const bestVal = (b) => (!b ? null : b.mode === "top" ? b.mean : b.value);
  const bo = B.overall;

  const head = `<section class="lead org">
    <div class="kind">${esc(LEVEL_ONE[d.kind] || d.kind)}${ofLine}${d.canton ? " · " + esc(d.canton) : ""}${d.sector ? " · " + esc(d.kind === "education" ? [t("edu_" + d.sector), d.subsector ? t("edu_" + d.subsector) : ""].filter(Boolean).join(", ") : d.sector) : ""}</div>
    <h1>${esc(d.office ? tx(d.office, "name") : d.name)}</h1>
    <p class="sub">${d.uid ? uidRef(d.uid, uidSet) + (d.uid_name ? " · " + esc(d.uid_name) : "") + " · " : ""}${esc((d.domains || []).slice(0, 4).join(", "))}</p>${skVia(d.office)}
    ${d.identity ? `<p class="sub">${esc(t("lei"))} <a href="${esc(d.identity.src)}" rel="noopener">${esc(d.identity.lei)}</a>
      · ${esc(d.identity.registration_status === "ISSUED" ? t("lei_valid", { d: (d.identity.next_renewal || "").split("-").reverse().map(Number).join(".") }) : t("lei_lapsed"))}
      · ${d.identity.vlei ? `<a href="${esc(d.identity.vlei.src)}" rel="noopener">${esc(t("lei_vlei", { d: d.identity.vlei.issued.split("-").reverse().map(Number).join(".") }))}</a>` : esc(t("lei_no_vlei"))} (<a href="#/dienst/vlei">vLEI</a>)</p>` : ""}
    ${(d.swiyu || []).length ? `<p class="sub">${esc(t("org_swiyu"))}: ${d.swiyu.map((x) => `<a href="${esc(x.src)}" rel="noopener">${esc(tEnum("env_", x.env))}</a>`).join(", ")} · <a href="#/dienst/swiyu">swiyu</a></p>` : ""}
    <div class="actions"><button class="home${home ? " on" : ""}" data-home="${esc(d.key)}">${esc(home ? t("home_set") : t("home_make"))}</button>
    <a class="tocmp" href="#/vergleich/${encodeURIComponent(d.key)}">${esc(t("to_compare"))}</a>
    <a class="tocmp" href="#/org/${encodeURIComponent(d.key)}/bericht">${esc(t("rep_link"))}</a>
    ${d.kind === "canton" ? `<a class="tocmp" href="#/karte/overall?canton=${encodeURIComponent(d.key.slice(7))}">${esc(t("map_canton_link"))}</a>` : ""}
    ${d.canton ? `<a class="tocmp" href="#/governance?canton=${encodeURIComponent(d.canton)}">${esc(t("gov_for_org"))}</a>` : ""}</div>
  </section>`;

  // where the values come from (entity "src"): evidence per host and the rating rules
  const src = d.src || {};
  // next steps: the weakest checks, with the reason for the chosen role and why it matters
  const checks = Object.entries(p.checks || {}).map(([id, k]) => [id, share(k), k]).filter(([, v]) => v !== null);
  const mailChecks = Object.entries((d.mail || {}).checks || {}).map(([id, k]) => [id, share(k), k]).filter(([, v]) => v !== null);
  const cat = (id) => (id.startsWith("mail.") ? "mail" : { own: "ownership", sov: "sovereignty", sec: "security", prv: "privacy" }[id.split(".")[0]]);
  const weakest = [...checks, ...mailChecks].filter(([, v]) => v < (cfg.green || 80)).sort((a, b) => a[1] - b[1]).slice(0, 4);
  // the first step below the result (private #366): the weakest check, with the hosts behind it and its rule
  const evLink = (id) => `${id.startsWith("mail.") ? `<a href="#mailsrc" data-jump="mailsrc">${esc(t("src_mail_values"))}</a>` : `<button class="link" data-fail="${esc(id)}">${esc(t("src_hosts"))}</button>`}
            ${src[id.startsWith("mail.") ? "mail" : "checks"] ? ` · <a href="${esc(src[id.startsWith("mail.") ? "mail" : "checks"])}" rel="noopener">${esc(t("src_rule"))}</a>` : ""}`;
  const first = weakest[0] ? `<div class="sub nextfirst" data-next-first>${dot(light(weakest[0][1], cfg))} <b>${esc(t("next_first"))}: ${esc(checkName(weakest[0][0]))}</b>
      · ${esc(t("next_first_val", { v: fmt(weakest[0][1]) }))} · ${evLink(weakest[0][0])}</div>` : "";
  const nc = p.not_counted ? (p.not_counted.ct_only || 0) + (p.not_counted.unreachable || 0) + (p.not_counted.not_probed || 0) : 0;
  // values carried from the last complete snapshot under the publication override (data contract: carried_from)
  const carried = d.carried_from
    ? `<p class="sub carried">${esc(t("carried_note", { d: d.carried_from.split("-").reverse().map(Number).join(".") }))}</p>` : "";
  // no host served a certificate (data contract 2.18.0, no_data «no_served_host»; rating rules 0.2.0) or no
  // connection to any host (data contract 2.19.0, «probe_unreachable»; pipeline docs/adr/ADR-043.md): the date
  // of the live measurement (latest observation in the evidence), the hosts known only from Certificate
  // Transparency, without connection or not probed, the way to the hosts and the rule, instead of a value
  let noServed = "";
  if ((p.overall === null || p.overall === undefined) && (d.no_data === "no_served_host" || d.no_data === "probe_unreachable")) {
    let ev = {};
    try { ev = (await data.evidence(d.key)).hosts || {}; } catch { /* no evidence file */ }
    const at = Object.values(ev).flatMap((h) => (h.observations || []).map((o) => o.at)).filter(Boolean).sort().pop()
      || meta.data_generated || "";
    const day = at ? at.slice(0, 10).split("-").reverse().map(Number).join(".") : "–";
    const nco = p.not_counted || {}, nCt = nco.ct_only || 0, nUr = nco.unreachable || 0, nNp = nco.not_probed || 0;
    const rule = src.checks ? src.checks.replace(/#.*$/, "#hosts-that-do-not-answer") : "";
    const unreach = d.no_data === "probe_unreachable";
    const parts = [nCt ? t(nCt === 1 ? "ns_ct_only_1" : "ns_ct_only", { n: nCt }) : "",
      nUr ? t(nUr === 1 ? "ns_unreachable_1" : "ns_unreachable", { n: nUr }) : "",
      nNp ? t(nNp === 1 ? "ns_not_probed_1" : "ns_not_probed", { n: nNp }) : ""].filter(Boolean);
    noServed = `<section class="verdict none" data-no-served${unreach ? " data-unreachable" : ""}><p>${esc(t(unreach ? "nu_none" : "ns_none", { d: day }))}</p>
      <p class="sub">${esc(parts.join(" "))}</p>
      ${unreach ? `<p class="sub small">${esc(t("nu_cause"))}</p>` : ""}
      <p class="sub small"><a href="#hostsec" data-jump="hostsec" data-ns-hosts>${esc(t("ns_hosts"))}</a>${rule ? ` · <a href="${esc(rule)}" rel="noopener">${esc(t("ns_rule"))}</a>` : ""}</p></section>`;
  }
  // website under the canton's domain (data contract 2.19.0, «shared_web»; pipeline docs/adr/ADR-043.md, decision 3):
  // the page, the observation it rests on with its date, instead of a value
  if ((p.overall === null || p.overall === undefined) && d.no_data === "shared_web" && d.shared_web) {
    const sw = d.shared_web;
    const day = sw.checked ? sw.checked.split("-").reverse().map(Number).join(".") : "–";
    noServed = `<section class="verdict none" data-shared-web><p>${esc(t("sw_none"))}
      <a href="${esc(sw.url)}" rel="noopener noreferrer">${esc(sw.url.replace(/^https:\/\//, ""))}</a></p>
      <p class="sub">${esc(t("sw_own"))}</p>
      <p class="sub small">${esc(t("sw_src", { s: sw.source, d: day }))}</p></section>`;
  }
  const verdict = carried + (p.overall === null || p.overall === undefined
    ? noServed || `<section class="verdict none"><p>${esc(t("no_rating", { r: d.no_data ? tEnum("nr_", d.no_data) : t("no_rating_default") }))}</p></section>`
    : `<section class="verdict ${light(p.overall, cfg)}">
      <div class="big">${fmt(p.overall)}<small>/100</small></div>
      <div><div class="vt">${esc(LIGHT_WORD[light(p.overall, cfg)])}</div>
        <div class="sub small" data-verdict-label>${esc(t("verdict_label"))}${src.scores ? ` · <a href="${esc(src.scores)}" rel="noopener">${esc(t("src_rule"))}</a>` : ""}</div>
        <div class="sub">${esc(t("services_checked", { n: p.resources || 0 }))}${nc ? ` · ${esc(t("hosts_not_counted", { n: nc }))}` : ""}${p.knockouts ? ` · ${esc(t("with_ko", { n: p.knockouts }))}${koSplit}` : ""}</div>
        ${bo ? `<div class="sub">${esc(bo.mode === "top" ? t("top_reach", { p: Math.round(bo.share * 100), lv: LEVEL_MANY[d.kind], v: fmt(bo.value) }) : t("best_value", { lv: LEVEL_DAT[d.kind], v: fmt(bo.value) }))}</div>` : ""}
        ${first}
      </div></section>`);

  const usesOf = (k) => (d.uses || []).filter((u) => u.block === k);
  const useWord = (u) => (u.role === "publisher" && u.counts ? t("use_published", { n: Object.values(u.counts).reduce((a, n) => a + n, 0) }) : t("role_" + u.role) || u.role)
    + (u.env && u.env !== "prod" ? " · " + tEnum("env_", u.env) : "");
  // drill-down: a building block leads to the hosts that fail its checks, to the
  // mail values per domain, or to the dependencies it is measured from
  const drillAttr = (b, k) => `data-blk="${esc(k)}" role="button" tabindex="0" aria-controls="blkdetail" aria-expanded="false"`;
  // the layer model with the entity's own values and the benchmark
  const layers = ORDER.map((lid) => {
    const L = meta.model.layer.find((x) => x.id === lid);
    const blocks = L.blocks.map((b) => {
      const k = `${lid}.${b.id}`, v = (d.layers[lid] || {})[b.id] || {};
      // services of the block the organisation uses: shown as use, not as a value of its own
      const bu = usesOf(k);
      const useLine = bu.length ? `<div class="bs">${bu.map((u) => `${esc(u.service)} <span class="muted">${esc(useWord(u))}</span>`).join(" · ")}</div>` : "";
      if (v.m === "none") return `<div class="block ${bu.length ? "used" : "unmeasured"} drill" ${drillAttr(b, k)}><div class="bn">${esc(BLOCKS[k])}</div>${useLine || `<div class="bv muted">${esc(t("not_measured"))}</div>`}</div>`;
      if ((v.v === null || v.v === undefined) && v.m === "ch_share") return `<div class="block ${bu.length ? "used" : "none"} drill" ${drillAttr(b, k)}><div class="bn">${esc(BLOCKS[k])}</div>${useLine}<div class="bs muted">${esc(t("no_provider_found"))}</div></div>`;
      if (v.m === "count") {
        const apps = Object.entries(d.dependencies.apps || {}).sort((a, b) => b[1] - a[1]).slice(0, 4);
        return `<div class="block none drill" ${drillAttr(b, k)}><div class="bn">${esc(BLOCKS[k])}</div><div class="bs">${apps.map(([a, n]) => `${esc(APPS[a] || a)} ${n}`).join(" · ") || "–"}</div></div>`;
      }
      const bb = B["blk:" + k];
      const l = light(v.v, cfg);
      return `<div class="block ${l} drill" ${drillAttr(b, k)} title="${esc(BLOCK_WHAT[k] || "")}"><div class="bn">${esc(BLOCKS[k])}</div>
        <div class="bv">${v.v === null || v.v === undefined ? "" : `${dot(l)} <b>${fmt(v.v)}</b>`}${bb && v.v !== null && v.v !== undefined ? `<span class="bb"> · ${bestLabel(bb)} ${fmt(bestVal(bb))}</span>` : ""}</div>
        ${v.v !== null && v.v !== undefined ? bar(v.v, bestVal(bb), bestLabel(bb)) : `<div class="bs muted">${esc(t("no_data_yet"))}</div>`}${useLine}</div>`;
    }).join("");
    return `<div class="layer ${lid}${L.group ? " " + L.group : ""}"><div class="ln"><b>${esc(LAYERS[lid].name)}</b></div>
      <div class="blocks" style="--n:${L.blocks.length}">${blocks}</div></div>`;
  }).join("");

  const steps = weakest.length
    ? `<ol class="steps">${weakest.map(([id, v]) => {
        const bb = B["chk:" + id];
        return `<li><div class="st">${dot(light(v, cfg))} <b>${esc(checkName(id))}</b> <span class="muted">${fmt(v)} %${bb ? ` · ${bestLabel(bb)}: ${fmt(bestVal(bb))} %` : ""}</span></div>
          <p>${esc(checkText(id, role))}</p><p class="why">${esc(WHY[cat(id)] || "")}</p>
          <p class="small">${evLink(id)}</p></li>`;
      }).join("")}</ol>`
    : `<p>${esc(t("none_below", { g: cfg.green || 80 }))}</p>`;

  const PREFIX = { ownership: "own.", sovereignty: "sov.", security: "sec.", privacy: "prv." };
  const catChecks = (c) => Object.keys(p.checks || {}).filter((id) => id.startsWith(PREFIX[c] || "-")).join(",");
  const cats = Object.entries(p.categories || {}).map(([c, v]) => `<div class="cat">${dot(light(v, cfg))} <button class="link" data-fail="${esc(catChecks(c))}">${esc(CATS[c] || c)}</button> <b>${fmt(v)}</b>
    ${B["cat:" + c] ? `<span class="muted"> · ${bestLabel(B["cat:" + c])} ${fmt(bestVal(B["cat:" + c]))}</span>` : ""}</div>`).join("");

  const calc = src.scores ? `<p class="muted small">${esc(t("src_calc_note", { n: (d.hosts || []).length }))} <a href="${esc(src.scores)}" rel="noopener">${esc(t("src_calc"))}</a>${src.aggregation ? ` · <a href="${esc(src.aggregation)}" rel="noopener">${esc(t("src_agg"))}</a>` : ""}</p>` : "";
  const dep = d.dependencies || {};
  // what each provider was recognised by (docs/DATA_CONTRACT.md, «Dependencies»)
  const PROOF = { mx: "MX", spf: "SPF", txt: t("proof_txt"), dkim: t("proof_dkim"), cname: "CNAME", redirect: t("proof_redirect"), path: t("proof_path") };
  const proof = (part, name) => {
    const v = (dep.via || []).find((x) => x.part === part && x.name === name);
    return v ? v.ev.map(([k, where, what]) => `${PROOF[k] || k}: ${where} → ${what}`).join("; ") : "";
  };
  const depRow = (label, arr, withN, part, fn = part) => (arr && arr.length ? `<tr><th>${esc(label)}</th><td>${arr.slice(0, 6).map((x) => {
    const pr = part ? proof(part, x[0]) : "";
    const v = part && (dep.via || []).find((y) => y.part === part && y.name === x[0]);
    const id = v ? v.provider : provId.get(x[0]);
    const nm = id ? `<a href="${provHref(id, fn)}">${esc(x[0])}</a>` : esc(x[0]);
    return `<span${pr ? ` class="proof" title="${esc(pr)}"` : ""}>${nm}</span> ${cc(x[1])}${withN && x[2] ? ` <span class="muted">${x[2]}</span>` : ""}`;
  }).join("<br>")}</td></tr>` : "");
  // certification authorities from the certificates of the hosts (entity «stack», ca: [[name, country, n_hosts], …])
  const stack = d.stack || {};
  const deps = `<table class="deps" data-deps><tbody>${depRow(t("dep_mail"), dep.mail, false, "mail")}${depRow(t("dep_send"), dep.send, false, "send")}${depRow(t("dep_saas"), dep.saas, false, "saas")}
    ${depRow(t("dep_idp"), dep.idp, false, "idp")}${depRow(t("dep_cloud"), dep.cloud, true, "cloud")}${depRow(t("fn_ca"), stack.ca, true, null, "ca")}</tbody></table>
    <p class="muted small">${esc(t("deps_org_note"))}</p>`;

  // services × functions (entity "services"): per service the provider of each basic function
  const FN = ["resolve", "registrar", "secure", "operate", "identity"];
  const LIGHT = { pass: "green", partial: "yellow", fail: "red" };
  const short = (c) => {
    const v = c.value || "";
    if (c.check === "mail.dmarc") return (v.match(/p=(\w+)/) || [])[0] || v.slice(0, 24);
    return v.length > 48 ? v.slice(0, 46) + "…" : v;
  };
  const cell = (c) => {
    if (!c) return `<td class="muted">–</td>`;
    const n = c.count.pass + c.count.partial + c.count.fail;
    const go = c.check.startsWith("mail.") ? `data-jump="mailsrc"` : `data-fail="${esc(c.check)}"`;
    return `<td title="${esc(checkName(c.check))}${c.value ? ": " + esc(c.value) : ""}">${c.status ? `<button class="link" ${go}>${dot(LIGHT[c.status])} ${esc(short(c))}</button>` : '<span class="muted">–</span>'}
      ${n > 1 ? `<div class="muted small">${esc(t("mx_count", { p: c.count.pass, n }))}</div>` : ""}</td>`;
  };
  const svc = d.services || [];
  const matrix = svc.length ? `<div class="scroll"><table class="matrix"><thead><tr><th></th>${FN.map((f) => `<th>${esc(t("fn_" + f))}</th>`).join("")}<th>${esc(t("fn_proof"))}</th></tr></thead>
    <tbody>${svc.map((x) => `<tr><th>${esc(APPS[x.service] || x.service)}<div class="muted small">${esc(x.host)}${x.hosts > 1 ? ` (+${x.hosts - 1})` : ""}</div></th>
      ${FN.map((f) => cell(x.cells[f])).join("")}<td class="muted small">${esc(t("mx_na"))}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="muted">${esc(t("mx_none"))}</p>`;

  // mail values per domain, each with the DNS query it was read from
  // and the first line of the SMTP greeting of each mail server (since contract 2.7.0, «Product identification»):
  // untrusted text, inserted only through esc(); a withheld value is named, not shown
  const mailRows = ((d.mail || {}).detail || []).flatMap((x) => {
    // since data contract 2.25.0: the post-quantum key exchange of each mail server (information, not rated)
    const mx = x.mx || [], n = x.checks.length + mx.length + mx.filter((g) => g.pq).length;
    return x.checks.map((c, i) =>
    `<tr>${i === 0 ? `<td rowspan="${n}">${esc(x.domain)}</td>` : ""}<td>${statusDot(c.status)} ${esc(checkName(c.check))}</td>
      <td class="small mono">${esc((c.value || "").length > 90 ? c.value.slice(0, 88) + "…" : c.value || "")}</td>
      <td>${c.src ? `<a href="${esc(c.src)}" rel="noopener noreferrer">${esc(t("ev_check"))}</a>` : ""}</td></tr>`).concat(mx.map((g) =>
    `<tr><td class="muted">${esc(t("mail_greeting", { h: g.host }))}</td>
      <td class="small">${g.withheld ? `<span class="muted">${esc(t("ev_withheld"))}</span>` : g.greeting === null ? '<span class="muted">–</span>' : `<span class="mono">${esc(g.greeting)}</span>`}</td>
      <td class="muted small">${esc(t("ev_product_src", { ip: g.ip, d: evid.when(g.at) }))}; ${esc(t("ev_product_note"))}</td></tr>` + pqc.mailRow(g)));
  }).join("");
  const mailTbl = mailRows ? `<section id="mailsrc"><h2>${esc(t("src_mail_title"))}</h2><p class="sub">${esc(t("src_mail_sub"))}</p>
    <div class="scroll"><table class="evt"><thead><tr><th>${esc(t("domain_col"))}</th><th>${esc(t("check"))}</th><th>${esc(t("value"))}</th><th></th></tr></thead><tbody>${mailRows}</tbody></table></div></section>` : "";

  // a department by the domains of its offices (entity "parts", federal level)
  const partsTbl = (d.parts || []).length ? `<section><h2>${esc(t("parts_title"))}</h2><p class="sub">${esc(t("parts_sub"))} ${esc(t("parts_names"))}</p>
    <div class="scroll"><table class="hosts"><thead><tr><th>${esc(t("parts_domain"))}</th><th>${esc(t("parts_hosts"))}</th><th>${esc(t("parts_mean"))}</th><th>${esc(t("parts_ko"))}</th></tr></thead>
    <tbody>${d.parts.map((x) => `<tr><td>${x.office ? `${x.key ? `<a href="#/org/${encodeURIComponent(x.key)}">${esc(tx(x.office, "name"))}</a>` : esc(tx(x.office, "name"))} <a class="muted small" href="${esc(x.office.src)}" rel="noopener">${esc(tx(x.office, "abbr"))}</a><div class="muted small">${esc(x.domain)}</div>${skVia(x.office)}` : esc(x.domain)}</td><td class="num">${x.hosts}</td>
      <td>${x.overall === null ? '<span class="muted">–</span>' : `${dot(light(x.overall, cfg))} ${fmt(x.overall)}`}</td><td class="num">${x.knockouts || ""}</td></tr>`).join("")}</tbody></table></div></section>` : "";

  // hosts: the ten weakest, or those matching the search; each opens its evidence
  const rated = (d.hosts || []).filter((h) => h.overall !== null && h.overall !== undefined).sort((a, b) => a.overall - b.overall);
  const hostRows = (list) => list.map((h) =>
    `<tr><td>${esc(h.host)}${h.critical ? ` <span class="tag">${esc(t("tag_critical"))}</span>` : ""}${h.knockout ? ` <span class="tag red" title="${esc(evid.koReason(h.knockout))}">${esc(t("tag_ko"))}</span>` : ""}${h.unreachable ? ` <span class="tag">${esc(t("tag_unreachable"))}</span>` : ""}</td>
     <td>${dot(light(h.overall, cfg))} ${fmt(h.overall)}</td>
     <td><button class="link" data-ev="${esc(h.host)}" aria-expanded="false">${esc(t("ev_open"))}</button></td></tr>`).join("");
  const hostList = rated.length ? `${rated.length > 10 ? `<p><input id="hostq" type="search" placeholder="${esc(t("ev_search", { n: rated.length }))}" aria-label="${esc(t("ev_search", { n: rated.length }))}"></p>` : ""}
    <table class="hosts"><thead><tr><th>${esc(t("service"))}</th><th>${esc(t("value"))}</th><th></th></tr></thead><tbody id="hostrows">${hostRows(rated.slice(0, 10))}</tbody></table>` : "<p>–</p>";

  // services of the building blocks the entity uses: its role, the evidence, and the
  // posture of the service as part of its supply chain (not part of its own value)
  const evLine = (e) => e.src ? `<div class="small"><a href="${esc(e.src)}" rel="noopener">${esc(t("ev_kind_" + e.kind) || e.kind)}</a>${e.n !== undefined ? ` ${e.n}` : ""}</div>`
    : `<div class="small"><span class="muted">${esc(t("ev_kind_" + e.kind) || e.kind)}</span> <span class="mono">${esc(e.where)}</span>${e.what ? " → " + `<span class="mono">${esc(e.what)}</span>` : ""}</div>`;
  const useRows = (list) => list.map((u) => `<tr><th><a href="${u.id ? "#/dienst/" + encodeURIComponent(u.id) : "#/baustein/" + encodeURIComponent(u.block)}">${esc(u.service)}</a>
      <div class="muted small">${esc(t("role_" + u.role) || u.role)}${u.env ? " · " + esc(tEnum("env_", u.env)) : ""}</div></th>
      <td>${u.service_posture === null || u.service_posture === undefined ? `<span class="muted small">${esc(t("no_hosts"))}</span>` : `${dot(light(u.service_posture, cfg))} ${fmt(u.service_posture)} <span class="muted small">${esc(t("uses_posture", { n: u.service_hosts || 0 }))}</span>`}
      ${u.evidence.map(evLine).join("")}${u.assessment ? `<div class="muted small">${esc(t("use_assess_" + u.id))}</div>` : ""}</td></tr>`).join("");
  const usesTbl = (d.uses || []).length ? `<h3>${esc(t("uses_title"))}</h3><p class="muted small">${esc(t("uses_sub"))}</p>
    <table class="deps" data-uses><tbody>${useRows(d.uses)}</tbody></table>` : "";
  // detail of one building block: how its value is computed and the evidence
  // behind it, each with a place to check it by hand
  const DNSQ = { spf: "TXT", txt: "TXT", mx: "MX", dkim: "CNAME", cname: "CNAME" };
  const verify = (k, where) => DNSQ[k] ? `https://dns.google/query?name=${encodeURIComponent(where)}&type=${DNSQ[k]}`
    : (k === "redirect" || k === "path") ? `https://${where}` : "";
  const blockOf = (key) => { const [lid, bid] = key.split("."); const L = meta.model.layer.find((x) => x.id === lid); return L && L.blocks.find((x) => x.id === bid); };
  // what the detail head shows instead of a value (and the export states)
  const stateText = (v, bu) => t(v.m === "none" ? (bu.length ? "use_only" : "not_measured") : v.m === "ch_share" ? "no_provider_found" : "no_data_yet");
  // content of the exported image of one building block (private #310): the same value, traffic light
  // or state as the detail head, the date of the data and the stable address of this view
  const exportOf = (key) => {
    const [lid, bid] = key.split("."), v = (d.layers[lid] || {})[bid] || {};
    const val = v.v === null || v.v === undefined ? null : v.v;
    return { org: d.office ? tx(d.office, "name") : d.name, kind: LEVEL_ONE[d.kind] || d.kind, layer: (LAYERS[lid] || {}).name || lid,
      block: BLOCKS[key] || key, value: val, light: light(val, cfg), state: val === null ? stateText(v, usesOf(key)) : "",
      asof: (meta.data_generated || "").slice(0, 10), source: exp.sourceAddress(d.key, key) };
  };
  const blockDetail = async (key) => {
    const b = blockOf(key) || {}, [lid, bid] = key.split("."), v = (d.layers[lid] || {})[bid] || {};
    const val = v.v === null || v.v === undefined ? null : v.v;
    const bb = B["blk:" + key];
    const sec = (title, inner, id) => `<div class="bd-sec"${id ? ` id="${id}"` : ""}><h3>${esc(title)}</h3>${inner}</div>`;
    const share = (k) => { const n = (k.pass || 0) + (k.partial || 0) + (k.fail || 0); return n ? (100 * ((k.pass || 0) + 0.5 * (k.partial || 0))) / n : null; };
    let desc = "", how = "", parts = "";
    const bu = usesOf(key);
    const useSec = !bu.length ? "" : sec(t("uses_title"), `<p class="muted small">${esc(t("uses_sub"))}</p><table class="deps" data-uses><tbody>${useRows(bu)}</tbody></table>`);
    if (v.m === "none") {
      desc = t(bu.length ? "blk_desc_use" : "blk_desc_none");
      if (key === "trust.swiyu" && !bu.length) parts = sec(t("org_swiyu"), (d.swiyu || []).length
        ? `<div class="bd-cards">${d.swiyu.map((x) => `<div class="bd-card"><b>${esc(x.name)}</b><div class="muted small">${esc(tEnum("env_", x.env))}${x.state_actor ? " · " + esc(t("reg_swiyu_state")) : ""}</div>
            <div class="mono small">${esc(x.did)}</div><div class="bd-act"><a href="${esc(x.src)}" rel="noopener">${esc(t("reg_swiyu_statement"))}</a></div></div>`).join("")}</div>`
        : `<p class="muted">${esc(t("blk_swiyu_none"))}</p>`);
    } else if (b.checks) {
      desc = t("blk_desc_checks");
      how = t("blk_how_checks", { v: val === null ? "–" : fmt(val), n: v.n || 0 });
      const cards = b.checks.map((c) => { const k = (p.checks || {})[c] || {}, sh = share(k), bad = (k.partial || 0) + (k.fail || 0);
        return `<div class="bd-card"><div><b>${dot(light(sh, cfg))} ${esc(checkName(c))}</b></div>
          ${checkText(c, role) ? `<p class="small">${esc(checkText(c, role))}</p>` : ""}
          <div class="muted small">${sh === null ? esc(t("blk_not_assessed")) : `${esc(t("blk_pass"))} ${k.pass || 0} · ${esc(t("blk_partial"))} ${k.partial || 0} · ${esc(t("blk_fail"))} ${k.fail || 0}`}</div>
          <div class="bd-act">${bad ? `<button class="link" data-pfail="${esc(c)}">${esc(t("blk_show_hosts", { n: bad }))}</button>` : ""}${src.checks ? `${bad ? " · " : ""}<a href="${esc(src.checks)}" rel="noopener">${esc(t("src_rule"))}</a>` : ""}</div></div>`; }).join("");
      let ev = {};
      try { ev = (await data.evidence(d.key)).hosts || {}; } catch { /* no evidence file */ }
      const bad = rated.filter((h) => ((ev[h.host] || {}).chk || []).some((c) => b.checks.includes(c[0]) && (c[1] === "fail" || c[1] === "partial")));
      // «Certificate and CA»: the certification authorities issuing the certificates of the hosts, each leading to its page
      const caCard = ([name, c, n]) => { const id = provId.get(name);
        return `<div class="bd-card"><b>${id ? `<a href="${provHref(id, "ca")}">${esc(name)}</a>` : esc(name)}</b> ${cc(c)}
          ${n ? `<div class="muted small">${esc(t("blk_n_hosts", { n }))}</div>` : ""}${id ? `<div class="bd-act"><a href="${provHref(id, "ca")}">${esc(t("blk_provider_page"))}</a></div>` : ""}</div>`; };
      const caSec = key === "net.cert" && (stack.ca || []).length ? sec(t("blk_sec_ca"), `<div class="bd-cards" data-ca-list>${stack.ca.map(caCard).join("")}</div>
          ${(stack.root || []).length ? `<p class="muted small">${esc(t("blk_ca_roots"))}: ${stack.root.map(([o, n]) => `${esc(o)} ${esc(t("blk_n_hosts", { n }))}`).join(" · ")}</p>` : ""}
          <p class="muted small">${esc(t("blk_ca_note"))}</p>`, "bdca") : "";
      parts = sec(t("blk_sec_checks"), `<div class="bd-cards">${cards}</div>`) + caSec
        + sec(t("blk_sec_ev"), `<p class="muted small" id="bdnote">${esc(t("blk_hosts", { n: bad.length }))}</p>${bad.length
          ? `<table class="hosts"><tbody id="bdrows">${hostRows(bad.slice(0, 50))}</tbody></table>${bad.length > 50 ? `<p class="muted small">${esc(t("src_first", { n: 50 }))}</p>` : ""}`
          : `<p>${esc(t("blk_all_ok"))}</p><table class="hosts"><tbody id="bdrows"></tbody></table>`}`, "bdhosts");
    } else if (b.mail) {
      desc = t("blk_desc_mail");
      how = t("blk_how_mail", { v: val === null ? "–" : fmt(val), n: v.n || 0 });
      const cards = ((d.mail || {}).detail || []).map((x) => `<div class="bd-card"><b>${esc(x.domain)}</b>${x.overall !== null && x.overall !== undefined ? ` <span class="muted small">${dot(light(x.overall, cfg))} ${fmt(x.overall)}</span>` : ""}
        <table class="bd-list"><tbody>${x.checks.map((c) => `<tr><td>${statusDot(c.status)} ${esc(checkName(c.check))}</td>
          <td class="mono small">${esc((c.value || "").length > 60 ? c.value.slice(0, 58) + "…" : c.value || "")}</td>
          <td>${c.src ? `<a href="${esc(c.src)}" rel="noopener noreferrer">${esc(t("ev_check"))}</a>` : ""}</td></tr>`).join("")}</tbody></table></div>`).join("");
      parts = sec(t("blk_sec_mail"), cards ? `<div class="bd-cards wide">${cards}</div>` : "<p>–</p>")
        + (src.mail ? `<p class="muted small"><a href="${esc(src.mail)}" rel="noopener">${esc(t("src_rule"))}</a></p>` : "");
    } else if (b.deps === "apps") {
      desc = t("blk_desc_apps");
      how = t("blk_how_count");
      parts = sec(t("blk_sec_apps"), `<div class="bd-cards">${Object.entries(dep.apps || {}).sort((a, c) => c[1] - a[1]).map(([a, n]) => `<div class="bd-card"><b>${esc(APPS[a] || a)}</b><div class="bd-num">${n}</div></div>`).join("") || "<p>–</p>"}</div>`);
    } else if (b.deps) {
      const part = b.deps, list = dep[part] || [];
      desc = t(part === "cloud" ? "blk_desc_cloud" : "blk_desc_deps");
      how = !v.n ? "" : t(part === "cloud" ? "blk_how_cloud" : "blk_how_share", { v: val === null ? "–" : fmt(val), n: v.n || 0 });
      const cards = list.map((x) => {
        const via = (dep.via || []).find((y) => y.part === part && y.name === x[0]);
        const id = via ? via.provider : provId.get(x[0]);
        const ev = via ? via.ev.map(([k, where, what]) => { const u = verify(k, where);
          return `<li><span class="muted">${esc(PROOF[k] || k)}</span> <span class="mono">${esc(where)}</span> → <span class="mono">${esc(what)}</span>${u ? ` · <a href="${esc(u)}" rel="noopener noreferrer">${esc(t("ev_check"))}</a>` : ""}</li>`; }).join("") : "";
        return `<div class="bd-card"><b>${id ? `<a href="${provHref(id, part)}">${esc(x[0])}</a>` : esc(x[0])}</b> ${cc(x[1])}
          ${part === "cloud" && x[2] ? `<div class="muted small">${esc(t("blk_n_hosts", { n: x[2] }))}</div>` : ""}
          ${ev ? `<div class="muted small">${esc(t("blk_recognised"))}</div><ul class="bd-ev">${ev}</ul>` : part === "cloud" ? `<div class="muted small">${esc(t("blk_cloud_ev"))}</div>` : ""}
          ${id ? `<div class="bd-act"><a href="${provHref(id, part)}">${esc(t("blk_provider_page"))}</a></div>` : ""}</div>`;
      }).join("");
      parts = sec(t("blk_sec_prov"), cards ? `<div class="bd-cards">${cards}</div>` : `<p class="muted">${esc(t("blk_none_found"))}</p>`)
        + (part === "cloud" && rated.length ? sec(t("blk_cloud_hosts"), `<table class="hosts"><tbody id="bdrows">${hostRows(rated.slice(0, 50))}</tbody></table>`, "bdhosts") : "");
    }
    return `<div class="bd-head"><div><div class="kind">${esc(t("blk_kind"))} · ${esc((LAYERS[lid] || {}).name || lid)}</div><h2>${esc(BLOCKS[key] || key)}</h2>
        ${BLOCK_WHAT[key] ? `<p class="sub">${esc(BLOCK_WHAT[key])}</p>` : ""}</div>
      <div class="bd-val">${val === null ? `<span class="muted">${esc(stateText(v, bu))}</span>` : `${dot(light(val, cfg))} <b>${fmt(val)}</b>${bb ? `<div class="muted small">${bestLabel(bb)} ${fmt(bestVal(bb))}</div>` : ""}`}</div>
      <button class="link" data-blkclose aria-label="${esc(t("blk_close"))}">✕</button></div>
      ${desc ? sec(t("blk_sec_what"), `<p>${esc(desc)}</p>`) : ""}${how ? sec(t("blk_sec_how"), `<p>${esc(how)}</p>`) : ""}${useSec}${parts}
      <p class="bd-foot muted small"><a href="#/baustein/${encodeURIComponent(key)}">${esc(t("blk_block_page"))}</a>${src.aggregation ? ` · <a href="${esc(src.aggregation)}" rel="noopener">${esc(t("src_agg"))}</a>` : ""}
        · <button class="link" data-export="svg" title="${esc(t("blk_export_title"))}">${esc(t("blk_export"))}</button> · <button class="link" data-export="png" title="${esc(t("blk_export_title"))}">${esc(t("blk_export_png"))}</button></p>`;
  };

  // award notices of simap.ch (docs/DATA_CONTRACT.md 2.27.0, AW-1 to AW-7)
  const awardsHtml = await aw.entitySection(d.awards, meta, uidSet, d.key);
  el.innerHTML = head + verdict + trend.render(hist, cfg) +
    `<section><h2>${esc(t("blocks_h"))}</h2><p class="sub">${esc(t("blocks_sub"))}</p><div class="model compact">${layers}</div></section>
     <section id="blkdetail" class="blkdetail" hidden></section>
     <section><h2>${esc(t("mx_title"))}</h2><p class="sub">${esc(t("mx_sub"))}</p>${matrix}</section>
     <div class="two"><section><h2>${esc(t("next_steps"))}</h2>${steps}</section>
     <section><h2>${esc(t("areas"))}</h2>${cats || "<p>–</p>"}${calc}<h2 id="depsec">${esc(t("deps_title"))}</h2>${deps}${usesTbl}</section></div>
     ${orgSection(d, dir, (id) => provHref(id, ""), uidSet)}
     ${mailTbl}${partsTbl}${procHtml}
     <section id="hostsec"><h2>${esc(t("weakest"))}</h2><p id="hostnote" class="small" hidden></p>${hostList}</section>
     ${d.ct_history ? `<section id="ctsec"><h2>${esc(t("ct_hist_title"))}</h2><p class="sub">${esc(t("ct_hist_sub"))}</p>
       <p><button class="link" id="ctload" aria-expanded="false">${esc(t("ct_hist_load"))}</button> · ${evid.ctAttr()}</p><div id="ctbody"></div></section>` : ""}
     ${awardsHtml}`;

  evid.wire(el, d.key, kos, counted);
  // hostname history (cthistory/<level>-<id>.json, data contract 2.13.0): loaded on request
  const ctb = el.querySelector("#ctload");
  if (ctb) ctb.addEventListener("click", async () => {
    const body = el.querySelector("#ctbody");
    if (ctb.getAttribute("aria-expanded") === "true") { body.innerHTML = ""; ctb.setAttribute("aria-expanded", "false"); return; }
    ctb.setAttribute("aria-expanded", "true");
    body.innerHTML = `<p class="muted">${esc(t("loading"))}</p>`;
    let h = null;
    try { h = await data.cthistory(d.ct_history); } catch { /* no history file */ }
    body.innerHTML = historyView(h);
  });
  const hq = el.querySelector("#hostq");
  if (hq) hq.addEventListener("input", () => {
    const v = hq.value.trim().toLowerCase();
    const tb = el.querySelector("#hostrows");
    tb.innerHTML = hostRows(v ? rated.filter((h) => h.host.includes(v)).slice(0, 50) : rated.slice(0, 10));
    evid.wire(tb, d.key, kos, counted);
  });
  // a next step opens the hosts that do not (fully) meet its check, from the evidence file
  const showFailing = async (ids) => {
    const note = el.querySelector("#hostnote"), tb = el.querySelector("#hostrows");
    if (!tb) return null;
    let ev = {};
    try { ev = (await data.evidence(d.key)).hosts || {}; } catch { /* no evidence file */ }
    const bad = rated.filter((h) => ((ev[h.host] || {}).chk || []).some((c) => ids.includes(c[0]) && (c[1] === "fail" || c[1] === "partial")));
    tb.innerHTML = hostRows(bad.slice(0, 100));
    evid.wire(tb, d.key, kos, counted);
    note.hidden = false;
    note.innerHTML = `${esc(t("src_filtered", { c: ids.map(checkName).join(", "), n: bad.length }))}${bad.length > 100 ? " " + esc(t("src_first", { n: 100 })) : ""} · <button class="link" id="hostreset">${esc(t("src_reset"))}</button>`;
    note.querySelector("#hostreset").addEventListener("click", () => { tb.innerHTML = hostRows(rated.slice(0, 10)); evid.wire(tb, d.key, kos, counted); note.hidden = true; replaceRoute(here()); });
    return el.querySelector("#hostsec");
  };
  el.querySelectorAll("[data-fail]").forEach((b) => b.addEventListener("click", async () => {
    const ids = b.dataset.fail.split(",").filter(Boolean);
    if (!ids.length || !el.querySelector("#hostrows")) return;
    pushRoute(here({ fail: ids.join(",") }));
    reveal(await showFailing(ids));
  }));
  // sections of this page reached from a cell or a step (mail values per domain)
  const SECTIONS = ["mailsrc", "depsec", "hostsec", "ctsec", "awardsec"];
  el.querySelectorAll("[data-jump]").forEach((a) => a.addEventListener("click", (ev) => {
    ev.preventDefault();
    const sec = el.querySelector("#" + a.dataset.jump);
    if (!sec) return;
    pushRoute(here({ to: a.dataset.jump }));
    reveal(sec);
  }));
  const panel = el.querySelector("#blkdetail");
  // detail of a building block below the layer model; fail: the hosts of one of its checks only
  const showBlock = async (x, fail) => {
    el.querySelectorAll("[data-blk].on").forEach((y) => { y.classList.remove("on"); y.setAttribute("aria-expanded", "false"); });
    x.classList.add("on");
    x.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    panel.innerHTML = `<p class="muted">${esc(t("loading"))}</p>`;
    panel.innerHTML = await blockDetail(x.dataset.blk);
    evid.wire(panel, d.key, kos, counted);
    panel.querySelectorAll("[data-export]").forEach((btn) => btn.addEventListener("click", () => {
      exp.run(btn.dataset.export, exportOf(x.dataset.blk), d.key, x.dataset.blk).catch(() => { btn.textContent = t("blk_export_fail"); });
    }));
    panel.querySelector("[data-blkclose]").addEventListener("click", () => {
      panel.hidden = true; x.classList.remove("on"); x.setAttribute("aria-expanded", "false");
      replaceRoute(here());
      x.focus();
    });
    const failIn = async (c) => {
      const tb = panel.querySelector("#bdrows"), note = panel.querySelector("#bdnote");
      if (!tb) return null;
      let ev = {};
      try { ev = (await data.evidence(d.key)).hosts || {}; } catch { /* no evidence file */ }
      const bad = rated.filter((h) => ((ev[h.host] || {}).chk || []).some((k) => k[0] === c && (k[1] === "fail" || k[1] === "partial")));
      tb.innerHTML = hostRows(bad.slice(0, 50));
      evid.wire(tb, d.key, kos, counted);
      if (note) note.textContent = t("src_filtered", { c: checkName(c), n: bad.length });
      return panel.querySelector("#bdhosts");
    };
    panel.querySelectorAll("[data-pfail]").forEach((btn) => btn.addEventListener("click", async () => {
      pushRoute(here({ blk: x.dataset.blk, fail: btn.dataset.pfail }));
      reveal(await failIn(btn.dataset.pfail));
    }));
    return fail && panel.querySelector(`[data-pfail="${CSS.escape(fail)}"]`) ? failIn(fail) : panel;
  };
  el.querySelectorAll("[data-blk]").forEach((x) => x.addEventListener("click", async () => {
    pushRoute(here({ blk: x.dataset.blk }));
    reveal(await showBlock(x));
  }));
  el.querySelectorAll('div[role="button"]').forEach((x) => x.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); x.click(); } }));
  el.querySelector("[data-home]").addEventListener("click", (ev) => {
    const k = ev.currentTarget.dataset.home;
    store.set(HOME_KEY, store.get(HOME_KEY) === k ? null : k);
    render(el, params, role);
  });
  // the item the address names (drill-down target): a building block (?blk=, with ?fail= the hosts of one of its
  // checks), the hosts failing checks (?fail=) or a section (?to=); the router brings it into view
  const blkEl = params.blk && [...el.querySelectorAll("[data-blk]")].find((x) => x.dataset.blk === params.blk);
  if (blkEl) return showBlock(blkEl, params.fail);
  if (params.fail) return showFailing(params.fail.split(",").filter(Boolean));
  if (SECTIONS.includes(params.to)) return el.querySelector("#" + params.to);
  return null;
}
