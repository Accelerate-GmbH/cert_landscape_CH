// All data comes from one folder with a fixed schema (docs/DATA_CONTRACT.md).
// Only this module knows where it lives, so the data can move to another
// origin (e.g. a private repository's release) by changing BASE.
export const BASE = "data";
const cache = new Map();
// build stamp of the publication (meta element «build», set by pages.yml; Content Security Policy forbids inline scripts)
export const build = () => (typeof document !== "undefined" && (document.querySelector('meta[name="build"]') || {}).content) || "";

async function get(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(`${BASE}/${path}?v=${build()}`).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.json();
    }));
  }
  return cache.get(path);
}

export const meta = () => get("meta.json");

// Data-contract MAJOR versions this frontend renders (docs/adr/ADR-024.md, item 6
// in the private repository; docs/DATA_CONTRACT.md, entry meta.json).
export const SUPPORTED_MAJOR = [2];
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

// Compatibility of a parsed meta.json: the MAJOR comes from versions.contract,
// or from the integer schema where that member is absent or malformed (item 7).
// Unknown MINOR and PATCH of a supported MAJOR are rendered (item 9).
export function check(m) {
  const v = m && m.versions && m.versions.contract;
  const sv = typeof v === "string" && SEMVER.test(v) ? v : null;
  const major = sv ? Number(sv.split(".")[0]) : (m && Number.isInteger(m.schema) ? m.schema : null);
  return { ok: major !== null && SUPPORTED_MAJOR.includes(major), found: sv || (major !== null ? String(major) : null) };
}

// A meta.json that cannot be loaded or parsed is not renderable (item 8).
export const assess = (p) => Promise.resolve(p).then(check, () => ({ ok: false, found: null }));
export const compat = () => assess(meta());
export const overview = () => get("overview.json");
export const benchmarks = () => get("benchmarks.json");
export const index = () => get("index.json");
export const scores = () => get("scores.json");
export const providers = () => get("providers.json");
export const infrastructure = () => get("infrastructure.json");
export const governance = () => get("governance.json");
// observed requirements quoted from simap.ch notices (docs/DATA_CONTRACT.md 2.29.0, procurement.json)
export const procurement = () => get("procurement.json");
export const places = () => get("places.json").then((d) => d.places).catch(() => ({}));
export const uids = () => get("uids.json").then((d) => new Set(d.uids)).catch(() => new Set());
export const uid = (u) => get(`uid/${String(u).replace(/\D/g, "")}.json`);
export const provider = (id) => get(`providers/${encodeURIComponent(id)}.json`);
export const entity = (key) => get(`entities/${key.replace(":", "-")}.json`);
export const history = (key) => get(`history/${key.replace(":", "-")}.json`);
export const evidence = (key) => get(`evidence/${key.replace(":", "-")}.json`);
// swiyu: index of the detail files of the DIDs and one detail file (docs/DATA_CONTRACT.md 2.21.0, ID-23)
export const swiyuDids = () => get("swiyu_dids.json");
// swiyu: one list of one environment (docs/DATA_CONTRACT.md 2.22.0, SX-1, ID-24)
export const swiyuList = (env, list) => (/^(production|sandbox)$/.test(env || "") && /^(identity|verification|issuance_auth|verification_auth|non_compliance|protected_issuance)$/.test(list || "")
  ? get(`swiyu_list/${env}-${list}.json`) : Promise.reject(new Error("no list file")));
export const swiyuDid = (path) => (/^swiyu\/[0-9a-f]{32}\.json$/.test(path || "") ? get(path) : Promise.reject(new Error("no detail file")));
// hostname history of an entity (docs/DATA_CONTRACT.md 2.13.0, entry cthistory/<level>-<id>.json): the path
// named by the entity's member ct_history, loaded only when the history is opened
export const cthistory = (path) => (/^cthistory\/[^/]+\.json$/.test(path || "") ? get(path) : Promise.reject(new Error("no history")));
// award notices of simap.ch of an entity or a provider (docs/DATA_CONTRACT.md 2.27.0, AW-1, ID-25): the path named
// by the member `awards` of the entity or provider file
export const awards = (path) => (/^(awards|provider_awards)\/[^/]+\.json$/.test(path || "") ? get(path) : Promise.reject(new Error("no award file")));
