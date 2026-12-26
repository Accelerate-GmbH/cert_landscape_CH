// Consistency of the two frontends with the published data, run in CI.
//
//   node tools/check_site.mjs <folder with v2/meta.json>   (default: pub; the site build puts the data there)
//
// Checks: every check the pipeline publishes (meta.json check_order, mail
// checks of the model) has a simple and an expert text and labels in all four
// languages; the four languages carry the same keys; web/app.js lists the
// checks in the published order; the dependencies in the entity files follow
// docs/DATA_CONTRACT.md; every file the pages reference exists; every view in
// the navigation of /v2 has a route, and every data file app/js/data.js loads is
// published; no file in the repository names an AI tool; no page of web/ or app/
// requests anything from another origin (script, link, img, iframe, source, CSS url(),
// fetch(), import(), Worker, src/href assignments): the site loads nothing from third
// parties when a page is opened (project rule; BL-015). Links (<a href>) are not requests.
// The data-contract version check of app/js/data.js refuses unsupported versions (ADR-024).
// The data folder verifies against its provenance manifest v2/manifest.json (data contract 2.17.0,
// MF-7): every listed file with its size and SHA-256, no unlisted file, digest in meta.json.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PUB = path.resolve(process.argv[2] || path.join(ROOT, "pub"));
const LANGS = ["de", "fr", "it", "en"];
const problems = [];
const fail = (m) => problems.push(m);

globalThis.window = {};
await import(path.join(ROOT, "web/i18n.js"));
await import(path.join(ROOT, "web/guide.js"));
const { I18N, GUIDE } = globalThis.window;

// 1. languages carry the same keys
const flat = (o, p = "") => Object.entries(o || {}).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? flat(v, p + k + ".") : [p + k]));
for (const [name, obj] of [["I18N", I18N], ["GUIDE", GUIDE]]) {
  const base = new Set(flat(obj.de));
  for (const l of LANGS.slice(1)) {
    const other = new Set(flat(obj[l]));
    const diff = [...base].filter((k) => !other.has(k)).concat([...other].filter((k) => !base.has(k)));
    if (diff.length) fail(`${name}: ${l} differs from de in ${diff.slice(0, 8).join(", ")}`);
  }
}

// 2. every published check is explained
const metaPath = path.join(PUB, "v2", "meta.json");
if (!fs.existsSync(metaPath)) {
  fail(`published data not found at ${metaPath}`);
} else {
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  const checks = meta.check_order || [];
  const mail = [...new Set(meta.model.layer.flatMap((L) => L.blocks.flatMap((b) => b.mail || [])))];
  for (const l of LANGS) {
    const g = GUIDE[l] || {};
    for (const id of [...checks, ...mail]) {
      const c = (g.checks || {})[id] || {};
      if (!c.s || !c.x) fail(`web/guide.js ${l}: check ${id} needs simple and expert text`);
      if (!(g.s || {})[id]) fail(`web/guide.js ${l}: no simple label for ${id}`);
      if (!((g.ui || {})[id] || (I18N[l] || {})[id])) fail(`${l}: no expert label for ${id}`);
    }
  }
  const app = fs.readFileSync(path.join(ROOT, "web/app.js"), "utf8");
  const m = app.match(/const CHECK_IDS\s*=\s*\[([^\]]*)\]/);
  const ids = m ? [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [];
  if (JSON.stringify(ids) !== JSON.stringify(checks)) fail("web/app.js CHECK_IDS is not the published check order");
}

