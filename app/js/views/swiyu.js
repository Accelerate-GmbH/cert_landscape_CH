// swiyu Trust Registry: validity of statements, trust lists and links to the page of a DID
// (docs/DATA_CONTRACT.md 2.21.0, «swiyu statement validity» SV-1 to SV-6). Shared by the
// views of the Trust Registry (swiyuexp.js) and the page of a DID (swiyudid.js).
import { LANG, t } from "../text.js";
import { esc } from "../ui.js";

export const KINDS = ["identity", "verification", "issuance_auth", "verification_auth"];
export const CLASSES = ["valid", "not_yet_valid", "expired", "malformed", "revoked", "suspended", "status_unknown"];
const date = (d) => (d || "").slice(0, 10).split("-").reverse().map(Number).join(".");
// an instant YYYY-MM-DDTHH:MM:SSZ as «d.m.yyyy hh:mm UTC»
export const stamp = (s) => (s ? `${date(s)} ${s.slice(11, 16)} UTC` : "–");

// a text per language in the page language, else German, French, Italian, English, Romansh, else the first
export function pick(o) {
  if (!o || typeof o !== "object") return "";
  return o[LANG] || o.de || o.fr || o.it || o.en || o.rm || Object.values(o)[0] || "";
}

// the page of a DID under the service page
export const didHref = (did, env) => `#/dienst/swiyu/did/${encodeURIComponent(did)}${env ? "?env=" + encodeURIComponent(env) : ""}`;
export const didShort = (d) => "…" + (d || "").split(":").pop().slice(0, 8);

// a validity class as a badge: «valid» plain, every other class marked
export const vBadge = (v) => `<span class="badge${v === "valid" ? " ok" : " warn"}" data-validity="${esc(v)}">${esc(t("swy_v_" + v))}</span>`;

// the time of fetching and the note that signatures are not verified (SV-2, SV-4)
export function fetchedNote(fetchedAt, checked) {
  return `<p class="muted small" data-swiyu-unverified>${esc(t("swy_fetched", { d: fetchedAt ? stamp(fetchedAt) : date(checked) }))}
    · <span class="badge warn">${esc(t("swy_unverified_badge"))}</span> ${esc(t("swy_unverified"))}</p>`;
}
