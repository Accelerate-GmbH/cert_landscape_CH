// Abuse controls of the feedback write path (BL-057, #177 of the non-public repository).
// Used by .github/workflows/feedback.yml before anything is stored; cases are checked by
// tools/check_site.mjs rule 13. Failure behaviour: the contribution is not stored; the issue is
// closed as «not planned» with the reason, its text removed, and locked.
"use strict";

const LIMITS = {
  text: 4000,         // characters of «What is wrong or missing?»
  source: 1000,       // characters of «Source (optional)»
  context: 4000,      // characters of the context sent along by the page
  perAuthor24h: 5,    // contributions of one GitHub account within 24 hours (including this one)
};
// options of the dropdown «Kind» of .github/ISSUE_TEMPLATE/feedback.yml (German labels of the first version accepted);
// «Request for detailed report»: full host-level report of one organisation (ADR-036 D2 of the non-public repository, #373)
const KINDS = ["Wrong data", "Missing data", "Suggestion", "Feedback on the page", "Request for detailed report",
  "Falsche Daten", "Fehlende Daten", "Verbesserungsvorschlag", "Feedback zur Seite"];

// fields: {kind, text, source, context}; recent: number of contributions of the same author in 24 h,
// this one included. Returns null when accepted, else the reason.
function check(fields, recent) {
  const f = fields || {};
  if (!f.text) return "the field «What is wrong or missing?» is empty";
  if (!KINDS.includes(f.kind || "")) return "the field «Kind» does not hold one of the form's options";
  for (const k of ["text", "source", "context"])
    if ((f[k] || "").length > LIMITS[k]) return `the field «${k}» exceeds ${LIMITS[k]} characters`;
  if (recent > LIMITS.perAuthor24h) return `more than ${LIMITS.perAuthor24h} contributions of this account within 24 hours`;
  return null;
}

module.exports = { LIMITS, KINDS, check };