// 3. dependencies follow the data contract (docs/DATA_CONTRACT.md, «Dependencies»)
const entDir = path.join(PUB, "v2", "entities");
if (fs.existsSync(entDir)) {
  const SHAPE = { mail: 3, send: 2, saas: 2, idp: 2, cloud: 3 };
  const KINDS = new Set(["mx", "spf", "txt", "dkim", "cname", "redirect", "path", "csp"]);
  let bad = 0;
  const report = (f, m) => { if (++bad <= 5) fail(`v2/entities/${f}: dependencies ${m}`); };
  for (const f of fs.readdirSync(entDir).filter((x) => x.endsWith(".json"))) {
    const dep = JSON.parse(fs.readFileSync(path.join(entDir, f), "utf8")).dependencies || {};
    const extra = Object.keys(dep).filter((k) => !(k in SHAPE) && k !== "apps" && k !== "via");
    if (extra.length) report(f, `unknown parts ${extra.join(", ")}`);
    const names = new Set();
    for (const [part, n] of Object.entries(SHAPE)) {
      for (const row of dep[part] || []) {
        if (!Array.isArray(row) || row.length !== n || typeof row[0] !== "string" || typeof row[1] !== "string") { report(f, `${part}: malformed entry`); break; }
        names.add(part + "\u0000" + row[0]);
      }
    }
    for (const v of dep.via || []) {
      if (!v || !["mail", "send", "saas", "idp", "idp_hint"].includes(v.part) || typeof v.provider !== "string") { report(f, "via: malformed entry"); continue; }
      // a hint (login service named in a Content-Security-Policy) is not a dependency, so not in a part
      if (v.part !== "idp_hint" && !names.has(v.part + "\u0000" + v.name)) report(f, `via: ${v.part} ${v.name} not in the part`);
      for (const ev of v.ev || []) if (!Array.isArray(ev) || ev.length !== 3 || !KINDS.has(ev[0])) report(f, "via: proof is not [kind, where, what]");
    }
  }
  if (bad > 5) fail(`… ${bad - 5} more dependency problems`);
  // services × functions (docs/DATA_CONTRACT.md, «services»)
  const SVC = new Set(["website", "portal", "login", "gever", "remote", "mail"]);
  const FN = new Set(["resolve", "registrar", "secure", "operate", "identity"]);
  let badS = 0;
  for (const f of fs.readdirSync(entDir).filter((x) => x.endsWith(".json"))) {
    const svc = JSON.parse(fs.readFileSync(path.join(entDir, f), "utf8")).services;
    const problem = !Array.isArray(svc) ? "missing" : svc.map((x) =>
      !SVC.has(x.service) || !x.host || !Number.isInteger(x.hosts) ? `bad entry ${x.service}`
        : Object.entries(x.cells || {}).map(([k, c]) => !FN.has(k) ? `unknown function ${k}`
          : c && (![null, "pass", "partial", "fail"].includes(c.status) || !c.count) ? `${x.service}.${k}: bad cell` : "").find(Boolean) || "").find(Boolean);
    if (problem && ++badS <= 5) fail(`v2/entities/${f}: services ${problem}`);
  }
  if (badS > 5) fail(`… ${badS - 5} more service problems`);
  const histDir = path.join(PUB, "v2", "history");
  const missing = fs.readdirSync(entDir).filter((f) => f.endsWith(".json") && !fs.existsSync(path.join(histDir, f)));
  if (missing.length) fail(`v2/history: ${missing.length} entities without a time series, e.g. ${missing.slice(0, 3).join(", ")}`);
}

// 4. referenced files exist
for (const [dir, file] of [["web", "index.html"], ["app", "index.html"]]) {
  const html = fs.readFileSync(path.join(ROOT, dir, file), "utf8");
  for (const [, ref] of html.matchAll(/(?:src|href)="([^":#?]+)(?:\?[^"]*)?"/g)) {
    if (ref.startsWith("http") || ref.startsWith("data/") || ref.startsWith("../") || ref.startsWith("#")) continue;
    // the former map links /v2, which pages.yml builds from app/ (app/index.html)
    const local = dir === "web" && ref.startsWith("v2/") ? path.join(ROOT, "app", ref.slice(3) || "index.html") : path.join(ROOT, dir, ref);
    if (!fs.existsSync(local) || (fs.statSync(local).isDirectory() && !fs.existsSync(path.join(local, "index.html"))))
      fail(`${dir}/${file} references missing ${ref}`);
  }
}

// 5. views and data files of /v2
{
  const html = fs.readFileSync(path.join(ROOT, "app/index.html"), "utf8");
  const main = fs.readFileSync(path.join(ROOT, "app/js/main.js"), "utf8");
  for (const [, nav] of html.matchAll(/data-nav="([^"]+)"/g)) {
    if (!main.includes(`name: "${nav}"`)) fail(`app/index.html: view ${nav} has no route in app/js/main.js`);
  }
  const dj = fs.readFileSync(path.join(ROOT, "app/js/data.js"), "utf8");
  for (const [, f] of dj.matchAll(/get\("([^"]+\.json)"\)/g)) {
    if (fs.existsSync(path.join(PUB, "v2")) && !fs.existsSync(path.join(PUB, "v2", f))) fail(`v2/${f} is loaded by app/js/data.js but not published`);
  }
}

