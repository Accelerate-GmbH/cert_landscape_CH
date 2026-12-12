// Export of one building block of one organisation as an image (private #310; REQ-F-044, US-056).
// The image states the organisation, the building block, its value and traffic light (or the
// state shown instead of a value), the date of the data (meta.json data_generated), the source
// address (the stable address of the organisation page with the building block opened) and the
// terms of use of ADR-011 (licence CC BY 4.0, attribution «Trust & Sovereignty Posture Radar,
// Accelerate GmbH», no warranty).
//
// The SVG is built in the browser as text; every text taken from data or language files passes
// through xml(). The PNG variant draws that SVG on a canvas from a data: URL (img-src 'self' data:
// of the Content Security Policy) and uses the system fonts only. Both are offered as a download
// through an object URL; nothing is requested from any origin.
import { t, LANG, LIGHT_WORD } from "./text.js";
import { fmt } from "./ui.js";

// XML 1.0 character data: the five predefined entities; control characters that XML 1.0 does not
// allow are removed (they cannot be represented, not even as character references)
export const xml = (s) => String(s ?? "")
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
  .replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

// attribution and licence decided in ADR-011 (section 9.4) and stated on the page «Terms of use»
export const ATTRIBUTION = "Trust & Sovereignty Posture Radar, Accelerate GmbH";
export const LICENCE = { name: "CC BY 4.0", link: "https://creativecommons.org/licenses/by/4.0/" };

// public address of /v2: meta element «site» of index.html (the published GitHub Pages address);
// without it the address the page is served from
export function siteBase() {
  const m = typeof document !== "undefined" && document.querySelector('meta[name="site"]');
  const b = (m && m.content) || (typeof location !== "undefined" ? location.origin + location.pathname : "");
  return b.replace(/[?#].*$/, "").replace(/\/?$/, "/").replace(/\/index\.html\/$/, "/");
}
// stable address of the organisation page with the building block opened (route #/org/<key>?blk=<block>)
export const sourceAddress = (key, blk) => `${siteBase()}#/org/${encodeURIComponent(key)}?blk=${encodeURIComponent(blk)}`;

// traffic-light colours of the site (style.css --good, --warn, --bad, --none)
const COLOR = { green: "#0ca30c", yellow: "#fab219", red: "#d03b3b", none: "#c9c8c2" };
const FONT = 'system-ui, -apple-system, &quot;Segoe UI&quot;, Roboto, &quot;Helvetica Neue&quot;, Arial, sans-serif';
const W = 760, PAD = 32;

// greedy line breaking by an estimated character width; a word longer than a line (an address)
// is broken inside the word, after its last «/ ? # & =» within the line where there is one in the
// second half of the line (the full address stays unbroken in the <desc> element)
function wrap(text, size, width = W - 2 * PAD) {
  const max = Math.max(8, Math.floor(width / (size * 0.56)));
  const lines = [];
  let cur = "";
  for (let w of String(text).split(/\s+/).filter(Boolean)) {
    while (w.length > max) {
      if (cur) { lines.push(cur); cur = ""; }
      const head = w.slice(0, max), at = Math.max(...["/", "?", "#", "&", "="].map((c) => head.lastIndexOf(c))) + 1;
      const cut = at > max / 2 ? at : max;
      lines.push(w.slice(0, cut));
      w = w.slice(cut);
    }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= max) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}

// o: { org, kind, layer, block, value (number or null), light (green|yellow|red|none),
//      state (text shown instead of a value), asof (YYYY-MM-DD), source (address) }
export function svg(o) {
  const out = [];
  let y = PAD;
  const text = (s, size, opt = {}) => {
    for (const line of wrap(s, size)) {
      y += Math.round(size * 1.3);
      out.push(`<text x="${opt.x || PAD}" y="${y}" font-size="${size}"${opt.bold ? ' font-weight="700"' : ""} fill="${opt.fill || "#1a1a19"}">${xml(line)}</text>`);
    }
  };
  text("Trust & Sovereignty Posture Radar", 15, { bold: true, fill: "#2a6fc9" });
  y += 6;
  out.push(`<rect x="${PAD}" y="${y}" width="${W - 2 * PAD}" height="2" fill="#2a6fc9"/>`);
  y += 8;
  if (o.kind) text(o.kind, 13, { fill: "#5f5e5a" });
  text(o.org, 24, { bold: true });
  y += 4;
  text(`${o.layer ? o.layer + " · " : ""}${o.block}`, 17);
  y += 10;
  const val = o.value === null || o.value === undefined ? null : o.value;
  if (val !== null) {
    const l = COLOR[o.light] ? o.light : "none";
    y += 34;
    out.push(`<circle cx="${PAD + 13}" cy="${y - 11}" r="13" fill="${COLOR[l]}"/>`);
    out.push(`<text x="${PAD + 36}" y="${y}" font-size="32" font-weight="700" fill="#1a1a19">${xml(fmt(val))}<tspan font-size="17" font-weight="400" fill="#5f5e5a"> / 100 · ${xml(LIGHT_WORD[l])}</tspan></text>`);
  } else {
    text(o.state || t("no_value"), 17, { fill: "#5f5e5a" });
  }
  y += 18;
  out.push(`<rect x="${PAD}" y="${y}" width="${W - 2 * PAD}" height="1" fill="#d6d5cf"/>`);
  y += 4;
  text(t("exp_asof", { d: o.asof }), 14);
  text(t("exp_source", { u: o.source }), 13);
  text(t("exp_attr", { a: ATTRIBUTION }), 13);
  text(t("exp_licence", { l: LICENCE.name, u: LICENCE.link }), 13);
  text(t("exp_nowarranty"), 12, { fill: "#5f5e5a" });
  const H = y + PAD;
  const title = `${o.org} · ${o.block}`;
  const desc = [title, val !== null ? `${fmt(val)} / 100 · ${LIGHT_WORD[o.light] || ""}` : o.state || "", t("exp_asof", { d: o.asof }),
    t("exp_source", { u: o.source }), t("exp_attr", { a: ATTRIBUTION }), t("exp_licence", { l: LICENCE.name, u: LICENCE.link })].join(". ");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${xml(LANG)}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">
<title>${xml(title)}</title>
<desc>${xml(desc)}</desc>
<rect width="${W}" height="${H}" fill="#ffffff"/>
${out.join("\n")}
</svg>
`;
}

// file name: letters, digits, dot, hyphen and underscore only
export const fileName = (key, blk, asof, ext) => `radar-${key}-${blk}-${asof || "undated"}`.replace(/[^A-Za-z0-9._-]+/g, "-") + "." + ext;

// offer a Blob as a download through an object URL and a link created by script (no navigation)
export function download(blob, name) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}

// PNG at twice the SVG size, drawn from the SVG text; rejects where the browser cannot draw it
export function png(svgText) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth * 2;
      c.height = img.naturalHeight * 2;
      const g = c.getContext("2d");
      g.scale(2, 2);
      g.drawImage(img, 0, 0);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png");
    });
    img.addEventListener("error", () => reject(new Error("svg")));
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
  });
}

// export of one building block: kind «svg» or «png»
export async function run(kind, o, key, blk) {
  const s = svg(o);
  if (kind === "png") download(await png(s), fileName(key, blk, o.asof, "png"));
  else download(new Blob([s], { type: "image/svg+xml" }), fileName(key, blk, o.asof, "svg"));
}
