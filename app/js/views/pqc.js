// Post-quantum information of a host (evidence member `pqc`) and of a mail server (`mail.detail[].mx[].pq`),
// data contract 2.25.0, section «Post-quantum information» (PQ-1 to PQ-7). Information only: no value, traffic
// light or benchmark of the site depends on it (PQ-1). Every group and HPKE identifier shown names its IANA
// registry entry and the status of its defining document; MLKEM768 is labelled as an Internet-Draft (PQ-6).
import { t } from "../text.js";
import { esc } from "../ui.js";

const IANA_GROUPS = "https://www.iana.org/assignments/tls-parameters/tls-parameters.xhtml#tls-parameters-8";
const IANA_HPKE = "https://www.iana.org/assignments/hpke/hpke.xhtml";
const ECH_HELP = "https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello";
export const GROUPS = ["X25519MLKEM768", "SecP256r1MLKEM768", "SecP384r1MLKEM1024", "MLKEM768"];

// HPKE KEM identifiers: name and reference as in the IANA registry «HPKE KEM Identifiers» (file of 10.11.2026)
const KEM = {
  "0x0000": ["Reserved", "Internet-Draft draft-ietf-hpke-hpke-06"],
  "0x0010": ["DHKEM(P-256, HKDF-SHA256)", "RFC 9180"], "0x0011": ["DHKEM(P-384, HKDF-SHA384)", "RFC 9180"],
  "0x0012": ["DHKEM(P-521, HKDF-SHA512)", "RFC 9180"], "0x0013": ["DHKEM(CP-256, HKDF-SHA256)", "Internet-Draft draft-irtf-cfrg-dnhpke-01"],
  "0x0014": ["DHKEM(CP-384, HKDF-SHA384)", "Internet-Draft draft-irtf-cfrg-dnhpke-01"], "0x0015": ["DHKEM(CP-521, HKDF-SHA512)", "Internet-Draft draft-irtf-cfrg-dnhpke-01"],
  "0x0016": ["DHKEM(secp256k1, HKDF-SHA256)", "Internet-Draft draft-wahby-cfrg-hpke-kem-secp256k1-01"],
  "0x0020": ["DHKEM(X25519, HKDF-SHA256)", "RFC 9180"], "0x0021": ["DHKEM(X448, HKDF-SHA512)", "RFC 9180"],
  "0x0022": ["DHKEM(X25519+Elligator, HKDF-SHA256)", "Internet-Draft draft-schanzen-hpke-elligator-kem-01"],
  "0x0030": ["X25519Kyber768Draft00", "Internet-Draft draft-westerbaan-cfrg-hpke-xyber768d00-02"],
  "0x0040": ["ML-KEM-512", "Internet-Draft draft-connolly-cfrg-hpke-mlkem-04"], "0x0041": ["ML-KEM-768", "Internet-Draft draft-connolly-cfrg-hpke-mlkem-04"],
  "0x0042": ["ML-KEM-1024", "Internet-Draft draft-connolly-cfrg-hpke-mlkem-04"],
  "0x0050": ["MLKEM768-P256", "Internet-Draft draft-ietf-hpke-pq-04"], "0x0051": ["MLKEM1024-P384", "Internet-Draft draft-ietf-hpke-pq-04"],
  "0x647a": ["X-Wing", "Internet-Draft draft-connolly-cfrg-xwing-kem-06"],
};
// HPKE KDF and AEAD identifiers of RFC 9180 section 7.2 and 7.3
const KDF = { "0x0001": "HKDF-SHA256", "0x0002": "HKDF-SHA384", "0x0003": "HKDF-SHA512" };
const AEAD = { "0x0001": "AES-128-GCM", "0x0002": "AES-256-GCM", "0x0003": "ChaCha20Poly1305", "0xffff": "Export-only" };
// algorithm identifiers of the certificate inventory (RFC 4055, RFC 5480, RFC 5758, RFC 8410, RFC 9881, RFC 9909, RFC 10073)
const OID = {
  "1.2.840.113549.1.1.1": "rsaEncryption", "1.2.840.113549.1.1.10": "id-RSASSA-PSS",
  "1.2.840.113549.1.1.11": "sha256WithRSAEncryption", "1.2.840.113549.1.1.12": "sha384WithRSAEncryption",
  "1.2.840.113549.1.1.13": "sha512WithRSAEncryption", "1.2.840.10045.2.1": "id-ecPublicKey",
  "1.2.840.10045.4.3.2": "ecdsa-with-SHA256", "1.2.840.10045.4.3.3": "ecdsa-with-SHA384", "1.2.840.10045.4.3.4": "ecdsa-with-SHA512",
  "1.3.101.112": "Ed25519", "1.3.101.113": "Ed448",
  "2.16.840.1.101.3.4.3.17": "ML-DSA-44", "2.16.840.1.101.3.4.3.18": "ML-DSA-65", "2.16.840.1.101.3.4.3.19": "ML-DSA-87",
  "1.2.840.10045.3.1.7": "P-256", "1.3.132.0.34": "P-384", "1.3.132.0.35": "P-521",
};
const oidName = (o) => (o ? OID[o] || (/^2\.16\.840\.1\.101\.3\.4\.3\.(2\d|3[01])$/.test(o) ? "SLH-DSA" : /^1\.3\.6\.1\.5\.5\.7\.6\.(3[7-9]|4\d|5[0-4])$/.test(o) ? "Composite ML-DSA" : "") : "");

