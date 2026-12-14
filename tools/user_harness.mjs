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
// (e.g. blk_how_mail) visible on the last page; load time of the last page.
// A journey also breaks on any request to an origin other than the site's
// (project rule: no requests to third parties when a page is opened; BL-015).
// Exit code 1 when a journey of today's site breaks; targets of the proposal
// (target = true) do not fail the run.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ARG = process.argv[2] || path.join(ROOT, "pub");
const OUT = process.argv[3];
const { personas, journeys, ignore } = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/user_journeys.json"), "utf8"));
const pw = createRequire(import.meta.url)("playwright");
// browser set (docs/adr/ADR-027.md of the private repository, P-19, provisional):
// HARNESS_BROWSER chromium | firefox | webkit; HARNESS_DEVICE a Playwright device name (mobile variant)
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
for (const j of journeys) {
  const who = personas[j.persona] || {};
  const ctx = await browser.newContext({ ...(DEVICE || { viewport: { width: 1200, height: 900 } }), locale: who.lang === "de" ? "de-CH" : `${who.lang}-CH` });
  await ctx.addInitScript(([role, lang, home]) => {
    try { localStorage.setItem("tp.role", role); localStorage.setItem("tp.lang", lang); if (home) localStorage.setItem("tp.home", home); } catch { /* storage blocked */ }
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
  // outcome steps (BL-026): {"outcome": selector, "match": regular expression on its text}; they assert the
  // story outcome and are reported apart from reachability (the other steps). Variants (private #356):
  // "count": n, exactly n elements match the selector; "absent": true, no element matches it (negative control)
  let outcome = null;
  for (const [i, s] of j.steps.entries()) {
    if (s.outcome) {
      try {
        if (s.absent) {
          if (await page.locator(s.outcome).count()) throw new Error("present");
        } else {
          const el = page.locator(s.outcome).first();
          await el.waitFor({ state: "visible", timeout: 3000 });
          if (s.match && !new RegExp(s.match).test(await el.innerText())) throw new Error("no match");
          if (s.count !== undefined && (await page.locator(s.outcome).count()) !== s.count) throw new Error("count");
        }
        if (outcome !== false) outcome = true;
      } catch { outcome = false; }
      continue;
    }
    try {
      if (s.go) { const t0 = Date.now(); await page.goto(BASE + s.go); await page.waitForLoadState("networkidle"); loadMs = Date.now() - t0; }
      else if (s.fill) { await page.fill(s.fill[0], s.fill[1]); await page.waitForTimeout(700); }
      else if (s.click) { clicks++; const t0 = Date.now(); await page.locator(s.click).first().click({ timeout: 3000 }); await page.waitForLoadState("networkidle"); await page.waitForTimeout(300); loadMs = Date.now() - t0; }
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
  if (outcome === false) hints.push("The story outcome is not shown; check the content of the page.");
  results.push({ ...j, who, ok: !failed && outcome !== false && !foreign.length, failed, outcome: failed ? null : outcome, errors, clicks, loadMs, hints });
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
  `| ID | Stories | User group (role, language) | Story played | Reachable | Outcome | Status | Clicks | Suggestions |`, `|---|---|---|---|---|---|---|---|---|`,
  ...results.map((r) => `| ${r.id} | ${storyIds(r)} | ${r.who.name} (${r.who.role}, ${r.who.lang}) | ${r.story} | ${reach(r)} | ${outc(r)} | ${status(r)} | ${r.clicks} | ${r.hints.join(" ") || "–"} |`)];
const sum = (f) => results.filter(f).length;
// summary (private #356, #370): three kinds of evidence reported apart, no statement of story coverage:
// reachability (the journey reaches its last step), task correctness (its asserted outcomes are shown) and
// interviews (comprehension checks with real users, which this harness cannot perform)
const asserted = results.filter((r) => r.steps.some((x) => x.outcome || x.download));
const stories = [...new Set(results.flatMap((r) => r.stories || []))].sort();
out.push("", "## Evidence by kind", "",
  `* Automated reachability: ${sum((r) => !r.failed)} of ${results.length} journeys reach their last step without a request to another origin.`,
  `* Task correctness: ${asserted.filter((r) => r.outcome === true).length} of ${asserted.length} journeys with asserted outcomes show them; not shown ${asserted.filter((r) => r.outcome === false).length}, not reached ${asserted.filter((r) => r.failed).length}; ${results.length - asserted.length} journeys assert no outcome.`,
  `* Interview evidence: 0 of ${sum((r) => r.interview)} comprehension checks performed by this harness (${results.filter((r) => r.interview).map((r) => `${r.id} ${r.interview}`).join(", ") || "none"}); an interview record is evidence of its own and is not produced here.`,
  `* Stories played: ${stories.length} (${stories.join(", ") || "none"}); journeys without a story id: ${results.filter((r) => !(r.stories || []).length).map((r) => r.id).join(", ") || "none"}.`);
out.push("", `${sum((r) => r.ok && !r.target)} automated journeys passed; ${sum((r) => r.interview)} comprehension checks await interviews.`);
out.push("", `Failed ${sum((r) => !r.ok && !r.target)} of ${sum((r) => !r.target)} automated journeys; reachable ${sum((r) => !r.failed)} of ${results.length}; outcome verified ${sum((r) => r.outcome === true)}, not shown ${sum((r) => r.outcome === false)}, not asserted ${sum((r) => !r.failed && r.outcome === null)}; targets of the proposal passed ${sum((r) => r.ok && r.target)} of ${sum((r) => r.target)}; suggestions ${results.reduce((a, r) => a + r.hints.length, 0)}.`);
const md = out.join("\n");
console.log(md);
if (OUT) fs.writeFileSync(OUT, md + "\n");
process.exit(sum((r) => !r.ok && !r.target) ? 1 : 0);
