// Texts of the new frontend in four languages (lang/de.js, fr.js, it.js, en.js,
// same keys). The language is chosen in the header and kept in the browser
// (localStorage), else taken from the browser's language. Check texts come from
// the guide of the current map (../guide.js), so both versions explain a check
// in the same words.
import de from "./lang/de.js";
import fr from "./lang/fr.js";
import it from "./lang/it.js";
import en from "./lang/en.js";

export const LANGS = { de, fr, it, en };
const KEY = "tp.lang";
const saved = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
const browser = ((navigator.language || "de").slice(0, 2)).toLowerCase();
export let LANG = LANGS[saved] ? saved : LANGS[browser] ? browser : "de";
export function setLang(l) {
  if (!LANGS[l]) return;
  LANG = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  document.documentElement.lang = l;
}
const cur = () => LANGS[LANG];

// objects that always read from the current language, so views can keep
// importing LAYERS, BLOCKS … and get the chosen language
function live(section) {
  return new Proxy({}, {
    get: (_, k) => cur()[section][k] ?? de[section][k],
    has: (_, k) => k in cur()[section],
    ownKeys: () => Reflect.ownKeys(cur()[section]),
    getOwnPropertyDescriptor: (_, k) => ({ value: cur()[section][k], enumerable: true, configurable: true }),
  });
}
export const LAYERS = live("layers");
export const GROUPS = live("groups");
export const CONTROL = live("control");
export const BLOCKS = live("blocks");
export const BLOCK_WHAT = live("block_what");
export const LEVEL_ONE = live("level_one");
export const LEVEL_MANY = live("level_many");
export const LEVEL_DAT = live("level_dat");
export const APPS = live("apps");
export const CATS = live("cats");
export const WHY = live("why");
export const LIGHT_WORD = live("light_word");
// [[key, name], …] in the order of the levels
export const LEVELS = new Proxy([], {
  get: (_, k) => {
    const a = cur().levels;
    const v = a[k];
    return typeof v === "function" ? v.bind(a) : v;
  },
});
export const locale = () => cur().locale;
// a text from the data in the chosen language: obj.i18n[lang][field], else the source text obj[field] (English since 27.11.2026)
export const tx = (obj, field) => ((obj && obj.i18n && obj.i18n[LANG]) || {})[field] || (obj ? obj[field] : "");

export function t(key, vars = {}) {
  const s = cur().ui[key] ?? de.ui[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
export const hasText = (key) => key in cur().ui || key in de.ui;
// «unknown» in the active language (the text of a status-list status, «unbekannt», «inconnu» …)
export const UNKNOWN_KEY = "sx_status_status_unknown";
// a value of a closed enumeration of the data as text: the text of prefix + value, or «unknown» for a
// value this page has no text for, e.g. one added in a later MINOR of the contract
// (docs/DATA_CONTRACT.md 2.23.0, CV-4: shown as unknown, not as its key, no error)
export const tEnum = (prefix, v, vars = {}) => (typeof v === "string" && hasText(prefix + v) ? t(prefix + v, vars) : t(UNKNOWN_KEY));

const G = () => (window.GUIDE && (window.GUIDE[LANG] || window.GUIDE.de)) || {};
export const checkName = (id) => (G().s || {})[id] || (G().ui || {})[id] || id;
export const checkText = (id, role) => {
  const c = (G().checks || {})[id] || {};
  return role === "tech" ? c.x || c.s || "" : c.s || "";
};
export const monthName = (m) => {
  const [y, mo] = (m || "").split("-").map(Number);
  return y ? new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString(locale(), { month: "short", year: "numeric", timeZone: "UTC" }) : m;
};