const when = (s) => (s ? new Date(s).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "–");

// one value object {v, fail, alert, reason}: the value in words, with the failure class or the reason
export function valueText(o) {
  if (!o) return '<span class="muted">–</span>';
  const why = o.v === "untested" && o.reason ? t("pqr_" + o.reason)
    : o.fail ? t("pqf_" + o.fail) + (o.alert ? ` (${String(o.alert).replace(/_/g, " ")})` : "") : "";
  return `<span data-pqv="${esc(o.v)}">${esc(t("pqv_" + o.v))}</span>${why ? ` <span class="muted small">${esc(why)}</span>` : ""}`;
}

function endpoints(p) {
  if (!p.endpoints.length) return `<p class="small muted">${esc(t("pq_no_ep"))}</p>`;
  const head = GROUPS.map((g) => `<th><span class="mono">${esc(g)}</span>${g === "MLKEM768" ? ` <span class="tag" data-pqc-draft>${esc(t("pq_draft"))}</span>` : ""}</th>`).join("");
  const rows = p.endpoints.map((e) => `<tr data-pqc-ep="${esc(e.ip || "")}"><td class="mono">${esc(e.ip || "–")}</td>
    ${GROUPS.map((g) => `<td data-pqc-group="${esc(g)}">${valueText(e.groups[g])}</td>`).join("")}
    <td data-pqc-hrr>${valueText(e.hrr)}</td><td data-pqc-lh>${valueText(e.large_hello)}${e.large_hello && e.large_hello.tries && e.large_hello.tries.length
      ? `<div class="muted small">${esc(t("pq_tries", { s: e.large_hello.tries.map((x) => t(x.hello === "large" ? "pq_try_large" : "pq_try_small") + " " + (x.fail ? t("pqf_" + x.fail) : t("pq_try_ok"))).join("; ") }))}</div>` : ""}</td></tr>`).join("");
  return `<div class="scroll"><table class="evt" data-pqc-groups><thead><tr><th>${esc(t("pq_ip"))}</th>${head}<th>HelloRetryRequest</th><th>${esc(t("pq_lh"))}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <ul class="small" data-pqc-labels>${GROUPS.map((g) => `<li><span class="mono">${esc(g)}</span>: ${esc(t("pq_g_" + g))}</li>`).join("")}
      <li>${esc(t("pq_reg"))} <a href="${IANA_GROUPS}" rel="noopener noreferrer">IANA, TLS Supported Groups</a></li></ul>
    <p class="small muted">${esc(t("pq_hrr_d"))} ${esc(t("pq_lh_d"))}</p>
    <p class="small" data-pqc-cause>${esc(t("pq_cause"))}</p>`;
}

