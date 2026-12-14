// Monthly report of one entity (#/org/<key>/bericht, ?m=YYYY-MM for an earlier month):
// the value and its categories against the month before, the checks that changed,
// the comparison with the best of the level and, for the current month, the next
// steps. Printable (the browser saves it as PDF); the RSS feed of the entity lists
// the same months. Everything from the entity file, its history and benchmarks.
import * as data from "../data.js";
import { LEVEL_ONE, LEVEL_DAT, CATS, LIGHT_WORD, checkName, checkText, monthName, t } from "../text.js";
import { esc, fmt, light, dot } from "../ui.js";
import { sourceNote } from "./trend.js";

const date = (d) => (d || "").split("-").reverse().map(Number).join(".");
const delta = (a, b) => (a === null || a === undefined || b === null || b === undefined ? null : Math.round((a - b) * 10) / 10);
const signed = (x) => (x === null ? "–" : (x > 0 ? "+" : "") + fmt(x));
const share = (k) => {
  if (!k) return null;
  const n = k.assessed ?? (k.pass || 0) + (k.partial || 0) + (k.fail || 0);
  return n ? (100 * ((k.pass || 0) + 0.5 * (k.partial || 0))) / n : null;
};

export async function render(el, params, role) {
  let d;
  try {
    d = await data.entity(params.key);
  } catch {
    el.innerHTML = `<section class="lead"><h1>${esc(t("not_found"))}</h1><p>${esc(params.key || "")}</p></section>`;
    return;
  }
  const [meta, bm, hist] = await Promise.all([data.meta(), data.benchmarks(), data.history(d.key).catch(() => ({ points: [] }))]);
  const cfg = meta.cfg, B = bm[d.kind] || {};
  const pts = hist.points || [];
  // a requested month without a point shows a message, never another month (private #355)
  const i = params.m ? pts.findIndex((p) => p.month === params.m) : pts.length - 1;
  const unknown = !!params.m && i < 0;
  const asked = unknown ? (/^\d{4}-(0[1-9]|1[0-2])$/.test(params.m) ? monthName(params.m) : params.m) : "";
  const cur = i >= 0 ? pts[i] : null, prev = i > 0 ? pts[i - 1] : null;
  const latest = !pts.length || i === pts.length - 1;
  // benchmarks.json holds the benchmarks of the current publication only (meta.json data_generated);
  // an archived month is compared with them and says so
  const bmDate = date((meta.data_generated || "").slice(0, 10));
  const best = (b) => (!b ? null : b.mode === "top" ? b.mean : b.value);
  const bestLabel = (b) => (!b ? "" : b.mode === "top" ? t("best_top", { p: Math.round(b.share * 100) }) : t("best_one"));
  const slug = d.key.replace(":", "-");
  // addressee per level: docs/adr/ADR-027.md of the private repository, P-07 (provisional)
  const addr = ["federal", "office", "canton", "municipality", "organisation", "education"].includes(d.kind) ? t(`rep_addr_${d.kind}`) : "";

  const months = pts.length > 1 || (unknown && pts.length) ? `<label class="noprint">${esc(t("rep_month"))}
      <select id="repm">${unknown ? `<option value="" selected disabled>${esc(t("rep_choose"))}</option>` : ""}${pts.map((p, n) => `<option value="${esc(p.month)}"${n === i ? " selected" : ""}>${esc(monthName(p.month))}</option>`).join("")}</select></label>` : "";
  const head = `<section class="lead org report">
    <div class="kind">${esc(t("rep_title"))} · ${esc(LEVEL_ONE[d.kind] || d.kind)}${d.canton ? " · " + esc(d.canton) : ""}</div>
    <h1>${esc(d.name)}</h1>
    ${unknown ? "" : `<p class="sub">${esc(cur ? t("rep_as_of", { m: monthName(cur.month), d: date(cur.run) }) : t("no_data_yet"))}</p>`}
    ${addr ? `<p class="sub">${esc(t("rep_addr"))}: ${esc(addr)}</p>` : ""}
    <p class="noprint"><button class="home" id="repprint">${esc(t("rep_print"))}</button>
      <a href="data/rss/${esc(slug)}.xml">${esc(t("rep_rss"))}</a> · <a href="#/org/${encodeURIComponent(d.key)}">${esc(t("rep_to_org"))}</a> ${months}</p>
  </section>`;

  if (!cur) {
    el.innerHTML = head + (unknown ? `<p class="notice" data-rep-missing>${esc(t("rep_no_month", { m: asked }))}</p>` : `<p class="muted">${esc(t("no_data_yet"))}</p>`);
    bindPrint(el);
    bindMonth(el, d.key);
    return;
  }

  // value and categories against the month before and the best of the level
  const row = (label, now, before, b) => `<tr><th>${esc(label)}</th>
    <td>${now === null || now === undefined ? esc(fmt(null)) : `${dot(light(now, cfg))} <b>${fmt(now)}</b>`}</td>
    ${prev ? `<td>${esc(fmt(before))}</td><td>${signed(delta(now, before))}</td>` : ""}
    <td>${b ? `${fmt(best(b))} <span class="muted small">${esc(bestLabel(b))}</span>` : "–"}</td></tr>`;
  const runHead = (p) => `${esc(monthName(p.month))}<br><span class="muted small">${esc(date(p.run))}</span>`;
  // both runs, their dates and host counts next to the change; «first assessment» without a previous point
  const hostsOf = (p) => (p.hosts ?? "–");
  const basis = prev
    ? `<p class="sub" data-rep-basis>${esc(t("rep_change_basis", { m0: monthName(prev.month), d0: date(prev.run), n0: hostsOf(prev), m1: monthName(cur.month), d1: date(cur.run), n1: hostsOf(cur) }))}</p>`
      + (prev.hosts !== cur.hosts ? `<p class="notice small" data-rep-hosts>${esc(t("rep_hosts_differ", { n0: hostsOf(prev), n1: hostsOf(cur) }))}</p>` : "")
      + sourceNote(cur)
    : `<p class="sub" data-rep-basis>${esc(t("rep_first_assessment"))} ${esc(t("rep_hosts", { n: hostsOf(cur) }))} · ${esc(date(cur.run))}</p>`;
  const bmNote = `<p class="muted small" data-rep-bm>${esc(latest ? t("rep_bm_ref", { d: bmDate }) : t("rep_bm_archived", { d: bmDate, m: monthName(cur.month) }))}</p>`;
  const values = `${basis}<table class="deps rep"><thead><tr><th></th><td>${runHead(cur)}</td>${prev ? `<td>${runHead(prev)}</td><td>${esc(t("rep_delta"))}</td>` : ""}<td>${esc(t("rep_best_cur", { lv: LEVEL_DAT[d.kind] }))}</td></tr></thead><tbody>
    ${row(t("overall"), cur.overall, prev && prev.overall, B.overall)}
    ${Object.entries(cur.categories || {}).map(([c, v]) => row(CATS[c] || c, v, prev && (prev.categories || {})[c], B["cat:" + c])).join("")}
    ${row(t("mail"), cur.mail, prev && prev.mail, null)}</tbody></table>
    <p class="muted small">${esc(t("rep_hosts", { n: cur.hosts ?? "–" }))}${cur.knockouts ? " · " + esc(t("with_ko", { n: cur.knockouts })) : ""}${cur.overall !== null && cur.overall !== undefined ? " · " + esc(LIGHT_WORD[light(cur.overall, cfg)]) : ""}</p>${bmNote}`;

  // checks that moved by at least one point
  let changes, moved = [];
  if (!prev) changes = `<p class="muted">${esc(t("rep_first"))}</p>`;
  else {
    moved = Object.keys({ ...(cur.checks || {}), ...(prev.checks || {}) })
      .map((c) => [c, delta((cur.checks || {})[c], (prev.checks || {})[c]), (cur.checks || {})[c]])
      .filter(([, x]) => x !== null && Math.abs(x) >= 1).sort((a, b) => b[1] - a[1]);
    const list = (arr) => `<ul class="plain">${arr.map(([c, x, v]) => `<li>${dot(light(v, cfg))} ${esc(checkName(c))}: ${fmt(v)} % <span class="muted">(${signed(x)})</span></li>`).join("")}</ul>`;
    const up = moved.filter(([, x]) => x > 0), down = moved.filter(([, x]) => x < 0).reverse();
    changes = moved.length ? `<div class="two"><div><h3>${esc(t("rep_better"))}</h3>${up.length ? list(up) : "<p>–</p>"}</div>
        <div><h3>${esc(t("rep_worse"))}</h3>${down.length ? list(down) : "<p>–</p>"}</div></div>`
      : `<p>${esc(t("rep_nochange"))}</p>`;
  }

  // next steps: the weakest checks of the current month (as on the organisation page)
  let steps = `<p class="muted">${esc(t("rep_next_old"))}</p>`, all = [];
  if (latest) {
    const p = d.posture || {};
    all = [...Object.entries(p.checks || {}), ...Object.entries((d.mail || {}).checks || {})]
      .map(([id, k]) => [id, share(k)]).filter(([, v]) => v !== null && v < (cfg.green || 80)).sort((a, b) => a[1] - b[1]).slice(0, 4);
    steps = all.length ? `<ol class="steps">${all.map(([id, v]) => {
      const bb = B["chk:" + id];
      return `<li><div class="st">${dot(light(v, cfg))} <b>${esc(checkName(id))}</b> <span class="muted">${fmt(v)} %${bb ? ` · ${bestLabel(bb)}: ${fmt(best(bb))} %` : ""}</span></div><p>${esc(checkText(id, role))}</p></li>`;
    }).join("")}</ol>` : `<p>${esc(t("none_below", { g: cfg.green || 80 }))}</p>`;
  }

  // one-page summary (private #366): period with both dates, value and change, coverage, the largest
  // movement of a check, one action (current month only) and the source
  const big = moved.slice().sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  const summary = `<section class="repsum" data-rep-summary><h2>${esc(t("rep_sum_title"))}</h2><ul class="plain">
      <li>${esc(prev ? t("rep_sum_period", { m0: monthName(prev.month), d0: date(prev.run), m1: monthName(cur.month), d1: date(cur.run) }) : t("rep_sum_first", { m1: monthName(cur.month), d1: date(cur.run) }))}</li>
      <li>${cur.overall === null || cur.overall === undefined ? esc(t("rep_sum_value1", { v: fmt(null) })) : `${dot(light(cur.overall, cfg))} ${esc(prev ? t("rep_sum_value", { v: fmt(cur.overall), x: signed(delta(cur.overall, prev.overall)) }) : t("rep_sum_value1", { v: fmt(cur.overall) }))}`}</li>
      <li data-rep-sum-cov>${esc(prev ? t("rep_sum_cov", { n0: hostsOf(prev), n1: hostsOf(cur) }) : t("rep_hosts", { n: hostsOf(cur) }))}${prev && prev.hosts !== cur.hosts ? ` · ${esc(t("rep_hosts_differ", { n0: hostsOf(prev), n1: hostsOf(cur) }))}` : ""}</li>
      ${prev ? `<li>${esc(big ? t("rep_sum_move", { c: checkName(big[0]), x: signed(big[1]), v: fmt(big[2]) }) : t("rep_nochange"))}</li>` : ""}
      <li data-rep-sum-action>${esc(latest ? (all.length ? t("rep_sum_action", { c: checkName(all[0][0]), v: fmt(all[0][1]) }) : t("none_below", { g: cfg.green || 80 })) : t("rep_next_old"))}</li>
      <li class="small">${esc(t("rep_sum_src", { d: date(cur.run) }))} <a href="#/grundlagen">${esc(t("nav_basics"))}</a></li></ul></section>`;
  el.innerHTML = head + summary +
    `<section><h2>${esc(t("rep_values"))}</h2>${values}</section>
     <section><h2>${esc(t("rep_changes"))}</h2>${changes}</section>
     <section><h2>${esc(t("next_steps"))}</h2>${steps}</section>
     <section class="note"><p class="small">${esc(t("rep_basis", { d: date(cur.run), lv: LEVEL_DAT[d.kind] }))}
       <a href="#/grundlagen">${esc(t("nav_basics"))}</a></p></section>`;
  bindPrint(el);
  bindMonth(el, d.key);
}

function bindMonth(el, key) {
  const sel = el.querySelector("#repm");
  if (sel) sel.addEventListener("change", () => { if (sel.value) location.hash = `#/org/${encodeURIComponent(key)}/bericht?m=${sel.value}`; });
}

// print control without an inline handler (Content Security Policy: script-src 'self')
function bindPrint(el) {
  const b = el.querySelector("#repprint");
  if (b) b.addEventListener("click", () => window.print());
}