// 6. the four language files of /v2 carry the same keys
{
  const flatKeys = (o, p = "") => Object.entries(o || {}).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) ? flatKeys(v, p + k + ".") : [p + k + (Array.isArray(v) ? `[${v.length}]` : "")]);
  const langs = {};
  for (const l of LANGS) langs[l] = (await import(path.join(ROOT, "app/js/lang", l + ".js"))).default;
  const base = new Set(flatKeys(langs.de));
  for (const l of LANGS.slice(1)) {
    const other = new Set(flatKeys(langs[l]));
    const diff = [...base].filter((k) => !other.has(k)).concat([...other].filter((k) => !base.has(k)));
    if (diff.length) fail(`app/js/lang/${l}.js differs from de.js in ${diff.slice(0, 8).join(", ")}`);
  }
  // 6b. each text carries the same placeholders ({n}, {d} …) as its German reference copy (docs/EDITORIAL.md, private #364)
  const texts = (o, p = "") => Object.entries(o || {}).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) ? texts(v, p + k + ".") : typeof v === "string" ? [[p + k, v]] : []);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  const ref = Object.fromEntries(texts(langs.de));
  for (const l of LANGS.slice(1))
    for (const [k, v] of texts(langs[l]))
      if (typeof ref[k] === "string" && ph(v) !== ph(ref[k])) fail(`app/js/lang/${l}.js: ${k} has placeholders {${ph(v)}}, de.js {${ph(ref[k])}}`);
}

const files = execSync("git ls-files", { cwd: ROOT }).toString().split("\n").filter(Boolean);

