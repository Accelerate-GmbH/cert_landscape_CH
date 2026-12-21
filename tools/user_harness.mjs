// Plays the user stories of docs/PRODUCT.md as journeys through /v2, each from
// the position of a user group (role lay or tech, language, home organisation),
// and reports which automated journeys pass, where a journey breaks, and what
// to improve from that group's view. A passed journey shows that its asserted
// outcomes are observable on the site; it does not establish that the story is
// served: stories with an interview item (comprehension checks) remain open until
// the interview is performed. Run by hand or on a schedule.
//
//   node tools/user_harness.mjs <folder with v2/ | https://…/> [report.md]
//
// A folder is the same as for check_site.mjs (v2/ with the app and its data,
// v2/map-ch.json for the map) and is served locally; a URL is the published
// site (…/cert_landscape_CH/). Nothing else is fetched.
//
// Checks per journey, besides the steps: page errors; clicks against the
// group's max_clicks; for lay groups, check codes (e.g. sov.ca) or text keys
// (e.g. blk_how_mail) visible on the last page; load time of the last page;
// load time after each click (reported per journey and summarised, no limit).
// A journey also breaks on any request to an origin other than the site's
// (project rule: no requests to third parties when a page is opened; BL-015).
// Exit code 1 when a journey of today's site breaks; targets of the proposal
// (target = true) do not fail the run.
//
// Drill-down context (Daniel Saeuberli, 14.12.2026: a drill-down stays in the
// context of the navigation): context steps assert, after a click, that the
// address names the clicked item («route»), that an element starts inside the
// viewport below the sticky header («inview»), that the keyboard focus is on or
// in an element («focus»), and, after «back», that the browser restores the
// address and the scroll position of the moment of the click («restored»).
// A failed context step marks the outcome as not shown and is named in the
// report; it does not stop the journey.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ARG = process.argv[2] || path.join(ROOT, "pub");
const OUT = process.argv[3];
const { personas, journeys, ignore } = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/user_journeys.json"), "utf8"));
const pw = createRequire(import.meta.url)("playwright");
// browser set (private repository: docs/REQUIREMENTS.md REQ-Q-017, decision of 21.12.2026, #206; ADR-027 P-19):
// HARNESS_BROWSER chromium | firefox | webkit; HARNESS_DEVICE a Playwright device name (mobile variant),
// e.g. HARNESS_BROWSER=webkit HARNESS_DEVICE="iPhone 13"
const ENGINE = process.env.HARNESS_BROWSER || "chromium";
const DEVICE = process.env.HARNESS_DEVICE ? pw.devices[process.env.HARNESS_DEVICE] : null;
if (!pw[ENGINE] || (process.env.HARNESS_DEVICE && !DEVICE)) { console.error(`unknown browser or device: ${ENGINE} ${process.env.HARNESS_DEVICE || ""}`); process.exit(2); }