function ech(p) {
  const k = p.ech_kem;
  const body = k === null ? `<p class="small muted">${esc(t("pq_ech_err"))}</p>`
    : !k.length ? `<p class="small muted">${esc(t("pq_ech_none"))}</p>`
    : `<ul class="small">${k.map((x, i) => {
      const [name, ref] = KEM[x.kem_id] || [];
      const suites = (x.suites || []).map((s) => `${esc(t("pq_kdf"))} <span class="mono">${esc(s.kdf_id || "–")}</span>${KDF[s.kdf_id] ? " " + esc(KDF[s.kdf_id]) : ""}, ${esc(t("pq_aead"))} <span class="mono">${esc(s.aead_id || "–")}</span>${AEAD[s.aead_id] ? " " + esc(AEAD[s.aead_id]) : ""}`).join("; ");
      return `<li data-pqc-kem="${esc(x.class)}">${esc(t("pq_ech_cfg", { n: i + 1 }))}: ${x.version ? `${esc(t("pq_version"))} <span class="mono">${esc(x.version)}</span>` : ""}
        ${x.kem_id ? ` · KEM <span class="mono">${esc(x.kem_id)}</span>${name ? ` ${esc(name)} (${esc(ref)})` : ""}` : ""} · ${esc(t("pqk_" + x.class))}${suites ? ` · ${suites}` : ""}</li>`;
    }).join("")}</ul>
    <p class="small muted">${esc(t("pq_ech_reg"))} <a href="${IANA_HPKE}" rel="noopener noreferrer">IANA, HPKE KEM Identifiers</a></p>`;
  return `<h4 class="small">${esc(t("pq_ech_h1"))} <a href="${ECH_HELP}" rel="noopener noreferrer">Encrypted Client Hello</a>${esc(t("pq_ech_h2"))}</h4><div data-pqc-ech>${body}</div>`;
}

function crypto(p) {
  const rows = p.crypto.map((c) => `<tr data-pqc-cert="${esc(c.spki)}"><td>${esc(c.src === "ct" ? t("pq_src_ct") : c.pos === 0 ? t("pq_src_leaf") : t("pq_src_chain", { n: c.pos }))}</td>
    <td>${esc(oidName(c.spki_oid) || t("pqc_" + c.spki))} <span class="mono muted small">${esc(c.spki_oid || "–")}</span>${c.key_bits ? ` · ${esc(t("pq_bits", { n: c.key_bits }))}` : ""}${c.curve_oid ? ` · ${esc(oidName(c.curve_oid) || c.curve_oid)}` : ""}</td>
    <td>${esc(oidName(c.sig_oid) || t("pqc_" + c.sig))} <span class="mono muted small">${esc(c.sig_oid || "–")}</span></td></tr>`).join("");
  return `<h4 class="small">${esc(t("pq_crypto_h"))}</h4><div data-pqc-crypto>${rows
    ? `<div class="scroll"><table class="evt"><thead><tr><th>${esc(t("pq_src"))}</th><th>${esc(t("pq_pk"))}</th><th>${esc(t("pq_sig"))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<p class="small muted">${esc(t("pq_crypto_none"))}</p>`}
    ${p.crypto_ct_missing ? `<p class="small muted">${esc(t("pq_ct_missing"))}</p>` : ""}
    <p class="small muted">${esc(t("pq_crypto_note"))}</p></div>`;
}

// the block of the host evidence view; `p` is evidence `pqc` (null before the first snapshot that records it)
export function block(p) {
  const head = `<h3 class="small" data-pqc-head>${esc(t("pq_h"))}</h3>`;
  if (!p) return `<section class="pqc" data-pqc="none">${head}<p class="small muted">${esc(t("pq_none"))}</p></section>`;
  return `<section class="pqc" data-pqc>${head}<p class="small" data-pqc-info>${esc(t("pq_info", { d: when(p.at) }))} ${esc(t("pq_claim"))}</p>
    ${endpoints(p)}${ech(p)}${crypto(p)}</section>`;
}

// one row of the mail sources table for the post-quantum key exchange of a mail server
export function mailRow(g) {
  if (!g.pq) return "";
  return `<tr data-mail-pq="${esc(g.host)}"><td class="muted">${esc(t("mail_pq", { h: g.host }))}</td><td class="small">${valueText(g.pq)}</td>
    <td class="muted small">${esc(t("mail_pq_note", { ip: g.ip, d: when(g.pq.at || g.at) }))}</td></tr>`;
}
