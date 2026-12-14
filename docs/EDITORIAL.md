# Editorial rules for the interface texts of /v2

| Attribute | Value |
|---|---|
| Title | Editorial rules for the interface texts of /v2 |
| Project | Trust & Sovereignty Posture Radar |
| Version | 0.3.0 |
| Date | 14.12.2026 |
| Owner | Daniel Saeuberli |
| Status | Section 2 (rules ED-1 to ED-11): approved by Daniel Saeuberli, 14.12.2026 (issue #363 of the non-public repository, acceptance criterion 1). Section 4 (German reference copy): proposed, second pass; a row takes effect only after approval by Daniel Saeuberli (issue #363, acceptance criterion 2), except the rows implemented under the decisions recorded in section 4. |
| Scope | The texts of `app/js/lang/de.js`, `en.js`, `fr.js` and `it.js`, the issue form `.github/ISSUE_TEMPLATE/feedback.yml` and the texts that the views of `app/js/views/` build from them. Not in scope: `web/` (former map), the data files and the method documents. |
| Related items | Issues #358 (external review «Radar v2 – Full review», 12.12.2026), #362 to #370 of the non-public repository; `docs/GLOSSARY.md` (terms); ADR-017 (languages) and ADR-023 (terminology) of the non-public repository. |

## 1 Conventions

1. Verbal forms follow ISO/IEC Directives Part 2: «shall» states a rule, «should» a recommendation, «may» a permission, «can» a possibility.
2. German is the reference copy of every key (project rule; `app/js/lang/de.js`, comment line 1). English, French and Italian translate the German reference copy; a translation shall not add, omit or change a statement (section 3).
3. Terms are those of `docs/GLOSSARY.md`. A term not in the glossary is a candidate entry of the glossary, not a free choice of the author.
4. Texts tied to legal foundations stay in German in every language where no official version exists: titles of enactments, quotations from legal texts and titles of German-language legal sources.

## 2 Rules

Status: approved by Daniel Saeuberli, 14.12.2026 (issue #363 of the non-public repository). The rules apply to every change of the texts in scope from this date.

| ID | Rule | Verification |
|---|---|---|
| ED-1 | A text that shows a value shall name what is measured (the check or the measure of the block), the unit (per cent of check results, mail value 0 to 100, share of providers), the population (organisations of the level and measured objects) and the date of the data, on the same page. | Inspection of each view; journeys OV1, G4 (`tools/user_journeys.json`). |
| ED-2 | A text shall name the limits of a measurement where the name of a measure could be read as more than it establishes (for example, the check `prv.ech` establishes a DNS record, not the negotiation of Encrypted Client Hello and not the processing of personal data). | Inspection; journey PRV1. |
| ED-3 | A text shall distinguish the absence of evidence (not measured, not assessed, no provider found) from an observed failure (check not met). It shall not show a missing value as 0. | `docs/DATA_CONTRACT.md` NUM-3; journeys NUM1 to NUM3. |
| ED-4 | Texts shall not use metaphors, figurative verbs or rhetorical questions in headings and value labels (for example «in eigener Hand»). | Inspection. |
| ED-5 | An abbreviation shall be written out at its first occurrence on a page, unless it is listed in `docs/GLOSSARY.md` as a name in its own right (for example UID, LEI). Encrypted Client Hello is always written out and linked to https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello where the text is rendered as HTML. Symbols such as «Ø» shall not replace words. | Inspection; the lay-view check of `tools/user_harness.mjs` (check codes in the text). |
| ED-6 | The unit of counting shall be named by its glossary term and kept on a page: «host» for a DNS name, «service» for a function such as website or mail, «infrastructure service» for an implementation of a DPI building block. «Service» shall not be used for a host. | Inspection; `docs/GLOSSARY.md` entries «host», «service». |
| ED-7 | The operation of a service (its own hosts) and the evidence of its use (organisations that use it) shall be labelled and sourced separately; neither shall be presented as part of the other's value. | Journeys INF1, P1, P3, E1. |
| ED-8 | A text that invites an action shall name the action and its consequence (for example «Review on GitHub» opens GitHub and transmits nothing). It shall not use exclamations or marketing phrases. | Inspection; journeys FB1, FB2. |
| ED-9 | A statement on the site shall carry its source (rule, register entry, DNS query, certificate, enactment), or be marked as an assessment. | Inspection; project rule of 22.11.2026. |
| ED-10 | The four language files shall carry the same keys. | `node tools/check_site.mjs` rule 6. |
| ED-11 | User-facing texts shall not use the word «score» (ADR-023 item 6). | `node tools/check_site.mjs` rule 10. |

## 3 Translation and review (issue #364)

1. Each language shall be reviewed in context (on the rendered pages, both roles) against the German reference copy by a native editor of the target language.
2. A key whose meaning differs from the German reference copy is a defect; it is recorded with the key, the language and the difference.
3. The review is recorded per language in the table below. A row stays empty until a review is performed; no review has been performed for this version.

| Language | Reviewer | Date | Version of the language file (commit) | Keys differing in meaning |
|---|---|---|---|---|
| English | – | – | – | – |
| French | – | – | – | – |
| Italian | – | – | – | – |

## 4 German reference copy: proposals (issue #363, acceptance criterion 2)

Status of every row: proposed, second pass; not approved, not implemented, unless the row states otherwise. The current text remains in `app/js/lang/de.js` until a row is approved.

| Key | Current German text | Proposed German text | Rules |
|---|---|---|---|
| `start_h1` | Wo hält die Schweiz ihre digitalen Grundbausteine in eigener Hand? | Digitale Grundbausteine der Schweiz: wer sie betreibt und wie sie geschützt sind | ED-4 |
| `start_intro` | Die Zahl zeigt, wie gut die {lv} diesen Baustein im Durchschnitt abdecken, von 0 bis 100. Gestrichelte Bausteine: Die Nutzung durch die {lv} ist noch nicht gemessen. | Die Zahl ist der nach Messobjekten gewichtete Wert aller {lv} für diesen Baustein, in der Einheit, die der Baustein nennt. Gestrichelte Bausteine: Die Nutzung durch die {lv} ist noch nicht gemessen. | ED-1 (the value is weighted by objects, `docs/DATA_CONTRACT.md`, `overview.json`) |
| `my_org_intro` | Suchen Sie oben Ihre Gemeinde, Ihren Kanton, Ihr Amt oder Ihre Firma. Sie können sie danach als Heim-Organisation festlegen; der Browser merkt sie sich, ohne Konto und ohne dass etwas an uns übermittelt wird. | Suchen Sie oben Ihre Gemeinde, Ihren Kanton, Ihr Amt, Ihre Bildungseinrichtung oder Ihre Organisation. Danach können Sie sie als Heim-Organisation festlegen. Die Wahl wird nur in diesem Browser gespeichert, an niemanden übermittelt und lässt sich jederzeit aufheben. | ED-4, ED-8 (names all levels of the index; «an uns» names no recipient) |
| `best_top` | Ø beste {p} % | Mittel der besten {p} % | ED-5 |
| `best_one` | Bester | Bestwert der Ebene | ED-1 |
| `rep_addr` | Adressiert an | Vorgeschlagener Empfänger (der Radar versendet den Bericht nicht) | ED-8; ADR-027 P-07 (provisional) |
| `rep_addr_municipality` (and the other `rep_addr_*`) | Gemeinderat, mit Kopie an die Informatik der Gemeinde | unchanged | ADR-027 P-07 (provisional); a change follows the decision on P-07 |
| `fb_btn` | Ihr Feedback ist willkommen! | Feedback oder Fehler melden | ED-8 |
| `fb_note` | implemented in this version (#369), see `app/js/lang/de.js` | approval of the wording pending | ED-8; ADR-007 R5, ADR-029, ADR-036 section 8 |
| `cats.privacy` | Privatsphäre | Verbindungsschutz | ED-2. Approved by Daniel Saeuberli, 14.12.2026 (#362); implemented in version 0.2.0 of this document. Translations: en «Connection privacy» (term of `docs/GLOSSARY.md` «category» and `docs/RATING.md` section 2 D), fr «Confidentialité de la connexion», it «Riservatezza della connessione» (translations of the English glossary term; distinct from the category «Sécurité» / «Sicurezza»; subject to the review of section 3). Display name only: the key `privacy`, the check prefix `prv.` and the series `cat:privacy` are unchanged. |
| `blocks.ext.privacy` | Privatsphäre | ECH-Konfiguration im DNS | ED-2. Approved by Daniel Saeuberli, 14.12.2026 (#362; decision of 14.12.2026 to implement before the review of issue #45, which follows after implementation; pipeline docs/adr/ADR-041.md, C3); implemented in version 0.3.0 of this document, also in the hint of the layer `layers.ext` («Transportsicherheit, Mail, ECH-Konfiguration im DNS, Sicherheitskontakt»). Translations: en «ECH configuration in DNS», fr «Configuration ECH dans le DNS», it «Configurazione ECH nel DNS» (subject to the review of section 3). ECH is Encrypted Client Hello; the term is written out and explained in `block_what.ext.privacy` and on the method page, linked there to https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello (section 5). Display name only: the key `ext.privacy`, the series `blk:ext.privacy` and the check `prv.ech` are unchanged. |
| `nav_basics`, `basics_title` | Grundlagen | Methode und Quellen | ED-1. Approved by Daniel Saeuberli, 14.12.2026 (#368); implemented in version 0.2.0 of this document (en «Method and sources», fr «Méthode et sources», it «Metodo e fonti»). The route `#/grundlagen` is unchanged. |
| `footer_method` | Methode und Quellen | Methode (Repository) | Approved by Daniel Saeuberli, 14.12.2026 (#368); implemented in version 0.2.0 of this document (en «Method (repository)», fr «Méthode (dépôt)», it «Metodo (repository)»). The link to the method repository and the page `#/grundlagen` shall not carry the same name. |

## 5 Known deviations (backlog)

| Key or place | Deviation | Rule |
|---|---|---|
| `rating_text` and texts of `web/guide.js` (shared check texts) | «Dienst» used for a host. | ED-6 |
| `block_what.ext.privacy`, `why.privacy` | Encrypted Client Hello is written out but not linked: both texts are rendered as plain text (title attribute, paragraph). The link is given on the method page (standard per check). | ED-5 |
| `blocks.ext.privacy` (since 0.3.0) | The block name «ECH-Konfiguration im DNS» uses the abbreviation ECH; where a page shows the block name without `block_what`, the abbreviation is not written out on that page (pages not inventoried for this row). | ED-5 |
| `why.*` | Reason texts without a source link where shown on the organisation page (the rule link follows the step, not the reason). | ED-9 |
| Tiles of the DPI blocks on the overview | The operation value has no unit (mean of host values, 0 to 100). | ED-1 |

## 6 Revision history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 14.12.2026 | First draft (issue #363 of the non-public repository). |
| 0.2.0 | 14.12.2026 | Normative: rules ED-1 to ED-11 approved by Daniel Saeuberli (#363). Section 4: category display name «Verbindungsschutz» (#362) and page name «Methode und Quellen» with footer link «Methode (Repository)» (#368) approved and implemented; the other rows stay proposed, second pass. |
| 0.3.0 | 14.12.2026 | Section 4: block display name `blocks.ext.privacy` «ECH-Konfiguration im DNS» (en «ECH configuration in DNS», fr «Configuration ECH dans le DNS», it «Configurazione ECH nel DNS») approved and implemented (#362; pipeline docs/adr/ADR-041.md); section 5: ED-5 deviation of the block name recorded. Language files also gain `nr_dns_error` (data contract 2.16.0). |