let server = null, BASE;
if (/^https?:\/\//.test(ARG)) {
  BASE = ARG.replace(/\/?$/, "/") + "v2/";
} else {
  const SITE = path.resolve(ARG);
  const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".xml": "application/xml" };
  server = http.createServer((req, res) => {
    const p = path.join(SITE, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
    if (!p.startsWith(SITE) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => server.listen(0, r));
  BASE = `http://localhost:${server.address().port}/v2/`;
}

const ORIGIN = new URL(BASE).origin;
const CODE = /\b(own|sov|sec|prv|mail)\.[a-z0-9]+\b/g;
const KEY = /(?<![.\w])[a-z]{2,8}_[a-z]{2,}(?:_[a-z]+)*\b/g;
const browser = await pw[ENGINE].launch();
const ENGINE_LABEL = `${ENGINE} ${browser.version()}${process.env.HARNESS_DEVICE ? ", device " + process.env.HARNESS_DEVICE : ""}`;
const results = [];
// HARNESS_ONLY: a regular expression on journey ids; only those journeys are played (partial run)
const ONLY = process.env.HARNESS_ONLY ? new RegExp(process.env.HARNESS_ONLY) : null;
for (const j of journeys.filter((x) => !ONLY || ONLY.test(x.id))) {
  const who = personas[j.persona] || {};
  const ctx = await browser.newContext({ ...(DEVICE || { viewport: { width: 1200, height: 900 } }), locale: who.lang === "de" ? "de-CH" : `${who.lang}-CH` });
  await ctx.addInitScript(([role, lang, home]) => {
    try { localStorage.setItem("tp.role", role); localStorage.setItem("tp.lang", lang); if (home) localStorage.setItem("tp.home", home); } catch { /* storage blocked */ }
    // address and scroll position at the moment of the last click (reference of the step «restored»)
    document.addEventListener("click", () => { window.__drill = { hash: location.hash, y: Math.round(window.scrollY) }; }, true);
  }, [who.role || "lay", who.lang || "de", who.home || ""]);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const foreign = [];
  page.on("request", (r) => {
    const u = r.url();
    if (/^(data|blob|about):/.test(u)) return;
    if (new URL(u).origin !== ORIGIN) foreign.push(u);
  });
  let failed = null, clicks = 0, loadMs = 0;
  // load time after each click, in ms (baseline of docs/adr/ADR-027.md P-20, decision of 21.12.2026, private #206;
  // recorded for three months, no limit until the limits are set)
  const clickMs = [];
  // outcome steps (BL-026): {"outcome": selector, "match": regular expression on its text}; they assert the
  // story outcome and are reported apart from reachability (the other steps). Variants (private #356):
  // "count": n, exactly n elements match the selector; "absent": true, no element matches it (negative control)
  let outcome = null, mark = null;
  const ctxFail = [], outFail = [];
  const ctxStep = async (s) => {
    if (s.route !== undefined) {
      const h = decodeURIComponent(await page.evaluate(() => location.hash));
      return new RegExp(s.route).test(h) ? null : `route ${h} does not match ${s.route}`;
    }
    if (s.inview) {
      return page.evaluate((sel) => {
        const el = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length);
        if (!el) return `inview ${sel}: not shown`;
        const r = el.getBoundingClientRect(), hb = Math.max(0, (document.querySelector("header.top") || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom);
        return r.top >= hb - 4 && r.top <= window.innerHeight - 24 ? null : `inview ${sel}: top ${Math.round(r.top)} outside ${Math.round(hb)} to ${window.innerHeight - 24}`;
      }, s.inview);
    }
    if (s.focus) {
      return page.evaluate((sel) => (document.activeElement && document.activeElement.closest(sel) ? null
        : `focus ${sel}: focus on ${document.activeElement ? document.activeElement.tagName.toLowerCase() + (document.activeElement.id ? "#" + document.activeElement.id : "") : "none"}`), s.focus);
    }
    if (s.restored) {
      if (!mark) return "restored: no click recorded";
      const now = await page.evaluate(() => ({ hash: location.hash, y: Math.round(window.scrollY) }));
      if (now.hash !== mark.hash) return `restored: address ${decodeURIComponent(now.hash)}, expected ${decodeURIComponent(mark.hash)}`;
      return Math.abs(now.y - mark.y) <= 3 ? null : `restored: scroll ${now.y}, expected ${mark.y}`;
    }
    return null;
  };
  for (const [i, s] of j.steps.entries()) {
    if (s.route !== undefined || s.inview || s.focus || s.restored) {
      const miss = await ctxStep(s).catch((e) => `${JSON.stringify(s)}: ${e.message}`);
      if (miss) { ctxFail.push(`step ${i + 1} ${miss}`); outcome = false; } else if (outcome !== false) outcome = true;
      continue;
    }
    if (s.outcome) {
      try {
        if (s.absent) {
          if (await page.locator(s.outcome).count()) throw new Error("present");
        } else {
          const el = page.locator(s.outcome).first();
          await el.waitFor({ state: "visible", timeout: 3000 });
          // the options of a <select> are its text (Firefox gives a select no innerText; Chromium and WebKit
          // give the option texts, one per line)
          if (s.match && !new RegExp(s.match).test(await el.evaluate((n) => (n.tagName === "SELECT" ? [...n.options].map((o) => o.text).join("\n") : n.innerText)))) throw new Error("no match");
          if (s.count !== undefined && (await page.locator(s.outcome).count()) !== s.count) throw new Error("count");
        }
        if (outcome !== false) outcome = true;
      } catch (e) { outcome = false; outFail.push(`step ${i + 1} ${s.outcome} (${String(e.message).split("\n")[0].slice(0, 60)})`); }
      continue;
    }
    try {
      if (s.go) { const t0 = Date.now(); await page.goto(BASE + s.go); await page.waitForLoadState("networkidle"); loadMs = Date.now() - t0; }
      else if (s.fill) { await page.fill(s.fill[0], s.fill[1]); await page.waitForTimeout(700); }
      else if (s.click) { clicks++; const t0 = Date.now(); await page.locator(s.click).first().click({ timeout: 3000 }); await page.waitForLoadState("networkidle"); await page.waitForTimeout(300); loadMs = Date.now() - t0; clickMs.push(loadMs);
        mark = await page.evaluate(() => window.__drill || null); }
      // the browser's back button (drill-down context): the previous address with its scroll position
      else if (s.back) { await page.goBack({ waitUntil: "commit" }).catch(() => null); await page.waitForLoadState("networkidle"); await page.waitForTimeout(400); }
      // scrolls the page so that the selector is at the vertical centre (a position the step «restored» can check)
      else if (s.scroll) { await page.locator(s.scroll).first().evaluate((el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(250); }
      else if (s.expect) { await page.locator(s.expect).first().waitFor({ state: "visible", timeout: 3000 }); }
      else if (s.text) { await page.locator("main").getByText(s.text, { exact: false }).first().waitFor({ timeout: 3000 }); }
      // download step (private #310): click the selector, wait for a download, and match its content against
      // each regular expression of «match»; «{asof}» in an expression stands for the date of the data shown
      // in the footer (#asof). HARNESS_DOWNLOADS, where set, names a folder that keeps a copy of each download.
      else if (s.download) {
        clicks++;
        const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 5000 }), page.locator(s.download).first().click({ timeout: 3000 })]);
        const body = fs.readFileSync(await dl.path(), "utf8");
        if (process.env.HARNESS_DOWNLOADS) await dl.saveAs(path.join(process.env.HARNESS_DOWNLOADS, dl.suggestedFilename()));
        const asof = ((await page.locator("#asof").textContent()) || "").trim();
        const quote = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const miss = (s.match || []).filter((m) => (m.includes("{asof}") && !asof) || !new RegExp(m.replaceAll("{asof}", quote(asof))).test(body));
        if (miss.length) { outcome = false; failed = { step: i + 1, what: `download ${dl.suggestedFilename()} lacks ${miss.join(", ")}` }; break; }
        if (outcome !== false) outcome = true;
      }
    } catch {
      failed = { step: i + 1, what: JSON.stringify(s) };
      break;
    }
  }
  if (foreign.length && !failed) failed = { step: 0, what: `request to another origin: ${foreign[0]}` };
  // the group's view of the last page
  const text = await page.locator("main").innerText().catch(() => "");
  const codes = [...new Set(text.match(CODE) || [])];
  const skip = (k) => (ignore?.tokens || []).some((x) => k.startsWith(x));
  const keys = [...new Set((text.match(KEY) || []).filter((k) => !skip(k)))];
  const hints = [];
  if (failed && j.target && j.proposal) hints.push(`Implement the proposal: ${j.proposal}`);
  if (foreign.length) hints.push(`Requests to other origins (${foreign.length}): ${[...new Set(foreign.map((u) => new URL(u).origin))].join(", ")}; serve them from the site.`);
  else if (failed && !j.target) hints.push(`Journey breaks at step ${failed.step}; check the view or the selector.`);
  if (errors.length) hints.push(`Fix the browser error: ${errors[0]}`);
  if (who.max_clicks && clicks > who.max_clicks) hints.push(`Shorten the journey: ${clicks} clicks, at most ${who.max_clicks} for this group.`);
  if (who.role === "lay" && codes.length) hints.push(`Replace abbreviations in the lay view by names: ${codes.slice(0, 4).join(", ")}.`);
  if (keys.length) hints.push(`Untranslated text keys (${who.lang}): ${keys.slice(0, 4).join(", ")}.`);
  if (loadMs > 3000) hints.push(`Load time ${Math.round(loadMs / 100) / 10} s; reduce the data or load it later.`);
  // a request to another origin fails the journey (project rule: no third-party requests; finding VER-11)
  if (ctxFail.length) hints.push(`Drill-down context not kept: ${ctxFail.join("; ")}.`);
  if (outcome === false) hints.push(`The story outcome is not shown; check the content of the page${outFail.length ? ` (${outFail.join("; ")})` : ""}.`);
  results.push({ ...j, who, ok: !failed && outcome !== false && !foreign.length, failed, outcome: failed ? null : outcome, errors, clicks, loadMs, clickMs, hints, ctxFail });
  await ctx.close();
}
await browser.close();
if (server) server.close();