// 7. no request to another origin from the pages (BL-015)
const EXTERNAL = [
  [/<(?:script|img|iframe|source|audio|video|embed|track)\b[^>]*\bsrc\s*=\s*["']?(?:https?:)?\/\//i, "element loads an absolute URL"],
  [/<link\b[^>]*\bhref\s*=\s*["']?(?:https?:)?\/\//i, "<link> loads an absolute URL"],
  [/url\(\s*["']?(?:https?:)?\/\//i, "CSS url() with an absolute URL"],
  [/@import\s+(?:url\()?\s*["']?(?:https?:)?\/\//i, "CSS @import of an absolute URL"],
  [/\b(?:fetch|import|Worker|SharedWorker|EventSource|WebSocket|sendBeacon)\s*\(\s*[`"'](?:https?:|wss?:)?\/\//, "request to an absolute URL"],
  [/\.(?:src|href)\s*=\s*[`"'](?:https?:)?\/\//, "src/href set to an absolute URL"],
  [/\bconst\s+\w*(?:CDN|URL)\w*\s*=\s*[`"']https?:\/\//, "constant with an absolute URL used for loading"],
];
const pageFiles = files.filter((f) => /^(web|app)\/.+\.(html|js|mjs|css)$/.test(f));
for (const f of pageFiles) {
  const text = fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const [re, what] of EXTERNAL) {
    const m = text.match(re);
    if (m) fail(`${f}: ${what}: ${m[0].slice(0, 80)}`);
  }
}

// 8. no AI tool named anywhere in the repository
const word = new RegExp(["cla", "ude|anth", "ropic"].join(""), "i");
for (const f of files) {
  if (/\.(png|jpg|gz|xlsx)$/.test(f)) continue;
  const text = fs.readFileSync(path.join(ROOT, f), "utf8");
  if (word.test(text) || word.test(f)) fail(`${f}: names an AI tool`);
}

// 9. version check of the data contract (docs/adr/ADR-024.md of the private repository):
// the published meta.json is renderable; unsupported, missing or unparsable versions are refused.
{
  const d = await import(path.join(ROOT, "app/js/data.js"));
  const pubMeta = JSON.parse(fs.readFileSync(path.join(PUB, "v2", "meta.json"), "utf8"));
  const cases = [
    ["published meta.json", pubMeta, true],
    ["supported MAJOR", { schema: 2, versions: { contract: "2.1.0" } }, true],
    ["unknown MINOR and PATCH", { schema: 2, versions: { contract: "2.9.7" } }, true],
    ["unknown members ignored", { schema: 2, versions: { contract: "2.1.0", other: "x" }, extra: 1 }, true],
    ["versions absent, schema 2", { schema: 2 }, true],
    ["versions malformed, schema 2", { schema: 2, versions: { contract: "2.1" } }, true],
    ["unsupported MAJOR", { schema: 3, versions: { contract: "3.0.0" } }, false],
    ["versions absent, schema 3", { schema: 3 }, false],
    ["no version at all", {}, false],
    ["meta.json not an object", null, false],
  ];
  for (const [name, m, ok] of cases) if (d.check(m).ok !== ok) fail(`version check: ${name}: expected ${ok ? "render" : "notice"}`);
  if (d.check({ schema: 3, versions: { contract: "3.0.0" } }).found !== "3.0.0") fail("version check: notice does not name the version found");
  for (const [name, p] of [["missing meta.json", Promise.reject(new Error("meta.json: 404"))],
                           ["unparsable meta.json", Promise.reject(new SyntaxError("Unexpected token"))]]) {
    const r = await d.assess(p);
    if (r.ok || r.found !== null) fail(`version check: ${name}: expected notice with version «unknown»`);
  }
  for (const l of LANGS) {
    const txt = (await import(path.join(ROOT, `app/js/lang/${l}.js`))).default.ui || {};
    if (!txt.version_unsupported || !txt.version_unsupported.includes("{v}") || !txt.version_unknown) fail(`app/js/lang/${l}.js: version notice text missing`);
  }
}

// 9b. values of closed enumerations that this page does not know (a value added in a later MINOR,
//     docs/DATA_CONTRACT.md 2.23.0 CV-4) render as «unknown», never as their text key, blank or an error:
//     no_data reasons, deployment, environment, swiyu validity, time window and status, check status, lights,
//     the values of sovereign democratic control
{
  const txt = await import(path.join(ROOT, "app/js/text.js"));
  const ui = await import(path.join(ROOT, "app/js/ui.js"));
  for (const l of LANGS) {
    const k = (await import(path.join(ROOT, `app/js/lang/${l}.js`))).default.ui || {};
    if (!k[txt.UNKNOWN_KEY]) fail(`app/js/lang/${l}.js: text «unknown» (${txt.UNKNOWN_KEY}) missing`);
  }
  const unknown = txt.t(txt.UNKNOWN_KEY);
  for (const [prefix, known] of [["nr_", "no_domain"], ["ev_dep_", "served"], ["env_", "production"], ["swy_v_", "expired"],
                                 ["sx_time_", "valid"], ["sx_status_", "revoked"],
                                 // sovereign democratic control (contract 2.28.0, DC-1, DC-2)
                                 ["dcg_", "public_body"], ["dcv_", "both"], ["dct_", "operates_network"], ["dcs_", "mx"],
                                 ["dcr_", "mapping"], ["dcb_", "consolidation"], ["dcl_", "canton"], ["dcst_", "rir"]]) {
    if (txt.tEnum(prefix, known) !== txt.t(prefix + known) || txt.tEnum(prefix, known) === unknown) fail(`unknown values: ${prefix}${known} not shown with its text`);
    for (const v of ["value_of_a_later_minor", null, undefined, 3])
      if (txt.tEnum(prefix, v) !== unknown) fail(`unknown values: ${prefix} ${String(v)} not shown as «unknown»`);
  }
  if (!ui.statusDot("pass").includes('class="dot green"') || !ui.statusDot("n/a").includes("–") || !ui.statusDot(null).includes("–")) fail("unknown values: known check status not rendered as before");
  if (!ui.statusDot("skipped").includes(unknown) || !ui.statusDot("toString").includes(unknown)) fail("unknown values: unknown check status not shown as «unknown»");
  if (!ui.dot("red").includes('class="dot red"')) fail("unknown values: known light not rendered as before");
  const d = ui.dot("purple");
  if (!d.includes('class="dot none"') || !d.includes(`aria-label="${unknown}"`) || ui.dot(undefined).includes("undefined")) fail("unknown values: unknown light not shown as «unknown»");
}

// 9c. the JSON Schemas are published with the data (docs/DATA_CONTRACT.md 2.23.0, CV-5): v2/schema/ holds
//     one folder, named by versions.contract of meta.json; each file in it is a schema whose `$id` is the
//     absolute URL of the file under /v2/data/schema/<version>/. Equality with docs/schema/ is checked by
//     tools/check_repo.py of the private repository, so that a deployment does not depend on this checkout.
{
  const v = ((JSON.parse(fs.readFileSync(path.join(PUB, "v2", "meta.json"), "utf8")).versions) || {}).contract;
  const base = path.join(PUB, "v2", "schema");
  const dirs = fs.existsSync(base) ? fs.readdirSync(base).sort() : [];
  if (dirs.length !== 1 || dirs[0] !== v) fail(`v2/schema: holds [${dirs.join(", ")}], expected only the contract version ${v}`);
  const have = fs.existsSync(path.join(base, String(v))) ? fs.readdirSync(path.join(base, String(v))).sort() : [];
  for (const f of ["meta.schema.json", "manifest.schema.json", "common.schema.json"]) if (!have.includes(f)) fail(`v2/schema/${v}/${f}: missing`);
  for (const f of have) {
    let s = null;
    try { s = JSON.parse(fs.readFileSync(path.join(base, v, f), "utf8")); } catch { /* reported below */ }
    if (!f.endsWith(".schema.json") || !s || typeof s.$id !== "string" || !/^https:\/\/[^/]+\//.test(s.$id) || !s.$id.endsWith(`/v2/data/schema/${v}/${f}`))
      fail(`v2/schema/${v}/${f}: not a schema with the absolute $id of its URL`);
  }
}

// 10. «score» does not appear in user-facing texts (docs/adr/ADR-023.md of the private repository,
//     item 6 and verification V3); string literals of the text files are inspected, code is not
{
  const TEXT_FILES = [...LANGS.map((l) => `app/js/lang/${l}.js`), "web/i18n.js", "web/guide.js"];
  const WORD = /\b(?:scores?|punteggi[oi])\b/i;
  for (const f of TEXT_FILES) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g))
      if (WORD.test(m[1]) && !/^[\w./-]+$/.test(m[1])) fail(`${f}: «score» in a user-facing text: ${m[1].slice(0, 80)}`);
  }
}

// 11. every text key used literally by the /v2 code exists in each language file (finding VER-12;
//     keys composed at run time, e.g. t("fn_" + id), are covered by rule 6 and the per-check rules)
{
  const used = new Set();
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "lang") walk(p); } else if (f.endsWith(".js"))
      for (const m of fs.readFileSync(p, "utf8").matchAll(/\bt\(\s*"([A-Za-z0-9_.]+)"\s*[,)]/g)) used.add(m[1]); } };
  walk(path.join(ROOT, "app/js"));
  for (const l of LANGS) {
    const ui = (await import(path.join(ROOT, `app/js/lang/${l}.js`))).default.ui || {};
    const miss = [...used].filter((k) => !(k in ui)).sort();
    if (miss.length) fail(`app/js/lang/${l}.js: text key(s) used by the views but missing: ${miss.slice(0, 8).join(", ")}`);
  }
}

// 12. Content Security Policy (BL-071): both pages declare it; scripts only from 'self', no inline
//     scripts and no inline event handlers in the pages or in markup built by the code
for (const f of ["web/index.html", "app/index.html"]) {
  const html = fs.readFileSync(path.join(ROOT, f), "utf8");
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  if (!m) { fail(`${f}: no Content-Security-Policy meta element`); continue; }
  const script = (m[1].match(/script-src ([^;]+)/) || [])[1] || "";
  if (script.trim() !== "'self'") fail(`${f}: script-src shall be 'self' only, is «${script.trim()}»`);
  if (!/default-src 'self'/.test(m[1]) || !/object-src 'none'/.test(m[1])) fail(`${f}: default-src 'self' and object-src 'none' required`);
  if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) fail(`${f}: inline <script> element`);
  if (/\son[a-z]+=["']/.test(html)) fail(`${f}: inline event handler attribute`);
}
for (const dir of ["app/js", "web"]) {
  const walk = (d) => fs.readdirSync(d).flatMap((f) => { const p = path.join(d, f);
    return fs.statSync(p).isDirectory() ? (f === "vendor" || f === "lang" ? [] : walk(p)) : p.endsWith(".js") ? [p] : []; });
  for (const p of walk(path.join(ROOT, dir)))
    if (/<[a-z][^>]*\son(click|change|load|error|input|submit|keydown|keyup|mouseover)=/.test(fs.readFileSync(p, "utf8")))
      fail(`${path.relative(ROOT, p)}: inline event handler in generated markup (CSP)`);
}

// 13. abuse controls of the feedback write path (BL-057): limits of tools/feedback_limits.cjs
{
  const { createRequire } = await import("node:module");
  const lim = createRequire(import.meta.url)(path.join(ROOT, "tools/feedback_limits.cjs"));
  const ok = { kind: "Suggestion", text: "x", source: "", context: "" };
  const cases = [
    ["accepted", ok, 1, null],
    ["empty text", { ...ok, text: "" }, 1, "empty"],
    ["kind outside the form", { ...ok, kind: "Spam" }, 1, "Kind"],
    ["text too long", { ...ok, text: "x".repeat(lim.LIMITS.text + 1) }, 1, "text"],
    ["text at the limit", { ...ok, text: "x".repeat(lim.LIMITS.text) }, 1, null],
    ["source too long", { ...ok, source: "x".repeat(lim.LIMITS.source + 1) }, 1, "source"],
    ["context too long", { ...ok, context: "x".repeat(lim.LIMITS.context + 1) }, 1, "context"],
    ["too many in 24 h", ok, lim.LIMITS.perAuthor24h + 1, "24 hours"],
    ["at the per-account limit", ok, lim.LIMITS.perAuthor24h, null],
    ["German kind of the first form version", { ...ok, kind: "Falsche Daten" }, 1, null],
    ["request for detailed report (#373)", { ...ok, kind: "Request for detailed report" }, 1, null],
    ["request kind in another case", { ...ok, kind: "request for detailed report" }, 1, "Kind"],
    ["request for detailed report without text", { ...ok, kind: "Request for detailed report", text: "" }, 1, "empty"],
    ["request for detailed report over the per-account limit", { ...ok, kind: "Request for detailed report" }, lim.LIMITS.perAuthor24h + 1, "24 hours"],
  ];
  for (const [name, f, n, want] of cases) {
    const got = lim.check(f, n);
    if (want === null ? got !== null : !(got || "").includes(want)) fail(`feedback limits: ${name}: got ${got}`);
  }
  const form = fs.readFileSync(path.join(ROOT, ".github/ISSUE_TEMPLATE/feedback.yml"), "utf8");
  const opts = (form.match(/options: \[([^\]]*)\]/) || [])[1] || "";
  const formOpts = [...opts.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  for (const o of formOpts) if (!lim.KINDS.includes(o)) fail(`feedback limits: form option «${o}» not accepted`);
  if (!formOpts.includes("Request for detailed report")) fail("feedback limits: form lacks the option «Request for detailed report» (#373)");
  // every kind the page prefills (app/js/feedback.js FORM_KIND) is an option of the form
  const page = fs.readFileSync(path.join(ROOT, "app/js/feedback.js"), "utf8");
  const pre = (page.match(/const FORM_KIND = \{([^}]*)\}/) || [])[1] || "";
  const preKinds = [...pre.matchAll(/:\s*"([^"]+)"/g)].map((x) => x[1]);
  if (!preKinds.includes("Request for detailed report")) fail("feedback.js: FORM_KIND lacks «Request for detailed report» (#373)");
  for (const k of preKinds) if (!formOpts.includes(k)) fail(`feedback.js: prefilled kind «${k}» is not an option of the issue form`);
}

// 14. provenance manifest (docs/DATA_CONTRACT.md 2.17.0, MF-7; private repository docs/adr/ADR-042.md):
//     the data folder verifies against v2/manifest.json; required from contract 2.17.0, skipped for older data
{
  const { createHash } = await import("node:crypto");
  const V2 = path.join(PUB, "v2");
  const sha = (buf) => createHash("sha256").update(buf).digest("hex");
  const HEX = /^[0-9a-f]{64}$/;
  const EXCL = new Set(["manifest.json", "meta.json"]);
  // order of MF-2: Unicode code points (JavaScript «<» compares UTF-16 code units, which differs above U+FFFF)
  const byCodePoint = (x, y) => {
    const a = [...x].map((c) => c.codePointAt(0)), b = [...y].map((c) => c.codePointAt(0));
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a.length - b.length;
  };
  const admitted = (p) => typeof p === "string" && p !== "" && !/[\\\x00-\x1f\x7f]/.test(p)
    && !p.split("/").some((s) => s === "" || s === "." || s === "..") && !EXCL.has(p);
  let meta = null;
  try { meta = JSON.parse(fs.readFileSync(path.join(V2, "meta.json"), "utf8")); } catch { /* reported by rule 2 */ }
  const ver = ((meta && meta.versions && meta.versions.contract) || "0.0.0").split(".").map(Number);
  const required = ver[0] > 2 || (ver[0] === 2 && ver[1] >= 17);
  const ref = meta && meta.manifest;
  if (!ref) {
    if (meta && required) fail(`manifest: meta.json of contract ${meta.versions.contract} has no member manifest (MF-4)`);
  } else if (ref.path !== "manifest.json" || !HEX.test(ref.sha256 || "")) {
    fail("manifest: meta.json manifest is not {path: \"manifest.json\", sha256} (MF-4)");
  } else if (!fs.existsSync(path.join(V2, "manifest.json"))) {
    fail("manifest: v2/manifest.json missing (MF-1)");
  } else {
    const raw = fs.readFileSync(path.join(V2, "manifest.json"));
    const bad = [];
    if (sha(raw) !== ref.sha256) bad.push(`SHA-256 of manifest.json differs from meta.json manifest.sha256`);
    let man = null;
    try { man = JSON.parse(raw.toString("utf8")); } catch (e) { bad.push(`manifest.json unparsable: ${e.message}`); }
    if (man && (man.algorithm !== "sha-256" || !Array.isArray(man.files))) { bad.push("manifest.json: algorithm sha-256 and files[] required"); man = null; }
    if (man) {
      const prod = meta.producer || {};
      for (const [k, a, b] of [["versions", JSON.stringify(man.versions), JSON.stringify(meta.versions)], ["built", man.built, meta.built],
                               ["run_id", man.run_id, prod.run_id], ["source_commit", man.source_commit, prod.source_commit]])
        if (a !== b) bad.push(`manifest.json ${k} differs from meta.json`);
      const listed = new Set();
      let prev = null;
      for (const e of man.files) {
        if (!e || !admitted(e.path) || !HEX.test(e.sha256 || "") || !Number.isInteger(e.size) || e.size < 0) { bad.push(`invalid entry ${JSON.stringify(e).slice(0, 120)}`); continue; }
        if (listed.has(e.path)) { bad.push(`listed twice: ${e.path}`); continue; }
        if (prev !== null && byCodePoint(prev, e.path) > 0) bad.push(`not in ascending order: ${e.path}`);   // MF-2
        prev = e.path;
        listed.add(e.path);
        const f = path.join(V2, ...e.path.split("/"));
        const st = fs.lstatSync(f, { throwIfNoEntry: false });
        if (!st || !st.isFile()) { bad.push(`missing: ${e.path}`); continue; }
        if (st.size !== e.size) bad.push(`mismatch: ${e.path}: size ${st.size}, listed ${e.size}`);
        else if (sha(fs.readFileSync(f)) !== e.sha256) bad.push(`mismatch: ${e.path}: SHA-256 differs`);
      }
      const walk = (d, rel) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => {
        const r = rel ? `${rel}/${x.name}` : x.name;
        return x.isDirectory() ? walk(path.join(d, x.name), r) : [[r, x.isFile()]]; });
      for (const [r, isFile] of walk(V2, ""))
        if (!EXCL.has(r) && (!isFile || !listed.has(r))) bad.push(`extra: ${r}${isFile ? "" : " (not a regular file)"}`);
    }
    for (const m of bad.slice(0, 20)) fail(`manifest: ${m}`);
    if (bad.length > 20) fail(`manifest: … ${bad.length - 20} more`);
  }
}

for (const p of problems) console.log("✗", p);
console.log(problems.length ? `${problems.length} problem(s)` : "site consistent");
process.exit(problems.length ? 1 : 0);
