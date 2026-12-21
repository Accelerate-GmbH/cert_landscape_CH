// swiyu Trust Registry: validity of statements, trust lists and links to the page of a DID
// (docs/DATA_CONTRACT.md 2.21.0, «swiyu statement validity» SV-1 to SV-6). Shared by the
// views of the Trust Registry (swiyuexp.js) and the page of a DID (swiyudid.js).
import { LANG, t, tEnum } from "../text.js";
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
export const vBadge = (v) => `<span class="badge${v === "valid" ? " ok" : " warn"}" data-validity="${esc(v)}">${esc(tEnum("swy_v_", v))}</span>`;

// the method note: the time of fetching and «not verified», with a «?» that opens the one sentence on what
// the radar does not verify (statements, status lists, DID log entries; SV-2, SV-4, SV-6; EDITORIAL ED-15)
let NOTES = 0;
export function fetchedNote(fetchedAt, checked) {
  const id = `swy-method-${++NOTES}`;
  return `<p class="muted small" data-swiyu-unverified>${esc(t("swy_fetched", { d: fetchedAt ? stamp(fetchedAt) : date(checked) }))}
    · <span class="badge warn">${esc(t("swy_unverified_badge"))}</span> <button type="button" class="link qh" data-swiyu-qh aria-expanded="false" aria-controls="${id}"
      aria-label="${esc(t("sx_help_label", { c: t("swy_unverified_badge") }))}">?</button></p>
    <p class="sx-help small" id="${id}" hidden data-swiyu-method>${esc(t("swy_unverified"))}</p>`;
}

// a «?» opens or closes only the text it controls (aria-controls)
export function bindHelp(el, sel = "[data-swiyu-qh]") {
  el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => {
    const box = el.querySelector("#" + CSS.escape(b.getAttribute("aria-controls")));
    if (!box) return;
    box.hidden = !box.hidden;
    b.setAttribute("aria-expanded", String(!box.hidden));
  }));
}