// story identifiers of docs/PRODUCT.md §7 (US-001 to US-058) and docs/REQUIREMENTS.md §3.3 (US-059 to US-068)
// of the private repository; a regression check without a user story names its reference instead (private #370)
const storyIds = (r) => [...(r.stories || []), ...(r.refs || []).map((x) => `(${x})`)].join(", ") || "–";
const status = (r) => (r.ok ? (r.target ? "passed (target)" : "passed") : r.target ? "target open" : "failed");
const reach = (r) => (r.failed ? (r.failed.step ? `no (step ${r.failed.step})` : "no (other origin)") : "yes");
const outc = (r) => (r.outcome === true ? "verified" : r.outcome === false ? "not shown" : "not asserted")
  + (r.interview ? `; ${r.interview}: interview not performed, not verified` : "");
const out = [`# User group harness`, ``, `Website: ${BASE} · browser: ${ENGINE_LABEL} · run: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`, ``,
  `| ID | Stories | User group (role, language) | Story played | Reachable | Outcome | Status | Clicks | Load per click (ms) | Suggestions |`, `|---|---|---|---|---|---|---|---|---|---|`,
  ...results.map((r) => `| ${r.id} | ${storyIds(r)} | ${r.who.name} (${r.who.role}, ${r.who.lang}) | ${r.story} | ${reach(r)} | ${outc(r)} | ${status(r)} | ${r.clicks} | ${r.clickMs.join(", ") || "–"} | ${r.hints.join(" ") || "–"} |`)];
const sum = (f) => results.filter(f).length;
// summary (private #356, #370): three kinds of evidence reported apart, no statement of story coverage:
// reachability (the journey reaches its last step), task correctness (its asserted outcomes are shown) and
// interviews (comprehension checks with real users, which this harness cannot perform)
const isDrill = (r) => r.steps.some((x) => x.route !== undefined || x.inview || x.focus || x.restored);
const asserted = results.filter((r) => r.steps.some((x) => x.outcome || x.download) || isDrill(r));
const allMs = results.flatMap((r) => r.clickMs).sort((a, b) => a - b);
const pct = (q) => allMs[Math.min(allMs.length - 1, Math.ceil(q * allMs.length) - 1)];
const stories = [...new Set(results.flatMap((r) => r.stories || []))].sort();
out.push("", "## Evidence by kind", "",
  `* Automated reachability: ${sum((r) => !r.failed)} of ${results.length} journeys reach their last step without a request to another origin.`,
  `* Task correctness: ${asserted.filter((r) => r.outcome === true).length} of ${asserted.length} journeys with asserted outcomes show them; not shown ${asserted.filter((r) => r.outcome === false).length}, not reached ${asserted.filter((r) => r.failed).length}; ${results.length - asserted.length} journeys assert no outcome.`,
  `* Interview evidence: 0 of ${sum((r) => r.interview)} comprehension checks performed by this harness (${results.filter((r) => r.interview).map((r) => `${r.id} ${r.interview}`).join(", ") || "none"}); an interview record is evidence of its own and is not produced here.`,
  `* Drill-down context: ${results.filter((r) => isDrill(r) && !r.failed && !r.ctxFail.length).length} of ${results.filter(isDrill).length} journeys with context steps keep the context (address, item in view, focus, back with scroll position); context steps failed ${results.reduce((a, r) => a + r.ctxFail.length, 0)}.`,
  `* Stories played: ${stories.length} (${stories.join(", ") || "none"}); journeys without a story id: ${results.filter((r) => !(r.stories || []).length).map((r) => r.id).join(", ") || "none"}.`,
  `* Load time per click (baseline, no limit; private docs/adr/ADR-027.md P-20): ${allMs.length ? `${allMs.length} clicks, median ${pct(0.5)} ms, 95th percentile ${pct(0.95)} ms, maximum ${allMs[allMs.length - 1]} ms` : "no click"}; the hint above 3 s is informative.`);
out.push("", `${sum((r) => r.ok && !r.target)} automated journeys passed; ${sum((r) => r.interview)} comprehension checks await interviews.`);
out.push("", `Failed ${sum((r) => !r.ok && !r.target)} of ${sum((r) => !r.target)} automated journeys; reachable ${sum((r) => !r.failed)} of ${results.length}; outcome verified ${sum((r) => r.outcome === true)}, not shown ${sum((r) => r.outcome === false)}, not asserted ${sum((r) => !r.failed && r.outcome === null)}; targets of the proposal passed ${sum((r) => r.ok && r.target)} of ${sum((r) => r.target)}; suggestions ${results.reduce((a, r) => a + r.hints.length, 0)}.`);
const md = out.join("\n");
console.log(md);
if (OUT) fs.writeFileSync(OUT, md + "\n");
process.exit(sum((r) => !r.ok && !r.target) ? 1 : 0);
