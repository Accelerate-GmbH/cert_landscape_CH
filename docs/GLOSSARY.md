# Glossary

| Attribute | Value |
|---|---|
| Title | Glossary |
| Project | Trust & Sovereignty Posture Radar |
| Version | 1.9.0 |
| Date | 22.12.2026 |
| Owner | Daniel Saeuberli |
| Status | Issued (version 1.0 of ADR-023 section 9, V1). Terms decided by ADR-009 and ADR-023 are binding. Entries marked «source to be verified» and the terms of section 6 («Open terms») are not resolved. Owner review of this version: pending. |
| Decision references | ADR-009 (D-TERM, terms T1 to T8), ADR-023 (D-TERM-2, resolution of the open items of ADR-009); conventions: ADR-022 (D-NORM-2), ADR-017 (D-LANG) |
| Backlog item | BL-003 (D-TERM), issue #123 |
| Copies | This file is maintained in the private repository `Accelerate-GmbH/cert_landscape_CH_data` and copied unchanged to the public repository `Accelerate-GmbH/cert_landscape_CH` under `docs/GLOSSARY.md` (ADR-023 section 3, item 8). `tools/check_repo.py` checks that both copies are identical when the public checkout is available (ADR-023 section 9, V2; status: specified). |
| Effect on identifiers | This glossary renames no machine-readable identifier: field names, routes, configuration keys, file names and machine values keep their names (ADR-023 section 5, item 3; ADR-017 L1 to L3). Each entry lists the machine-readable names that keep their name. |

## 1 Scope and conventions

1. This glossary is the authoritative source of the preferred terms of the project. Each term has one definition. Project documents and user-facing texts shall use the preferred terms in prose (ADR-023 section 5, item 1). Existing documents are aligned when they are next edited; known deviations are listed in section 8.
2. Verbal forms follow ISO/IEC Directives Part 2, clause 7 (shall, shall not, should, should not, may, can) (ADR-022 section 5.1, item 8). The edition of ISO/IEC Directives Part 2 is not verified (`config/references.toml`, entry «ISO/IEC Directives Part 2», status «unverified»).
3. Each entry states:
   * **Definition**: one definition. A definition quoted from a source is placed in quotation marks; all other definitions are project definitions.
   * **Source**: the source with its exact clause, or «project definition (ADR-xxx)». «Source to be verified: <standard>» means that a standard is named as candidate source but its edition and clause could not be verified; the project definition applies until the clause is verified.
   * **Deprecated synonyms**: terms that shall not be used in prose for the concept.
   * **Machine-readable names kept**: identifiers that keep their name.
   * **Decision**: the decision record that fixes the term.
   * **Notes**: scope, limitations and distinctions (informative).
4. References to decision records (ADR), backlog items (BL), assessment findings (STD and others) and open questions (AQ) identify records of the private repository. They are given as identifiers, not as links, because the public copy of this file cannot resolve them.
5. Verification of standard sources (08.12.2026): RFC texts and status were retrieved from www.rfc-editor.org (text and metadata) on 08.12.2026; the status given is the RFC Editor status on that date. The ISO Online Browsing Platform (www.iso.org/obp) and www.iso.org returned HTTP 403 to requests from the verification environment on 08.12.2026; no ISO definition, edition or clause is quoted in this glossary. Fedlex (www.fedlex.admin.ch) did not deliver article text to the verification environment on 08.12.2026 (the page requires JavaScript); article references to enactments are taken from `config/governance.toml` (Fedlex anchors verified 22.11.2026 per its header) or are marked «to be verified». Addition 14.12.2026: the Fedlex file store delivered the HTML manifestations of the BGEID (BBl 2025 20), of the ZertES (SR 943.03, consolidated version of 1 January 2020) and of the Obligationenrecht (SR 220, consolidated version of 1 October 2026), and the Fedlex SPARQL endpoint (fedlex.data.admin.ch) delivered the official title of the ZertES; the articles of these enactments cited in entries added in version 1.4.0 were read there on 14.12.2026. RFC 7643 and RFC 7644 (text and metadata), OASIS SAML 2.0 Core (PDF, Abstract) and OpenID Connect Core 1.0 (HTML, Abstract) were retrieved on 14.12.2026.

## 2 Sources cited

| Source | Title | Status (RFC Editor, 08.12.2026) | Clauses used |
|---|---|---|---|
| RFC 1930 | Guidelines for creation, selection, and registration of an Autonomous System (AS) | Best Current Practice; updated by RFC 6996, RFC 7300 | 3 |
| RFC 4033 | DNS Security Introduction and Requirements | Proposed Standard; updated by RFC 6014, RFC 6840 | Abstract |
| RFC 4949 | Internet Security Glossary, Version 2 | Informational | 4 (entries «authentication», «authorization», «identification», «identifier», «identity», «validate vs. verify», «verification») |
| RFC 5280 | Internet X.509 Public Key Infrastructure Certificate and Certificate Revocation List (CRL) Profile | Proposed Standard; updated by RFC 6818, 8398, 8399, 9549, 9598, 9608, 9618, 9925, 10007 | 6 |
| RFC 6698 | The DNS-Based Authentication of Named Entities (DANE) Transport Layer Security (TLS) Protocol: TLSA | Proposed Standard; updated by RFC 7218, 7671, 8749 | Title |
| RFC 6797 | HTTP Strict Transport Security (HSTS) | Proposed Standard | Abstract |
| RFC 6962 | Certificate Transparency | Experimental; obsoleted by RFC 9162 | Abstract, 3.2 |
| RFC 7020 | The Internet Numbers Registry System | Informational | 3 |
| RFC 7643 | System for Cross-domain Identity Management: Core Schema | Proposed Standard; updated by RFC 9865, RFC 9967 (RFC Editor, 14.12.2026) | Abstract, 4.1 |
| RFC 7644 | System for Cross-domain Identity Management: Protocol | Proposed Standard; updated by RFC 9865, RFC 9967 (RFC Editor, 14.12.2026) | Abstract, 3.3, 3.6 |
| RFC 7480 | HTTP Usage in the Registration Data Access Protocol (RDAP) | Internet Standard | Abstract |
| RFC 8460 | SMTP TLS Reporting | Proposed Standard | Abstract |
| RFC 8461 | SMTP MTA Strict Transport Security (MTA-STS) | Proposed Standard | Abstract |
| RFC 8659 | DNS Certification Authority Authorization (CAA) Resource Record | Proposed Standard | Abstract |
| RFC 9110 | HTTP Semantics | Internet Standard | 10.1.5 |
| RFC 9116 | A File Format to Aid in Security Vulnerability Disclosure | Informational | Abstract |
| RFC 9162 | Certificate Transparency Version 2.0 | Experimental | Abstract |
| RFC 9460 | Service Binding and Parameter Specification via the DNS (SVCB and HTTPS Resource Records) | Proposed Standard | Abstract |
| RFC 9499 | DNS Terminology | Best Current Practice (BCP 219) | 2 («Host name»), 9 («Registrar»), 10 («Validation») |
| RFC 9846 | The Transport Layer Security (TLS) Protocol Version 1.3 | Proposed Standard (July 2026), obsoletes RFC 8446; status as recorded in `docs/PQC_SPECS.md` section 10 (retrieved 14.12.2026), not re-verified for this glossary | 4.2.1, 4.2.4, 4.3.7, 4.3.8 (as cited in `docs/PQC_SPECS.md`) |
| RFC 9849 | TLS Encrypted Client Hello | Proposed Standard (March 2026) | Abstract, 4 |
| OASIS SAML 2.0 Core | Assertions and Protocols for the OASIS Security Assertion Markup Language (SAML) V2.0 (saml-core-2.0-os), https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf | OASIS Standard, 15.03.2005 (`config/references.toml`); retrieved 14.12.2026 | Abstract |
| OpenID Connect Core 1.0 | OpenID Connect Core 1.0 incorporating errata set 2, https://openid.net/specs/openid-connect-core-1_0.html | Final, 15.12.2023, OpenID Foundation (`config/references.toml`); retrieved 14.12.2026 | Abstract |
| BGEID | Bundesgesetz über den elektronischen Identitätsnachweis und andere elektronische Nachweise (E-ID-Gesetz, BGEID) vom 20. Dezember 2024, BBl 2025 20, https://www.fedlex.admin.ch/eli/fga/2025/20/de | Federal act adopted 20.12.2024, accepted in the popular vote of 28.09.2025; not yet in force, date of entry into force set by the Federal Council (Art. 36 Abs. 2; `config/governance.toml`, law `bgeid`); text read 14.12.2026 | Art. 1 Abs. 1, Art. 13, Art. 18 Abs. 1 |
| ZertES | Bundesgesetz vom 18. März 2016 über Zertifizierungsdienste im Bereich der elektronischen Signatur und anderer Anwendungen digitaler Zertifikate (Bundesgesetz über die elektronische Signatur, ZertES), SR 943.03, https://www.fedlex.admin.ch/eli/cc/2016/752/de | In force since 01.01.2017; consolidated version of 01.01.2020 read 14.12.2026 | Art. 2 Bst. e |
| OR | Bundesgesetz betreffend die Ergänzung des Schweizerischen Zivilgesetzbuches (Fünfter Teil: Obligationenrecht), SR 220, https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de | In force; consolidated version of 01.10.2026 read 14.12.2026 | Art. 14 Abs. 2bis |
| RFC 7519 | JSON Web Token (JWT) | Proposed Standard; updated by RFC 7797, RFC 8725 (RFC Editor, 17.12.2026) | 4.1.4, 4.1.5 |
| Trust Protocol 2.0 | swiyu «Trust Protocol» version 2.0, https://swiyu-admin-ch.github.io/specifications/trust-protocol-v2-0/ | Draft («content is under review and may still change»), last edited 2026-12-15, retrieved 17.12.2026 | «Introduction», «Trust Registry», «JWT Format», «Statement types» |
| Swiss Profile VC 1.0 | swiyu «Swiss Profile VC» version 1.0, https://swiyu-admin-ch.github.io/specifications/swiss-profile-vc/ | Draft, last edited 2026-12-08, retrieved 17.12.2026 | «Token Status List (TSL) Draft 20» |
| draft-ietf-oauth-status-list-20 | Token Status List (TSL), https://www.ietf.org/archive/id/draft-ietf-oauth-status-list-20.html | Internet-Draft of 20 April 2026 (work in progress) | 4.1, 7.1, 8.3 |
| did:webvh 1.0 | The did:webvh DID Method v1.0, https://identity.foundation/didwebvh/v1.0/ | Specification version v1.0 (DIF), retrieved 17.12.2026 | «The DID to HTTPS Transformation», «The DID Log File», «Deactivate (Revoke)», «did:webvh DID Method Parameters» |
| did:tdw 0.3 | Trust DID Web - did:tdw - v0.3, https://identity.foundation/didwebvh/v0.3/ | «HISTORICAL – THIS IS NOT THE CURRENT VERSION OF THE SPECIFICATION», retrieved 17.12.2026 | «The DID to HTTPS Transformation», «The DID Log File», «Deactivate (Revoke)» |
| Team Cymru IP-to-ASN mapping | https://www.team-cymru.com/ip-asn-mapping | Proprietary service documentation (secondary to the RIR records); retrieved 07.12.2026 per RES-DOM section 1 | – |
| GLEIF vLEI Ecosystem Governance Framework (overview page) | https://www.gleif.org/en/organizational-identity/introducing-the-verifiable-lei-vlei/introducing-the-vlei-ecosystem-governance-framework | Official documentation of GLEIF; page retrieved 08.12.2026; it names EGF version 4.0 and primary document version 1.2 of 25.03.2026. Clauses of the framework documents not verified. | – |
| ISO/IEC 24760-1, ISO/IEC 27000, ISO/IEC 17000, ISO 9000, ISO 17442 | candidate sources (ADR-023 section 4) | Not verified (HTTP 403, section 1 item 5) | – |

## 3 Terms

### 3.1 Product and views

#### radar

| | |
|---|---|
| Definition | The product «Trust & Sovereignty Posture Radar»: the website served under `/v2`, its published data and the widget, which show the posture of rated organisations. |
| Source | Project definition (ADR-009 T1). |
| Deprecated synonyms | «map» for the product. |
| Machine-readable names kept | Path `/v2`, folder `app/`, data folder `/v2/data/`. |
| Decision | ADR-009 T1. |
| Notes | The product name is «Trust & Sovereignty Posture Radar» everywhere. The former map is a distinct product (entry «former map»). |

#### map view

| | |
|---|---|
| Definition | The view of the radar that shows values per building block on the map of Switzerland (cantons, municipalities, and points at the seat municipality of other organisations). |
| Source | Project definition (ADR-009 T1: «the map is one view»). |
| Deprecated synonyms | «map» for the product. |
| Machine-readable names kept | Route `#/karte/<reihe>`; file `/v2/map-ch.json`. |
| Decision | ADR-009 T1. |
| Notes | «Map» alone may denote this view. |

#### former map

| | |
|---|---|
| Definition | The earlier website in `web/`, served under `/`, which reads the data under `/data/`. |
| Source | Project definition; `docs/DATA_CONTRACT.md`, table of served paths. |
| Deprecated synonyms | «map» for the product; «radar» for the former map. |
| Machine-readable names kept | Folder `web/`; files `map.json`, `hosts.json`, `search.json`, `resources/`. |
| Decision | Project rule: the former map under `/` stays until Daniel Saeuberli releases v2. |
| Notes | ADR-009 section 11, item 3: retirement of the former map requires reconsideration of T1. |

### 3.2 Rated parties and rated objects

#### organisation

| | |
|---|---|
| Definition | The party whose hosts and mail domains are rated and to which values are attributed, irrespective of legal personality. |
| Source | Project definition (ADR-009 T2; ADR-023 section 3, item 2, and section 6). |
| Deprecated synonyms | «entity» in prose; «unit» in prose. |
| Machine-readable names kept | Field `entity` (e.g. `checks.jsonl.gz`, `hostnames.csv`, `contributions.json`); files `entities/<level>-<id>.json`, `entities.csv`; key `<level>:<id>`; field `kind`; level value `organisation` (entry «level»). |
| Decision | ADR-009 T2; ADR-023 section 3, item 2. |
| Notes | (a) An organisation can be a federal department, an office, a canton, a municipality, an education institution, an operator of a critical service or another organisation. Offices and education institutions are organisations in this sense although some are not legal persons (ADR-023 section 6). (b) The level value `organisation` denotes only the tier named «services» in prose (entry «level»), not every organisation. (c) «Administrative unit» (Verwaltungseinheit) in references to Annex 1 RVOV is a legal term and is not a synonym of «organisation». (d) «Private» organisation: open (section 6, AQ-010). |

#### level

| | |
|---|---|
| Definition | The tier to which an organisation is assigned: federal, canton, municipality, office, education, services. |
| Source | Project definition (ADR-023 section 3, item 2). |
| Deprecated synonyms | «Ebene» in English text. |
| Machine-readable names kept | Machine values (`src/tlsmap/public.py:30`, `docs/DATA_CONTRACT.md`, entry `index.json`): federal → `federal`; office → `office`; canton → `canton`; municipality → `municipality`; education → `education`; services → `organisation`. Route and file segments `<level>` and `<ebene>`. |
| Decision | ADR-023 section 3, item 2. |
| Notes | The prose name «services» of the last tier collides with the preferred term «service» (a function) and with the machine value `organisation`; see section 8, C-07. «Level» is not used for the validation level of a certificate (entry «validation level»). |

#### municipality

| | |
|---|---|
| Definition | A political municipality of Switzerland, identified by its municipality number of the Federal Statistical Office (BFS number). |
| Source | Project definition (ADR-023 section 3, item 9). |
| Deprecated synonyms | «commune». |
| Machine-readable names kept | Level `municipality`; field `bfs`; file `data/municipalities/mutations.json`; field `predecessors`. |
| Decision | ADR-023 section 3, item 9. |
| Notes | Merged municipalities appear as `predecessors` in the time series (`docs/DATA_CONTRACT.md`, entry `history/<level>-<id>.json`). |

#### host

| | |
|---|---|
| Definition | One DNS name under a domain of an organisation. |
| Source | Project definition (ADR-009 T3). Related: RFC 9499, section 2, entry «Host name», which states that «host name» and «hostname» «have been widely used but are not defined in [RFC1034], [RFC1035], [RFC1123], or [RFC2181]». |
| Deprecated synonyms | «resource»; «hostname» in prose. |
| Machine-readable names kept | Column and field `hostname` (`checks.jsonl.gz`, `hostnames.csv`); fields `hosts`, `resources`, `posture.resources`, `posture_resources`, `service_hosts`; key `critical_resource_weight`; files `hosts.json`, `resources/`. |
| Decision | ADR-009 T3. |
| Notes | A **rated host** is a host with a currently valid certificate that still resolves in DNS; wildcard names count once each (`config/settings.toml:54-57`; `docs/RATING.md` section 1). The project term does not require the preferred name syntax of RFC 1034 section 3.5, because wildcard names are hosts. |

#### critical host

| | |
|---|---|
| Definition | A host at least one of whose DNS labels matches a pattern of `[critical].label_patterns` in `config/settings.toml`. |
| Source | Project definition; `config/settings.toml:84-96`; `docs/RATING.md` section 1. |
| Deprecated synonyms | «critical resource». |
| Machine-readable names kept | Field `critical`; key `critical_resource_weight`; section `[critical]`. |
| Decision | Rating rules (`docs/RATING.md`, `config/settings.toml`). |
| Notes | A critical host counts three times in the mean of its organisation (`critical_resource_weight = 3`). Criticality per sector and service type (`docs/RATING.md` section 5) is a proposal. |

#### endpoint

| | |
|---|---|
| Definition | One IP address (A or AAAA record) of a host together with the port of the probed protocol. |
| Source | Project definition (ADR-023 section 3, item 1). |
| Deprecated synonyms | None. |
| Machine-readable names kept | File `endpoints.csv`; field `endpoints`. |
| Decision | ADR-023 section 3, item 1. |
| Notes | `docs/RATING.md:19` defines an endpoint without the port; see section 8, C-04. The post-quantum measurements (section 3.9; `docs/PQC_SPECS.md` section 1.3) use this definition with the transport (TCP; UDP for HTTP/3): evidence member `pqc.endpoints`. |

#### service

| | |
|---|---|
| Definition | A function that an organisation offers or uses, such as website, mail or login. |
| Source | Project definition (ADR-009 T4; ADR-023 section 3, item 5). |
| Deprecated synonyms | «function» in prose. «Service type» (`docs/RATING.md` section 5) means the same as «service». |
| Machine-readable names kept | Configuration key `[functions.*]` (`config/stack.toml`); field `counts` `{level: {function: n}}`; service-type machine values such as `transaktion`, `kundenportal`, `fernzugriff` (ADR-017 L2). |
| Decision | ADR-009 T4; ADR-023 section 3, item 5. |
| Notes | (a) The implementation of a DPI building block is an «infrastructure service», not a service. (b) «Login» denotes a service; its use as a provider type is not decided (AQ-079, section 7). (c) The keys of `[functions.*]` are `dns`, `ca`, `send`, `mail`, `idp`, `cloud`, `saas`; see section 8, C-08. |

#### infrastructure service

| | |
|---|---|
| Definition | The implementation of a building block of the digital public infrastructure (DPI), for example swiyu, AGOV or vLEI (GLEIF). |
| Source | Project definition (ADR-023 section 3, item 5). |
| Deprecated synonyms | «service» for a DPI implementation; «Dienst» in English text. |
| Machine-readable names kept | Route `#/dienst/<id>`; fields `uses[].service`, `service_posture`, `service_hosts`; implementation `id` (`docs/DATA_CONTRACT.md`, entry `infrastructure.json`). |
| Decision | ADR-023 section 3, item 5. |
| Notes | The posture of an infrastructure service used by an organisation is shown beside the organisation's value and does not enter it (`docs/DATA_CONTRACT.md`, field `service_posture`). |

#### building block

| | |
|---|---|
| Definition | An element of the layer model that denotes one function on which services rest (e.g. DNS, certificate and certification authority, hosting, mail, identity, authentication), identified as `<layer>.<block>`. |
| Source | Project definition; `docs/PRODUCT.md` section 3; `config/model.toml` (`[[layer]]`, `blocks`). |
| Deprecated synonyms | «Baustein» in English text. «Grundbaustein» and «Grunddienste»: open (section 6). |
| Machine-readable names kept | Route `#/baustein/<id>`; series `blk:<layer>.<block>`; keys `layer`, `blocks`, `group`. |
| Decision | None (term recorded from use). |
| Notes | A **layer** is a group of building blocks in `config/model.toml` (e.g. basic network building blocks, extended services, trust infrastructure). The «control layer» is an open term (section 6). |

### 3.3 Results and rating

#### value

| | |
|---|---|
| Definition | The numeric result of the rating for a host, an organisation, a category, a building block or an aggregate, in the range 0 to 100, or `null` where no result exists. |
| Source | Project definition (ADR-009 T5). |
| Deprecated synonyms | «score» in user-facing texts (entry «score»). |
| Machine-readable names kept | Fields `overall`, `categories`, `cats`, `v`, `value` (benchmark entries), `posture.overall`; file `scores.json`; series `overall`, `cat:<category>`, `blk:<layer>.<block>`. |
| Decision | ADR-009 T5. |
| Notes | (a) Qualified forms: **overall value**, **category value**, **mail value**. (b) A value of 0 is a measured result (no check met, or a knock-out) and never represents a missing value (`docs/DATA_CONTRACT.md`, section «Missing and unknown values»). (c) Precision and rounding (integer or one decimal) are not a terminology question; open under BL-054 (ADR-023 section 3, item 11). (d) «Value» is distinct from «measured value» and from «value exchange» (open, section 6). (e) «Aggregated values» («verdichtete Werte», AQ-143) are values of aggregates; the aggregation method is specified in `docs/AGGREGATION.md`. |

#### deployment status

| | |
|---|---|
| Definition | The state of observation of a host's certificate at the live measurement: **served** (the live probe connected to at least one address of the host on port 443 and that address presented a certificate in the TLS handshake), **ct_only** (the probe established a TCP connection to at least one address of the host, in any attempt, and no address presented a certificate; certificate data, if any, come from Certificate Transparency only), **unreachable** (addresses of the host were probed and the probe established a TCP connection to none of them after all attempts) or **not_probed** (no address of the host was probed). |
| Source | Project definition (issue #403; `docs/RATING.md`, «Hosts that do not answer», rating rules 0.2.0; ADR-040; status **unreachable**: ADR-043). |
| Deprecated synonyms | «deployed certificate» for a certificate known only from Certificate Transparency. |
| Machine-readable names kept | Evidence `deployment`, entity `hosts[].deployment`, `posture.not_counted` (`docs/DATA_CONTRACT.md` 2.14.0; member `unreachable` 2.19.0); hostname row and `hostnames.csv` column `deployment`; machine values `served`, `ct_only`, `unreachable`, `not_probed`; `no_data` values `no_served_host`, `probe_unreachable`; settings key `require_served`. |
| Decision | ADR-040 (decision of Daniel Saeuberli, 14.12.2026); ADR-043 (decision of Daniel Saeuberli, 15.12.2026: status unreachable). |
| Notes | (a) The validity dates of a certificate in Certificate Transparency do not establish that an endpoint serves it (issue #403). (b) From rating rules 0.2.0 only hosts with status served count towards an organisation's values; hosts with status ct_only, unreachable or not_probed are left out. (c) «Served» is distinct from «valid»: a served certificate can fail validation (knock-out). (d) **unreachable** states an observation of the measuring network, not a property of the host: the data do not distinguish blocking of the probe's addresses, rate limiting, filtering and an outage (RES-NO-SERVED-HOST). (e) From 14.12.2026 to 15.12.2026 the implementation set ct_only also where no TCP connection was made (RES-NO-SERVED-HOST F-1); snapshots measured before ADR-043 are classified again from the recorded error texts (ADR-043 R-PR-6). (f) A TCP connection is established when the TCP three-way handshake completes (RFC 9293 section 3.5); a reset received after it counts as connected. |

#### measured value

| | |
|---|---|
| Definition | The datum that a check observes for a host, domain or zone (e.g. a TLS version, a country code, a DNS record), recorded with the check status. |
| Source | Project definition; `docs/RATING.md` section 6 («measured value»); `docs/DATA_CONTRACT.md`, entry `evidence/<level>-<id>.json` (`chk[2]`). |
| Deprecated synonyms | «value» for this concept in prose. |
| Machine-readable names kept | Field `value` of a check (evidence `chk[2]`, mail detail `value`, service cell `value`). |
| Decision | None (term recorded to separate it from «value», ADR-009 section 10, R-3). |
| Notes | A measured value is a string, except where `docs/DATA_CONTRACT.md` states otherwise (`own.ct`, `own.dnssec`). |

#### posture

| | |
|---|---|
| Definition | The complete result of the rating of an organisation or a host: overall value, category values, traffic lights, check results, number of knock-outs and distribution of hosts per traffic-light colour. |
| Source | Project definition (ADR-009 T6). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Object `posture` (`overall`, `categories`, `lights`, `checks`, `resources`, `knockouts`, `distribution`); columns `posture_*`; field `service_posture`; module `src/tlsmap/posture.py`. |
| Decision | ADR-009 T6. |
| Notes | ADR-009 records the definition as «the whole assessment». In this glossary «assessment» has a different meaning (entry «assessment»); the definition above states the content of the posture without that word. See section 8, C-06. |

#### score

| | |
|---|---|
| Definition | Internal designation of a value, used in code, file names, field names, `config/settings.toml` and `docs/RATING.md`. |
| Source | Project definition (ADR-009 T7; ADR-023 section 3, item 6). |
| Deprecated synonyms | Not applicable. «Score» shall not appear in user-facing texts: the UI strings of the radar, the map view, the widget and the public pages. |
| Machine-readable names kept | File `scores.json`; member `"scores"` of `src`; section `[scoring]`; functions `score()` in `src/tlsmap/posture.py`. |
| Decision | ADR-009 T7; ADR-023 section 3, item 6. |
| Notes | Verification: ADR-023 section 9, V3 (inspection of `app/js/lang/*.js`; status: specified). |

#### rating

| | |
|---|---|
| Definition | The procedure that derives check statuses, values, traffic lights and knock-outs from measurements according to the rating rules. |
| Source | Project definition (ADR-023 section 3, item 6). |
| Deprecated synonyms | «rating» for a value. |
| Machine-readable names kept | Key `rules` in `[public]` of `config/settings.toml`; `meta.json` `sources.rating`. |
| Decision | ADR-023 section 3, item 6. |
| Notes | The rating is applied again at every merge (`tlsmap merge`) from stored measurements (`docs/RATING.md` section 3). |

#### rating rules

| | |
|---|---|
| Definition | The rules of the rating, stated in `docs/RATING.md` and parametrised in `config/settings.toml` (`[trust_posture]`, `[trust_posture.checks]`, `[mail]`, `[mail.checks]`, `[critical]`), which shall be identical in content. |
| Source | Project definition (project rule «Rating rules only through `config/settings.toml` and `docs/RATING.md`»). |
| Deprecated synonyms | «rating proposal», «method» for the rules. |
| Machine-readable names kept | `config/settings.toml` section names; `meta.json` `cfg`. |
| Decision | Project rule; change control ADR-004 (D-REVIEW) and ADR-022 section 5.1, item 9. |
| Notes | A change of the normative strength, condition or effect of a rule goes to the review of issue #45 before merge; a wording-only change is listed in #45 for information (ADR-022 section 5.1, item 9; ADR-023 section 3, item 10). The document status «proposal v0.1» of `docs/RATING.md:1` is recorded under STD-12. |

#### check

| | |
|---|---|
| Definition | An automated test, identified by a check identifier, that determines a check status for a host, a mail domain or a zone from a measurement. |
| Source | Project definition; `docs/RATING.md` section 2. |
| Deprecated synonyms | «Prüfung» in the technical sense (AQ-159); «test» for a rating check. |
| Machine-readable names kept | Check identifiers `own.*`, `sov.*`, `sec.*`, `prv.*`, `mail.*`; file `checks.jsonl.gz`; `meta.json` `check_order`; series `chk:<check>`. |
| Decision | Rating rules. |
| Notes | A **check status** is one of pass (1 point), partial (0.5 points), fail (0 points) or not assessed (machine value `n/a`; letters `p`, `h`, `f`, `-`) (`config/settings.toml:204`; `docs/DATA_CONTRACT.md`, «Closed enumerations»). A check is distinct from the review of a community contribution (entry «review»). |

#### category

| | |
|---|---|
| Definition | One of the four groups of web checks whose weighted results form a category value: ownership visibility and protection, technology sovereignty, connection security, connection privacy. |
| Source | Project definition; `docs/RATING.md` sections 2 and 3; `config/settings.toml:202`. |
| Deprecated synonyms | Variant names recorded under STD-12 (e.g. «ownership & protection», `docs/RATING.md:251`); the canonical display name per category is not decided (section 6). |
| Machine-readable names kept | Keys `ownership`, `sovereignty`, `security`, `privacy`; check prefixes `own.`, `sov.`, `sec.`, `prv.`; series `cat:<category>`. |
| Decision | Rating rules. |
| Notes | Weights 0.30, 0.30, 0.30, 0.10 (`config/settings.toml:202`), normalised over the categories that could be assessed. Mail checks belong to no category; they form the mail value. |

#### knock-out

| | |
|---|---|
| Definition | The condition of a host under which its overall value is set to 0 irrespective of other check results, while its category values remain shown: at least one endpoint of the host that completed a TLS handshake serves a certificate that does not validate (expired, wrong name, untrusted chain), or a certificate whose revocation status is revoked. |
| Source | Project definition; `docs/RATING.md` section 2, «Knock-outs» (lines 127-136); implemented in `src/tlsmap/posture.py:266-277` and `src/tlsmap/pipeline.py:360-363`. |
| Deprecated synonyms | «KO» in prose. |
| Machine-readable names kept | Fields `knockout`, `knockouts`, `posture_knockout`, `posture_knockouts`, `ko`. |
| Decision | Rating rules. |
| Notes | (a) `config/settings.toml` contains no knock-out parameter (inspection 08.12.2026); the condition is fixed in `docs/RATING.md` and in code, not configurable. (b) An incomplete chain (missing intermediate certificate, TLS library message «unable to get local issuer certificate») is not a knock-out; it is reported per endpoint (`endpoints.csv`, `verify_error`). (c) «Does not validate» is the result reported by the TLS library of the probe (`verify_error`); conformity of that library to RFC 5280 section 6 is not verified. (d) The overall value of an organisation includes knock-out hosts with 0; an organisation with a knock-out is not «Trust & Sovereignty Posture eligible». |

#### traffic light

| | |
|---|---|
| Definition | The colour assigned to a value: green from 80, yellow from 50, red below 50; none for a `null` value. |
| Source | Project definition; `docs/RATING.md` section 3; `config/settings.toml:205-207`. |
| Deprecated synonyms | «rating colour». |
| Machine-readable names kept | Fields `light`, `lights`, `distribution`; keys `green`, `yellow`; values `green`, `yellow`, `red`, `none`. |
| Decision | Rating rules. |
| Notes | Whether «rot» in the user stories denotes the traffic light red is open (AQ-154, section 6). |

#### Trust & Sovereignty Posture eligible

| | |
|---|---|
| Definition | The property of an organisation that has no knock-out and a green traffic light in all four categories. |
| Source | Project definition; `docs/RATING.md` section 4 (proposal); `src/tlsmap/posture.py:328`. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Fields `eligible`, `posture_eligible`. |
| Decision | Rating rules (proposal «for the later signal»). |
| Notes | Not a conformity assessment result (entry «conformity assessment»). |

### 3.4 Sovereignty

#### domicile

| | |
|---|---|
| Definition | Network domicile: the country code that the regional internet registry (RIR) assigned to the IP prefix that contains an address, as returned by the Team Cymru origin query. |
| Source | Project definition (ADR-009 T8; ADR-023 section 3, item 7, and section 5, item 4). Data element: field 3 (prefix country code) of the TXT answer of `<reversed address>.origin.asn.cymru.com` (IPv4) or `.origin6.asn.cymru.com` (IPv6) (RES-DOM section 1; Team Cymru IP-to-ASN mapping, retrieved 07.12.2026). |
| Deprecated synonyms | «Country of the company that controls the service» as a definition of domicile (`docs/RATING.md:43`); «registration country of the autonomous system» as a description of the implemented data element (`docs/RATING.md:56-57`). |
| Machine-readable names kept | Fields `country`, `net_country`; evidence `ips[i][3]`; `stack.host`, `stack.dns`; checks `sov.hosting`, `sov.dns`. |
| Decision | ADR-009 T8; ADR-023 section 3, item 7; section 5, item 4. |
| Notes | **Limitation (ADR-023 section 5, item 4).** The value is the country code that the regional internet registry (RIR) assigned to the IP prefix, as returned by the Team Cymru origin query. It is a proxy for the country of operation. It is not the country of the controlling company. **Further facts (RES-DOM, informative).** (a) Team Cymru returns two country codes, both «as assigned in the RIR record»: the prefix country code (origin query, used by the pipeline) and the ASN country code (field 2 of `AS<n>.asn.cymru.com`, entry «ASN country code»). (b) On the snapshot of 03.12.2026, queried 08.12.2026, the two codes differed for 203 of 13 320 addresses with an origin record (1.5 %); using the ASN country code would change the `sov.hosting` status of 453 hosts (1.4 %) and the `sov.dns` status of 81 zones (189 hosts). (c) The prefix country code of 249 first addresses changed within five days; a comparison of the two codes is valid only for simultaneous queries. **Scope.** The term applies to network domicile in `sov.hosting` and `sov.dns` (ADR-023 section 3, item 7(b)). `sov.ca` uses «CA owner country», `sov.registrar` uses «registrar country». Whether it applies to `mail.mx` is not stated (section 8, C-09). **Exception.** A network that belongs to the rated organisation counts with the organisation's seat (`docs/RATING.md:61-63`); «seat» is not defined (STD-03). **Open.** BL-037 decides whether the prefix country code remains the data element; a change is a rating change (issue #45). |

#### ASN country code

| | |
|---|---|
| Definition | The country code that the RIR record assigns to an autonomous system, returned in field 2 of the TXT answer of `AS<n>.asn.cymru.com`. |
| Source | Project definition; RES-DOM section 1 (Team Cymru IP-to-ASN mapping, retrieved 07.12.2026). |
| Deprecated synonyms | «domicile» for this data element. |
| Machine-readable names kept | None (not used by the rating; the AS query supplies only `as_name`, `src/tlsmap/dnscheck.py`). |
| Decision | None (recorded to separate it from «domicile», ADR-023 section 3, item 7(a)). |
| Notes | Neither the ASN country code nor the prefix country code states the country of the controlling company (RES-DOM section 4). |

#### CA owner country

| | |
|---|---|
| Definition | The country of the owner of the root certificate of a host's certificate chain as recorded in the CCADB, or of its parent company where a sourced entry records one. |
| Source | Project definition (ADR-023 section 3, item 7(b): «defined by their sources»); `docs/RATING.md:50` (sov.ca: «CA owner of the root certificate in the CCADB, plus sourced parent companies»). |
| Deprecated synonyms | «domicile of the CA». |
| Machine-readable names kept | Check `sov.ca`; `stack.root` (`owner (CC)`), `stack.ca`; `[scoring.zone_weights]` keys `ch`, `eea`, `third`, `unknown`; method `ccadb-root`; `config/ca_registry.toml`. |
| Decision | ADR-023 section 3, item 7(b). |
| Notes | The «control jurisdiction zone» of `config/settings.toml:59` is not defined (STD-03). |

#### registrar country

| | |
|---|---|
| Definition | The country of the registrar of an organisation's domain, read from the RDAP service of the registry (rdap.nic.ch for .ch and .li, IANA bootstrap otherwise) or, for generic top-level domains, from the registrar's RDAP record or `config/registrars.json`. |
| Source | Project definition (ADR-023 section 3, item 7(b)); `docs/RATING.md:53`. Registrar: «A service provider that acts as a go-between for registrants and registries» (RFC 9499, section 9). |
| Deprecated synonyms | «domicile of the registrar». |
| Machine-readable names kept | Check `sov.registrar`; methods `rdap` (no country), `rdap-address`, `registrar-table`, `registrar-table-assessment`, `unrecorded` (origin of the country, docs/DATA_CONTRACT.md section «Origin of country values», since 2.9.0); `config/registrars.json`. |
| Decision | ADR-023 section 3, item 7(b). |
| Notes | An unknown registrar country yields «not assessed» for `sov.registrar`. |

#### autonomous system

| | |
|---|---|
| Definition | «An AS is a connected group of one or more IP prefixes run by one or more network operators which has a SINGLE and CLEARLY DEFINED routing policy.» |
| Source | RFC 1930, section 3. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Fields `asn`, `as_name`; method `dns-ns-asn`. |
| Decision | None (standard term). |
| Notes | The rating identifies network operators by the operator in the AS name (`docs/RATING.md` section 2, «Name servers»). |

#### regional internet registry

| | |
|---|---|
| Definition | One of the regional bodies of the Internet Numbers Registry System that allocate IP address space and AS numbers in a geographic region; RFC 7020 names five: AfriNIC, APNIC, ARIN, LACNIC and RIPE NCC. |
| Source | RFC 7020, section 3. |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Decision | None (standard term). |
| Notes | The country codes used for domicile are RIR registration data (RES-DOM section 4). |

#### local

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | Property of an operator or network that serves a building block of an organisation: its country code (domicile) is `CH`, or it is the organisation's own network (its operator name matches the organisation). |
| Source | Implemented behaviour: `src/tlsmap/posture.py` `_local()` (country code `CH` or operator key in the organisation's own tokens); `docs/RATING.md` §B («local (own or Swiss)», «the organisation's own network counted as local»). |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Notes | Liechtenstein (`LI`) is not local under this definition; whether it should be is open. |

#### jurisdiction

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | In the rule of `sov.dns`: the group to which an independent operator is assigned: «local» for a local operator; one group for all EU/EEA countries (`eea_countries` of `config/settings.toml`); otherwise its country code. |
| Source | Implemented behaviour: `src/tlsmap/posture.py` `dns_status()`; `docs/RATING.md` §B, rule of `sov.dns` («the EU/EEA counts as one»). |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Notes | A legal meaning (the authority of a state's courts or laws over the operator) is not measured; the country code is RIR registration data (see «domicile»). |

#### seat (in the rating rules)

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | In «counts with the seat»: the organisation's own network is treated as local, whatever country the network is registered in. No register seat is read for this rule. |
| Source | `docs/RATING.md` §B («A network that belongs to the rated organisation itself … counts with the organisation's seat»); implemented behaviour `src/tlsmap/posture.py` `_local()`. |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Notes | Different from the seat recorded in the UID register (`tlsmap uiddetails`; seat municipality used for map points), which is a register entry and not used in the rating. |

#### Swiss control

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | State of a building block of an organisation in which every operator and network that serves it is local; for the measured blocks, the sovereignty checks of the block are «pass». |
| Source | Derived from «local» (this glossary) and the pass conditions of `sov.ca`, `sov.dns`, `sov.hosting`, `sov.registrar` in `docs/RATING.md` §B. |
| Deprecated synonyms | «Schweizer Kontrolle», «in der Schweiz kontrolliert» (German source texts). |
| Machine-readable names kept | None. |
| Notes | A building block without sovereignty check (e.g. SaaS) has no measured Swiss control; the levers of the control layer describe what the organisation must hold instead. |

#### control layer

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | A view across all layers of the model, not a layer of its own: per building block, the lever an organisation must hold to act on its own and the checks that show whether it holds it. |
| Source | `config/model.toml`, comment on `[[control]]` («The control layer is a view across all layers …»); answers AQ-018 (view, not layer). |
| Deprecated synonyms | «Kontrollschicht». |
| Machine-readable names kept | None. |
| Notes | Entries are published only with sources, a check date and approval (REQ-CON-003; review #63). |

#### lever

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123); proposed 09.12.2026 (`docs/adr/ADR-030.md` item F). |
| Definition | An arrangement under an organisation's own authority that lets it act without the consent of its provider: switch the provider, revoke access, or decide who may act in its name. |
| Source | `config/model.toml`, comment on `[[control]]`; review #63 («what an organisation must hold in order to act on its own»). |
| Deprecated synonyms | «Hebel». |
| Machine-readable names kept | None. |
| Notes | The levers per building block are drafts (`approved = false`) under review in #63. |

#### sovereign democratic control

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | Property of a building block of an organisation: every operator and network that serves it is under governance control, and its technical operation is under technical control. |
| Source | Project definition (decision of 14.12.2026, #123, recorded in #411; `docs/DEMOCRATIC_CONTROL.md` sections 1.3 and 5). |
| Deprecated synonyms | «souverän» as a label of an operator or a block; «demokratisch kontrolliert» for an operator without the technical dimension. |
| Machine-readable names kept | Member `democratic_control` of `providers.json`, `providers/<id>.json` and `entities/<level>-<id>.json` (docs/DATA_CONTRACT.md 2.28.0, DC-1, DC-2); result values `both`, `governance_only`, `technical_only`, `neither`, `mixed`, `not_established`. |
| Notes | Information only: it enters no check, weight, value, traffic light or benchmark until review #45 decides otherwise (decision 13 of 22.12.2026). A block can have Swiss control without sovereign democratic control (a private Swiss host) and the reverse. A missing value is «not established», never «no». |

#### Swiss public body

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | The Confederation, a canton, a district, a political municipality, an inter-municipal association of political municipalities, or a public-law institution or corporation established by an enactment of one of them. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` section 3.1; decision 4 of 22.12.2026). UID legal forms 0220 to 0224 and 0230 to 0234 (eCH-0097 5.2.0, section 2.7); legal form 0117 with the legal basis named in the commercial register entry (HRegV Art. 107 Bst. d). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Value `public_body` of `democratic_control.g`. |
| Notes | Recognised churches and parishes, Bürgergemeinden and Korporationen are outside this term until decided (decision 4 of 22.12.2026). Liechtenstein public bodies are foreign public bodies (decision 5). The legal form 0117 alone does not establish which body controls an entity. |

#### governance control

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | Property of an operator: it is a Swiss public body, or one or more Swiss public bodies control it directly or indirectly by more than 50 % of the voting rights, by the right to appoint or remove the majority of its board, or by dominant influence under an enactment, its statutes or a comparable instrument, substantiated by a sourced entry. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` sections 3.2 and 3.3, criteria G-1 to G-4, decision table DT-G); OR Art. 963 Abs. 2 as the reference for the notion of control (decision 1 of 22.12.2026). |
| Deprecated synonyms | «public» or «staatlich» for an operator with a public minority stake. |
| Machine-readable names kept | Values `public_body`, `public_majority`, `public_collective` of `democratic_control.g`. |
| Notes | Several Swiss public bodies that hold more than 50 % together establish governance control, labelled «collective majority» (decision 2). An owner strategy alone does not suffice (decision 3). Exactly 50 % is no majority. Governance control states who can control the operator by law, statutes or votes; it does not state that the controlling body steers its operations. |

#### technical control

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | Property of the operation of a building block of an organisation: the organisation itself or a body under governance control operates the serving system, or holds the levers of the block, substantiated by measured evidence or a sourced statement. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` sections 4.1 to 4.3, criteria T-1 and T-2, decision table DT-T). |
| Deprecated synonyms | None. |
| Machine-readable names kept | `democratic_control.*.ops[].t` with `operates`, `operates_network`, `levers_held`, `levers_partial`, `third_party`, `not_established`; `scope` `network`, `mx`. |
| Notes | Measured network operation (`operates_network`) counts as technical evidence only for `net.dns`, `net.hosting` and the MX of `ext.mail`, with that scope stated on every result (decision 7 of 22.12.2026). It does not establish who administers the system or holds its keys. Every other building block needs a lever statement (decision 8: lever set specific to each block). |

#### control chain

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | The ordered list of legal entities from an operator to the Swiss public body that controls it, each link with its basis and source. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` section 3.4). |
| Deprecated synonyms | None. |
| Machine-readable names kept | `democratic_control.chain[]` with `basis` `voting_majority`, `board_appointment`, `statute`, `enactment`, `consolidation`; `gap`. |
| Notes | Control is transitive along links that are each control; stakes are not multiplied. A GLEIF consolidation is accepted as a link, and a missing intermediate link is shown as a gap (decision 9 of 22.12.2026). A chain whose link from the operator upwards is missing is not established. |

#### public stake

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | The share of voting rights in an operator held by Swiss public bodies and by entities under their governance control. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` section 3.5). |
| Deprecated synonyms | None. |
| Machine-readable names kept | `democratic_control.stake` (`value`, `statement`); value `public_minority` of `democratic_control.g`. |
| Notes | Shares of foreign public bodies, international organisations and private holders are not added. A stake of 50 % or less is shown as information (public minority stake), not as governance control. |

#### foreign public body

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | A state other than Switzerland, its subdivisions and their public-law entities, and an international organisation. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` section 3.6; decision 5 of 22.12.2026). UID legal forms 0327, 0328, 0329 (eCH-0097 5.2.0, section 2.7). |
| Deprecated synonyms | «öffentliche Hand» without naming the state. |
| Machine-readable names kept | Value `foreign_public` of `democratic_control.g`; body level `foreign`. |
| Notes | Control by a foreign public body does not establish Swiss democratic control. Liechtenstein is foreign under this term, consistent with «local». |

#### lever statement

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (#411, decision 14: specification `docs/DEMOCRATIC_CONTROL.md` approved with its decisions); proposed 21.12.2026 (`docs/DEMOCRATIC_CONTROL.md` section 1.3). |
| Definition | A sourced statement, per organisation, building block and lever, of who holds the lever. |
| Source | Project definition (`docs/DEMOCRATIC_CONTROL.md` section 4.2, REQ-F-091). |
| Deprecated synonyms | None. |
| Machine-readable names kept | `[[lever]]` of `config/democratic_control.toml`; `democratic_control.*.ops[].levers[]` with `lever` `keys`, `admin`, `location`, `exit` and `holder` `organisation`, `operator`, `third_party`. |
| Notes | Published only with sources, a check date and approval. No lever statement is approved on 22.12.2026. |

### 3.5 Identity, verification and assessment

The candidate standard sources of ADR-023 section 4 (ISO/IEC 24760-1, ISO/IEC 27000, ISO/IEC 17000, ISO 9000) could not be verified (section 1, item 5). Where RFC 4949 (Informational) defines the term, its definition was verified and is quoted; the ISO candidate remains «source to be verified».

#### identity

| | |
|---|---|
| Definition | «The collective aspect of a set of attribute values (i.e., a set of characteristics) by which a system user or other system entity is recognizable or known.» |
| Source | RFC 4949, section 4, entry «identity». Source to be verified: ISO/IEC 24760-1. |
| Deprecated synonyms | «identity» for an identifier (e.g. UID, LEI), for an organisation as such, for sign-in to a service, for identity and access management, or for swiyu. |
| Machine-readable names kept | Building block `dpi.identity`; check `own.identity`; field `identity` (`identity.vlei`). |
| Decision | ADR-023 section 3, item 4. |
| Notes | (a) The building block `dpi.identity` is described in `docs/PRODUCT.md` (decision 23.11.2026) as «digital capacity to act: who someone is, what they are permitted to do, on whose behalf they act». That description covers identity, authorisation and representation; it is not the definition of «identity». The building block is defined in the entry «identity building block» (decision 14.12.2026, AQ-156; section 8, C-10). (b) `own.identity` tests whether the certificate of every endpoint carries a validated organisation identity (OV or EV) (`docs/RATING.md` section 2). |

#### identity building block

| | |
|---|---|
| Definition | The building block of digital agency: the means by which an organisation or a person is identified and can act digitally on its own behalf or on behalf of others, comprising identifiers, credentials, delegation and representation. |
| Source | Project definition: decision of Daniel Saeuberli, 14.12.2026 (AQ-156, recorded on issue #197: «identity and IAM are not the same. Identity provides the building block for digital agency; IAM and authentication are about access.»). |
| Deprecated synonyms | «identity» for sign-in to a provider's service or for identity and access management; «swiyu» for the identity of a person. |
| Machine-readable names kept | Building block `dpi.identity`; aspect `identity` of `[[implementation]]` in `config/model.toml`. |
| Decision | Decision of 14.12.2026 (AQ-156, issue #197); separation of identity and authentication as building blocks: `docs/PRODUCT.md`, decision 23.11.2026. |
| Notes | (a) Examples given by the decision: LEI and vLEI for organisations; the E-ID for persons, issued by fedpol as an electronic credential by means of the trust infrastructure (entry «E-ID»); swiyu is the underlying infrastructure, not the identity (entry «swiyu»). (b) The building block is not a property of sign-in to a provider's service; sign-in and the administration of accounts are access (entries «authentication» and «identity and access management»). (c) «Agency», «delegation» and «representation» are used in this definition but are not defined (section 6, OT-07). (d) The general term «identity» keeps the definition of the entry «identity» (RFC 4949). |

#### identifier

| | |
|---|---|
| Definition | «A data object -- often, a printable, non-blank character string -- that definitively represents a specific identity of a system entity, distinguishing that identity from all others.» |
| Source | RFC 4949, section 4, entry «identifier». Source to be verified: ISO/IEC 24760-1. |
| Deprecated synonyms | «identity» for an identifier. |
| Machine-readable names kept | Fields `uid`, `lei`, `did`, `bfs`, `hr`. |
| Decision | ADR-023 section 3, item 4. |
| Notes | Examples in the project: UID, LEI, BFS number, commercial register number, decentralised identifier (DID) in the swiyu registers. |

#### identification

| | |
|---|---|
| Definition | «An act or process that presents an identifier to a system so that the system can recognize a system entity and distinguish it from other entities.» |
| Source | RFC 4949, section 4, entry «identification». Source to be verified: ISO/IEC 24760-1. |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Decision | ADR-023 section 3, item 4. |
| Notes | – |

#### authentication

| | |
|---|---|
| Definition | «The process of verifying a claim that a system entity or system resource has a certain attribute value.» |
| Source | RFC 4949, section 4, entry «authentication». Source to be verified: ISO/IEC 27000. |
| Deprecated synonyms | «login» for the process (login is a service). |
| Machine-readable names kept | Building block `dpi.authentication`. |
| Decision | ADR-023 section 3, item 4; access criterion: decision of 14.12.2026 (AQ-156, issue #197). |
| Notes | (a) The building block `dpi.authentication` comprises AGOV and detected login providers (`docs/PRODUCT.md`, decision 23.11.2026). (b) Authentication and identity and access management concern access to services, not the identity building block (decision 14.12.2026, AQ-156). (c) Access criterion 1 of the decision, **authentication via the organisation's identity provider**: users of the organisation sign in to a provider's service through an identity provider under the organisation's control by federated sign-in. Protocols named by the decision as examples: SAML 2.0, which defines «XML-encoded assertions about authentication, attributes, and authorization, and [...] the protocols that convey this information» (OASIS SAML 2.0 Core, Abstract), and OpenID Connect, «a simple identity layer on top of the OAuth 2.0 protocol» that enables clients «to verify the identity of the End-User based on the authentication performed by an Authorization Server» (OpenID Connect Core 1.0, Abstract). Criterion 2 is in the entry «identity and access management». (d) The measured value «Eigener Login» (own login, `config/stack.toml` `[providers.own_login]`) detects a sign-in service on a host of the organisation; it does not distinguish criterion 1 from criterion 2 (AQ-156). |

#### identity and access management

| | |
|---|---|
| Definition | The administration, by an organisation, of the lifecycle of the accounts and access rights of its users at a service, including provisioning (creation and change) and deprovisioning (removal), by which the organisation controls access to the service. |
| Source | Project definition: decision of Daniel Saeuberli, 14.12.2026 (AQ-156, recorded on issue #197, access criterion 2: «IAM: account and access-right lifecycle administered by the organisation at the provider, including provisioning and deprovisioning»). Protocol named by the decision as example: SCIM, whose specifications «are designed to make identity management in cloud-based applications and services easier» (RFC 7643, Abstract); user resource schema: RFC 7643, section 4.1; creating resources (provisioning): RFC 7644, section 3.3; deleting resources (deprovisioning): RFC 7644, section 3.6. |
| Deprecated synonyms | «identity» for this concept; «login» for this concept. |
| Machine-readable names kept | None. |
| Decision | Decision of 14.12.2026 (AQ-156, issue #197). |
| Notes | (a) Abbreviation: IAM. (b) Access criterion 2 of the decision, **IAM: account and access-right lifecycle administered by the organisation**; the citation of RFC 7644, section 3.6 in issue #63, row 6 belongs to this criterion. (c) IAM concerns access, not the identity building block. (d) `config/model.toml` (comment above the identity building block) states that an organisation's internal IAM (e.g. eIAM of the Federal Administration) is not a DPI function but a lever of the control layer; «lever» is proposed (entry «lever»). |

#### authorisation

| | |
|---|---|
| Definition | «An approval that is granted to a system entity to access a system resource.» |
| Source | RFC 4949, section 4, entry «authorization», sense 1a. Source to be verified: ISO/IEC 27000. |
| Deprecated synonyms | «authority» for an authorisation. |
| Machine-readable names kept | None. |
| Decision | ADR-023 section 3, item 4. |
| Notes | British spelling «authorisation» in prose; quoted titles keep their spelling. «Authority», «agency», «delegation» and «representation» are open (section 6, AQ-141). |

#### verification

| | |
|---|---|
| Definition | «The process of examining information to establish the truth of a claimed fact or value.» |
| Source | RFC 4949, section 4, entry «verification», sense 1; usage rule 2 of entry «validate vs. verify» («Use "verify" when referring to a process intended to test or prove the truth or accuracy of a fact or value»). Source to be verified: ISO 9000. |
| Deprecated synonyms | «validation» for this concept. |
| Machine-readable names kept | Command `tlsmap verify-list`. |
| Decision | ADR-023 section 3, item 4. |
| Notes | In the project: checking a statement against its source («verified» in `docs/PRODUCT.md`), verifying the signature of the widget, and verification of a requirement (mandate section 15). |

#### validation

| | |
|---|---|
| Definition | A process intended to establish the soundness or correctness of a construct, such as a certificate path or a DNSSEC answer. |
| Source | RFC 4949, section 4, usage rule 1 of entry «validate vs. verify» («Use "validate" when referring to a process intended to establish the soundness or correctness of a construct (e.g., "certificate validation")»). Specialisations: certification path validation (RFC 5280, section 6); DNSSEC validation (RFC 9499, section 10, entry «Validation»). Source to be verified: ISO 9000. |
| Deprecated synonyms | «verification» for this concept. |
| Machine-readable names kept | Field `verify_error`; method `dns-ad`. |
| Decision | ADR-023 section 3, item 4. |
| Notes | Distinct from «validation level» (entry below). |

#### validation level

| | |
|---|---|
| Definition | The class of identity validation that a certification authority performed before issuing a certificate: domain validation (DV), organization validation (OV), individual validation (IV) or extended validation (EV). |
| Source | Project definition. Source to be verified: CA/Browser Forum Baseline Requirements (policy identifiers 2.23.140.1.2.1, 2.23.140.1.2.2, 2.23.140.1.1 as used in `src/tlsmap/certs.py:15-18`). |
| Deprecated synonyms | «assurance level». |
| Machine-readable names kept | Field `val`; keys `[scoring.validation_weights]` `EV`, `OV`, `IV`, `DV`, `unknown`. |
| Decision | None (term recorded from use). |
| Notes | «Organisationsprüfung» and «validieren» in issue #53 are rendered by this term; whether they denote distinct actions is open (AQ-192). |

#### conformity assessment

| | |
|---|---|
| Definition | An activity that determines, with recorded evidence, whether specified requirements relating to a product, process, system, person or body are fulfilled. |
| Source | Project definition. Source to be verified: ISO/IEC 17000. |
| Deprecated synonyms | «assessment» for this concept. |
| Machine-readable names kept | None. |
| Decision | ADR-023 section 3, item 4. |
| Notes | No value, traffic light or «eligible» property of the radar is a conformity assessment result; no conformity assessment scheme or body is identified for the rating rules (STD-12). |

#### assessment

| | |
|---|---|
| Definition | A statement published by the radar that is its own judgement and is not substantiated by a source or a measurement. |
| Source | Project definition (ADR-023 section 3, item 4); project rule «What is not substantiated is marked as an assessment or not published». |
| Deprecated synonyms | «assessment» for a check result or for conformity assessment. |
| Machine-readable names kept | Fields `assessment`, `environment_assessment`, `map_assessment` (`docs/DATA_CONTRACT.md`; `config/practice.toml`). |
| Decision | ADR-023 section 3, item 4. |
| Notes | An assessment shall be marked as such where it is shown. The folder `docs/assessment/` and the «initial assessment» (mandate section 19) name the project's review of its own artefacts; these names are kept (section 8, C-11). |

#### not assessed

| | |
|---|---|
| Definition | The state of a check, a category or an organisation for which no result could be determined; a not-assessed check or category does not enter any value, and the remaining weights are normalised. |
| Source | Project definition (ADR-023 section 3, item 4); `docs/RATING.md` sections 2 and 3. |
| Deprecated synonyms | «n/a (not assessable)» in prose. |
| Machine-readable names kept | Check status `n/a`; status letter `-`; `no_data` value `not_assessed`; field `assessed`. |
| Decision | ADR-023 section 3, item 4. |
| Notes | The status `n/a` combines not applicable, not measured, unknown and error; separating them is an open proposal (issue #151; `docs/DATA_CONTRACT.md`, MV-2). |

#### review

| | |
|---|---|
| Definition | The examination of a community contribution by a designated person, who traces its source, re-measures where possible and records reviewer, date and justification. |
| Source | Project definition; `docs/PRODUCT.md` section 15, step 3. |
| Deprecated synonyms | «Prüfung» in the sense of contribution review (AQ-159); «verification» for this activity. |
| Machine-readable names kept | Status values of `contributions.json` (`under review`). |
| Decision | None. The separation of «check» and «review» for «Prüfung» is a glossary proposal for confirmation by the owner (AQ-159). |
| Notes | The reviewer is not designated (`docs/PRODUCT.md` section 15). The rating review of issue #45 is a separate procedure (ADR-004). |

### 3.6 Data production and publication

#### snapshot

| | |
|---|---|
| Definition | The results of one merge of the batches of a pipeline run, stored in the dated folder `output/<YYYY-MM-DD>/` together with `run.json`; a snapshot is complete when every expected batch was taken from the run or from `reuse_run` (`complete: true`). |
| Source | Project definition; ADR-020 section 5.1, items 1 to 5. |
| Deprecated synonyms | «run» for the stored result. |
| Machine-readable names kept | Folders `output/<date>/`, `output/latest`; files `run.json`, `meta.json`; fields `run`, `complete`, `batches_expected`, `batch_sources`, `override`, `carried_from`. |
| Decision | ADR-003, ADR-020. |
| Notes | With the explicit override, an organisation of a missing batch carries the values of the last complete snapshot and the field `carried_from` (date of its source snapshot) (ADR-020 section 5.1, item 3). |

#### publication gate

| | |
|---|---|
| Definition | The condition under which the publish workflow advances the branch `published` (fast-forward) by a data-only commit holding the data of the checked commit of `main`: `tools/check_aggregation.py` reports no deviation and `tools/check_site.mjs` passes. |
| Source | Project definition; ADR-020 section 5.1, item 6. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Branch `published`; tools `tools/check_aggregation.py`, `tools/check_site.mjs`. |
| Decision | ADR-003, ADR-020. |
| Notes | A snapshot that fails the gate is committed to `main` but does not reach the website (ADR-020 section 6). Since the amendment of 14.12.2026 (ADR-020 section 10) `published` carries data-only commits: their tree holds only the published data paths (`tools/publication.py` of the private repository), no workflow file and no code. |

#### published snapshot

| | |
|---|---|
| Definition | The snapshot at the commit referenced by the branch `published` of the private repository, from which the Pages build reads the data. |
| Source | Project definition; ADR-020 section 5, item 2, and section 5.1, item 7. |
| Deprecated synonyms | «last complete snapshot reference» (ADR-003 wording). |
| Machine-readable names kept | Branch `published`; workflow `pages.yml`. |
| Decision | ADR-020. |
| Notes | `pages.yml` shall read the data from `published`, never from `main`. |

#### evidence

| | |
|---|---|
| Definition | The record published per host that substantiates the values of an organisation: per check the check status, measured value, method and the location it refers to (zone, register entry, URL or DNS query), with the measured addresses and the certificate. |
| Source | Project definition; `docs/DATA_CONTRACT.md`, entry `evidence/<level>-<id>.json`. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Files `evidence/<level>-<id>.json`; fields `chk`, `ips`, `cert`, `at`, `product`, `discovered`; field `evidence` in `uses`, `users_list` and `rests_on`; evidence `kind` values. |
| Decision | None (term recorded from use). |
| Notes | Distinct from **verification evidence**: the recorded result that shows that a requirement has been verified (mandate sections 14 and 15). |

#### product identification

| | |
|---|---|
| Definition | Text returned by a service in a standard connection that names the vendor, product or version of the software or appliance serving it; recorded by the radar from the HTTP response header fields `Server` and `X-Powered-By` of the HTTPS probe and from the first line of the SMTP greeting of the STARTTLS probe. |
| Source | Project definition; `docs/adr/ADR-036.md` D1; `docs/DATA_CONTRACT.md`, section «Product identification». |
| Deprecated synonyms | «banner» for the published value. |
| Machine-readable names kept | Evidence member `product` (`server`, `x_powered_by`, `withheld`); entity member `mail.detail[].mx` (`greeting`, `withheld`); raw batch members `http_sec.product`, `greeting`, `greeting_withheld`. |
| Decision | ADR-036 D1 (published as R1; supersedes ADR-026 section 3 item 3). |
| Notes | The text is chosen by the operator of the service and is not verified: it states what the service announces, not what it runs. A value that may contain an e-mail address is withheld (data contract PI-3). |

#### reported value

| | |
|---|---|
| Definition | A value or datum that originates from a community contribution or a self-disclosure and not from a measurement of the radar. |
| Source | Project definition; `docs/PRODUCT.md` section 15. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Field `origin` with values `measured`, `reported`; folder `data/reported/`; file `contributions.json`. |
| Decision | None. |
| Notes | Reported values shall never be mixed with measured values (`docs/PRODUCT.md` section 15, «Rules»). |

#### discovery source

| | |
|---|---|
| Definition | The source through which a host came into the scope of the radar: its name in a current certificate in Certificate Transparency under a domain of the organisation (`ct`), a resolving standard name under a domain of the organisation (`dns-standard`), or the host list of critical services (`listed`). |
| Source | Project definition; `docs/ARCHITECTURE.md` section 4.7.5 (private repository); `docs/DATA_CONTRACT.md`, entry `evidence/<level>-<id>.json`, member `discovered` (issue #321). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Hostname row and evidence member `discovered` with values `ct`, `dns-standard`, `listed`; resource member `disc`; configuration key `[discovery] standard_names_enabled`. |
| Decision | None (term recorded from use); enabling the source `dns-standard` awaits the decision of issue #321 and review #45. |
| Notes | The discovery source states why a host is rated, not who operates it: a name found in Certificate Transparency or through DNS under a domain of an organisation is attributed to that organisation by the domain. |

### 3.7 Protocols, registers and credentials

#### Certificate Transparency

| | |
|---|---|
| Definition | «an experimental protocol for publicly logging the existence of Transport Layer Security (TLS) certificates as they are issued or observed, in a manner that allows anyone to audit certificate authority (CA) activity and notice the issuance of suspect certificates as well as to audit the certificate logs themselves.» |
| Source | RFC 6962 (Experimental; obsoleted by RFC 9162, Experimental), Abstract. Signed certificate timestamp (SCT): RFC 6962, section 3.2. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Check `own.ct`; key `min_scts`; field `ct_stale`; `[sources]` values `crtsh`, `crtsh_db`, `certspotter`. |
| Decision | None (standard term). |
| Notes | Which of RFC 6962 and RFC 9162 is the reference for `own.ct` is not decided (STD-02). The radar also uses Certificate Transparency to discover hosts (`docs/RATING.md` section 1). |

#### Encrypted Client Hello

| | |
|---|---|
| Definition | «a mechanism in Transport Layer Security (TLS) for encrypting a ClientHello message under a server public key.» |
| Source | RFC 9849 (Proposed Standard, March 2026), Abstract; configuration structure: RFC 9849, section 4. Explanation for readers: [Encrypted Client Hello](https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello). |
| Deprecated synonyms | None; the abbreviation ECH may follow the full name. |
| Machine-readable names kept | Check `prv.ech`; field `ech`. |
| Decision | Project rule: ECH is called «Encrypted Client Hello» and linked to https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello. |
| Notes | `prv.ech` passes when the HTTPS resource record (RFC 9460) carries a structurally valid ECHConfigList of version 0xfe0d (`docs/RATING.md` section 2.D). |

#### UID

| | |
|---|---|
| Definition | Enterprise identification number (Unternehmens-Identifikationsnummer): the identifier of an enterprise in the Swiss UID register, written `CHE-` followed by nine digits. |
| Source | Project definition (ADR-023 section 3, item 9: «UIDG SR 431.03»). Source to be verified: article of the UIDG that defines the UID (Fedlex not readable from the verification environment, section 1, item 5). |
| Deprecated synonyms | «UID register entry» for the identifier. |
| Machine-readable names kept | Fields `uid`, `uid_name`; files `uids.json` (digits only), `uid/<digits>.json`; route `#/uid/<CHE-…>`. |
| Decision | ADR-023 section 3, item 9. |
| Notes | The register is operated by the Federal Statistical Office (FSO/BFS) (`docs/PRODUCT.md` section 8.1). |

#### LEI

| | |
|---|---|
| Definition | Legal Entity Identifier: the identifier of a legal entity in the global LEI system operated under GLEIF. |
| Source | Project definition. Source to be verified: ISO 17442. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Field `lei`; file `data/gleif/providers.json`. |
| Decision | None. |
| Notes | Matched to organisations via the UID (`entity.registeredAs`) (`docs/PRODUCT.md` sections 10 and 14). |

#### vLEI

| | |
|---|---|
| Definition | Verifiable LEI: a verifiable credential of the GLEIF vLEI ecosystem that is bound to an LEI and issued under the verifiable LEI (vLEI) Ecosystem Governance Framework. |
| Source | Project definition. Name: GLEIF, page «Introducing the vLEI Ecosystem Governance Framework» (retrieved 08.12.2026), which names the «verifiable LEI (vLEI) Ecosystem Governance Framework». Clause of the framework defining the credential: to be verified. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Fields `vlei`, `identity.vlei`; route `#/dienst/vlei`; register kind `vlei`; usage unit `holders`. |
| Decision | None. |
| Notes | Credential types in GLEIF's vLEI index used by the radar: QVI, Legal Entity (LE) and OOR credentials; ECR credentials are not in the index (`docs/PRODUCT.md` section 10). |

#### OOR credential

| | |
|---|---|
| Definition | Official Organizational Role vLEI credential: a vLEI role credential issued by a qualified vLEI issuer (QVI) to an official representative of a legal entity, stating the person's name and role. |
| Source | Project definition. GLEIF, page «Introducing the vLEI Ecosystem Governance Framework» (retrieved 08.12.2026): «Official Organizational Role vLEI Role Credentials (OOR vLEI Credentials)», issued «by a Qualified vLEI Issuer to official representatives of a Legal Entity». Clause of the framework: to be verified. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Fields `oor`, `oor_revoked`, `detail.holders[].oor`. |
| Decision | ADR-006 (D-OOR): names and roles of OOR credentials in GLEIF's vLEI index are published as GLEIF publishes them; revoked or removed names disappear at the next run; no history of names (R-OOR-1 to R-OOR-4). |
| Notes | This is the only exception, with swiyu Trust Registry names, to the rule never to publish personal data. `docs/PRODUCT.md` §14 states the rule since 08.12.2026 (section 8, C-05, resolved). |

#### swiyu

| | |
|---|---|
| Definition | The trust infrastructure of the Swiss Confederation with a public Base Registry and Trust Registry operated by the FOITT (BIT), through which issuers and verifiers exchange electronic credentials. |
| Source | Project definition; `docs/PRODUCT.md` section 3 and decisions 22.11.2026, 24.11.2026. Legal basis as summarised in `config/governance.toml:27-28`: BGEID Art. 1 Abs. 1 and Art. 2–3. Source to be verified: an official source stating that «swiyu» is the name of the trust infrastructure of the BGEID. |
| Deprecated synonyms | «application» for swiyu (swiyu is a building block of the trust infrastructure layer); «identity» or «E-ID» for swiyu. |
| Machine-readable names kept | Building block `trust.swiyu`; routes `#/dienst/swiyu`, `#/dienst/swiyu-sandbox`; register kind `swiyu`; file `data/swiyu/trust_registry.json`; fields `env`, `did`, `state_actor`. |
| Decision | `docs/PRODUCT.md` decisions 22.11.2026, 23.11.2026, 24.11.2026; ADR-006 (names in the Trust Registry are published). |
| Notes | (a) Environments: production `swiyu.admin.ch`, sandbox `swiyu-int.admin.ch`. Roles in the Trust Registry: issuer, verifier, or «issuer or verifier» where no role-specific statement substantiates the role (Trust Protocol 2.0). (b) swiyu is the infrastructure, not the identity (decision 14.12.2026, AQ-156): the identity of a person is the E-ID issued by means of it (entry «E-ID»). (c) The BGEID defines the trust infrastructure as the infrastructure provided by the Confederation for issuing, revoking, checking, storing and presenting electronic credentials ([BGEID Art. 1 Abs. 1 Bst. a](https://www.fedlex.admin.ch/eli/fga/2025/20/de#art_1), read 14.12.2026); the Act does not contain the name «swiyu». |

#### trust statement (swiyu)

| | |
|---|---|
| Definition | A statement of the swiyu Trust Registry: a JSON Web Token in JWS Compact Serialization, of a type identified by its `typ` and `profile_version`, about an actor identified by a DID (identity, verification query, protected issuance or protected verification authorisation) or about several actors (trust list statement). |
| Source | Trust Protocol 2.0, «Introduction» (trust statement, trust list statement, public statement), «JWT Format», «Statement types». |
| Deprecated synonyms | «certificate» or «credential» for a trust statement. |
| Machine-readable names kept | Statement kinds `identity`, `verification`, `issuance_auth`, `verification_auth`; fields `jti`, `issued_at`, `valid_from`, `expires_at`. |
| Decision | Decision of Daniel Saeuberli, 17.12.2026 («implement all five»); data contract 2.21.0. |
| Notes | (a) Trust Protocol 2.0 distinguishes trust statements (issued to one actor after a manual verification), trust list statements (applying to several subjects) and public statements (verification query public statements, issued without manual verification in most cases). The radar uses «statement» for all three. (b) The radar decodes statements without verifying their signatures (BL-056). |

#### statement validity

| | |
|---|---|
| Definition | The class of a swiyu statement at the time of fetching: valid, not yet valid, expired, malformed, revoked, suspended or status unknown, determined from its `nbf` and `exp` claims and, for statement types with a `status` claim, from the referenced status list. |
| Source | Data contract 2.21.0, «swiyu statement validity» SV-3; RFC 7519 sections 4.1.4, 4.1.5; draft-ietf-oauth-status-list-20 sections 7.1, 8.3. |
| Deprecated synonyms | «active» for valid (the registry's selection `filterActive` follows an undocumented criterion, SV-4); «verified» for valid (signatures are not verified). |
| Machine-readable names kept | Field `validity`, `list_validity`; values `valid`, `not_yet_valid`, `expired`, `malformed`, `revoked`, `suspended`, `status_unknown`. |
| Decision | Decision of Daniel Saeuberli, 17.12.2026. |
| Notes | Validity is a property at one instant (`fetched_at`); it is distinct from the status of a credential and from trust in the issuer of the statement (section 3.5). |

#### status list

| | |
|---|---|
| Definition | A token published by the status registry of the swiyu Base Registry that holds, per index, the status of each statement (or credential) referring to it: valid, invalid (revoked) or suspended. |
| Source | draft-ietf-oauth-status-list-20 sections 4, 5.1, 7.1, as profiled by Swiss Profile VC 1.0 «Token Status List (TSL) Draft 20». |
| Machine-readable names kept | Fields `status_lists`, `reason` values of SV-3. |
| Notes | The radar reads only status lists of the status registry of the environment and does not verify their signatures. |

#### non-compliance trust list

| | |
|---|---|
| Definition | The trust list statement of the swiyu Trust Registry that names actors the governing body flags as non-compliant, each with the time of flagging and a reason. |
| Source | Trust Protocol 2.0, «Non-Compliance Trust List Statement (ncTLS)»; «Compliant Actor Trust Marker (caTM)». |
| Machine-readable names kept | Register member `non_compliance`; provider member `flags`; fields `flagged_at`, `reason`. |
| Notes | The radar shows an entry as the registry publishes it; it does not establish the facts stated in the reason. |

#### protected issuance trust list

| | |
|---|---|
| Definition | The trust list statement of the swiyu Trust Registry that lists the credential types (`vct` values) which only issuers holding a protected issuance authorisation trust statement may issue. |
| Source | Trust Protocol 2.0, «Protected issuance», «Protected Issuance Trust List Statement (piTLS)». |
| Machine-readable names kept | Register member `protected_issuance`; fields `types`, `vct`, `issuers`. |
| Notes | The issuers shown are the subjects of valid authorisation statements for the type; the list itself names no issuer. |

#### DID log

| | |
|---|---|
| Definition | The JSON Lines file of a did:webvh or did:tdw DID that records each version of the DID with its time, parameters (among them `deactivated`) and DID document, published in the swiyu Base Registry. |
| Source | did:webvh 1.0, «The DID Log File»; did:tdw 0.3, «The DID Log File». |
| Machine-readable names kept | Member `log` of `swiyu/<id>.json`; fields `versions`, `deactivated`, `created`, `updated`, `structure`. |
| Notes | (a) The radar reads the log only for DIDs named in the Trust Registry, does not verify entry hashes or proofs, and records a failed request as «unknown», never as deactivated (data contract SV-6). (b) Base Registry: the registry of the FOITT that holds DIDs with their DID documents and the status lists; it holds no names or roles (pipeline docs/research/RES-SWIYU-SOURCES.md section 2.2). |

#### E-ID

| | |
|---|---|
| Definition | The electronic proof of identity for natural persons issued by the Confederation ([BGEID Art. 1 Abs. 1 Bst. c](https://www.fedlex.admin.ch/eli/fga/2025/20/de#art_1)); it is issued by the Federal Office of Police (fedpol) by means of the trust infrastructure as an electronic credential ([BGEID Art. 13](https://www.fedlex.admin.ch/eli/fga/2025/20/de#art_13): «Die E‑ID wird vom Bundesamt für Polizei (fedpol) mittels der Vertrauensinfrastruktur als elektronischer Nachweis ausgestellt.»). |
| Source | BGEID (BBl 2025 20), Art. 1 Abs. 1 Bst. c and Art. 13; conditions of issuance: Art. 18 Abs. 1 (read on Fedlex 14.12.2026). |
| Deprecated synonyms | «swiyu» for the E-ID. |
| Machine-readable names kept | `[[implementation]]` name `E-ID` (block `dpi.identity`, aspect `identity`) in `config/model.toml`. |
| Decision | Decision of Daniel Saeuberli, 14.12.2026 (AQ-156, issue #197): the E-ID is the identity building block for persons; swiyu is the infrastructure. |
| Notes | (a) Status of the Act: accepted in the popular vote of 28.09.2025, not yet in force; the Federal Council sets the date of entry into force (BGEID Art. 36 Abs. 2; `config/governance.toml`, law `bgeid`). (b) The decision describes the E-ID as a «verifiable credential»; the Act uses «elektronischer Nachweis» (electronic credential) and does not refer to a verifiable-credential data model. Whether the E-ID conforms to a specific verifiable-credential specification is not verified (section 9). |

#### DPI

| | |
|---|---|
| Definition | Digital public infrastructure: the layers trust infrastructure and identity, data exchange and value exchange of the layer model, whose building blocks many other services build on. |
| Source | Project definition (ADR-023 section 3, item 9; `docs/PRODUCT.md` decision 22.11.2026). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Layer group `dpi`; building blocks `dpi.*`. |
| Decision | ADR-023 section 3, item 9. |
| Notes | The UNDP grouping cited in `docs/PRODUCT.md` section 3 is not verified (AQ-158). |

#### GEVER

| | |
|---|---|
| Definition | Electronic records and process management (elektronische Geschäftsverwaltung) of the Swiss administration. |
| Source | Project definition (ADR-023 section 3, item 9). For the Federal Administration: Verordnung über die elektronische Geschäftsverwaltung in der Bundesverwaltung (GEVER-Verordnung, SR 172.010.441), Art. 2 (`config/governance.toml:130-142`). |
| Deprecated synonyms | None. The term is kept in German. |
| Machine-readable names kept | Host type `gever`; law id `gever`. |
| Decision | ADR-023 section 3, item 9. |
| Notes | The GEVER-Verordnung applies to the Federal Administration; cantons and municipalities have their own enactments, not yet recorded (`config/governance.toml:140`). A **GEVER application** is the software (Geschäftsverwaltungssystem) in the applications layer. |

### 3.8 Switching and legal effect

#### switch costs

| | |
|---|---|
| Definition | The costs of a switch of provider for a function beyond the effort, assessed for every function against the closed set of six categories: (1) duplicate licences during the parallel run; (2) data export and egress fees; (3) contract notice periods and minimum terms; (4) re-validation or re-certification (e.g. organisation validation by a new CA); (5) re-registration of users; (6) training. Each category carries a short text and sources where it applies and states «not applicable» otherwise. |
| Source | Project definition: decision of Daniel Saeuberli, 14.12.2026 (AQ-157, option A, recorded on issue #197). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Field `costs` of `providers.json` (`docs/DATA_CONTRACT.md`) and of `config/stack.toml` `[functions.*]`. |
| Decision | Decision of 14.12.2026 (AQ-157, issue #197). |
| Notes | (a) The set is closed: a cost outside the six categories is not assessed until the set is changed by decision. (b) `docs/DATA_CONTRACT.md` still defines `costs` as one free text per function; the per-category structure requires a change of the data contract in both repositories first, then of the drafts in `config/stack.toml` (all `approved = false`) and of the change plan view (section 8, C-21). (c) Used in US-064 (`docs/PRODUCT.md` §7). |

#### legally valid and enforceable

| | |
|---|---|
| Definition | Property of a digital transaction or declaration that carries legal effect and can be proven. Rendering of «rechtssicher» in «rechtssicherer Geschäfts- und Datenverkehr»: «legally valid and enforceable business and data transactions». |
| Source | Project definition: decision of Daniel Saeuberli, 14.12.2026 (AQ-162, option A, recorded on issue #197). |
| Deprecated synonyms | «legally secure», «legally certain», «with legal certainty» as renderings of «rechtssicher»; «legally compliant» for this concept. |
| Machine-readable names kept | None. |
| Decision | Decision of 14.12.2026 (AQ-162, issue #197). |
| Notes | (a) Examples given by the decision: the qualified electronic signature under ZertES and verifiable credentials that establish who acted. The ZertES defines the qualified electronic signature as «eine geregelte elektronische Signatur, die auf einem qualifizierten Zertifikat beruht» ([ZertES Art. 2 Bst. e](https://www.fedlex.admin.ch/eli/cc/2016/752/de#art_2)); the Obligationenrecht equates the qualified electronic signature combined with a qualified time stamp under the ZertES with the handwritten signature, subject to deviating statutory or contractual rules ([OR Art. 14 Abs. 2bis](https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de#art_14)). (b) Legal compliance is a separate property; it is covered by the legal bases of the governance view (`config/governance.toml`; «legal-basis register» in the decision). (c) The radar does not assess whether a transaction is legally valid and enforceable; the term describes the purpose of the trust infrastructure in `docs/PRODUCT.md` §3 and §5. |

#### standard terms

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (decision 6 on issue #412). |
| Definition | The contract terms a provider publishes for all customers (agreement or general terms, service terms, data processing terms, service level agreement). The contract of an organisation can deviate from them through an order form, an enterprise or framework agreement or a public buyer's own general terms. |
| Source | Project definition (decision of 22.12.2026, #412); research note RES-CONTRACT-TERMS section 3; VöB Art. 11 ([SR 172.056.11](https://www.fedlex.admin.ch/eli/cc/2020/127/de#art_11)) for the general terms of federal contracting authorities. |
| Deprecated synonyms | «contract terms» of a provider where the standard terms are meant. |
| Machine-readable names kept | `config/terms.toml`; `terms` of `providers.json` and `providers/<id>.json` (data contract 2.29.0). |
| Notes | (a) Published as references only: URL, retrieval date, SHA-256 of the retrieved text and the section of a clause per category of «switch costs»; no clause text. (b) Every view states that the organisation's own contract may differ. |

#### binding type

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (decision 7 on issue #412, option A). |
| Definition | For an item of the governance list: its kind (enactment, agreement, standard, recommendation) and, per addressee, whether it is binding, a recommendation, or binding once a competent authority declares it binding, each with the source that states it. |
| Source | Project definition (decision of 22.12.2026, #412). Sources of the rules: PublG Art. 8 and 11 ([SR 170.512](https://www.fedlex.admin.ch/eli/cc/2004/745/de#art_8)); framework agreement on the Digitale Verwaltung Schweiz Ziff. 2 Abs. 3 (BBl 2021 3030); EMBAG Art. 12 Abs. 1 ([SR 172.019](https://www.fedlex.admin.ch/eli/cc/2023/682/de#art_12)); eCH, «Verbindlichkeit von eCH-Standards»; BACS, «IKT-Minimalstandards». |
| Deprecated synonyms | «legal status» for a standard or a recommendation. |
| Machine-readable names kept | `kind`, `binding` of `governance.json` and `config/governance.toml` (data contract 2.29.0); effects `binding`, `recommendation`, `binding_if_declared`. |
| Notes | (a) The same document can be binding for one addressee and a recommendation for another (IKT-Minimalstandard by sector; eCH standards and EMBAG Art. 12). (b) Not set where no source is recorded. |

#### observed requirement (procurement)

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 22.12.2026 (decisions 1 to 5 on issue #407). |
| Definition | A requirement text that a public buyer states in a notice of public procurement, quoted as the complete field or criterion of the publication with its exact source. It is the buyer's requirement, not a requirement or a recommendation of the radar. Classes: mandatory (eligibility criterion, participation condition or requirement on the subject that a compliant offer must meet), award criterion, mentioned only; «not mentioned» is stated only by a recorded search. |
| Source | Project definition (decisions of 22.12.2026, #407); BöB Art. 27, 29, 30 and 35 ([SR 172.056.1](https://www.fedlex.admin.ch/eli/cc/2020/126/de#art_27)); research note RES-SIMAP-REQUIREMENTS section 6. |
| Deprecated synonyms | «procurement requirement» for an entry of the radar's good-practice catalogue (`config/practice.toml`). |
| Machine-readable names kept | `config/procurement.toml`; `procurement.json` (data contract 2.29.0); class values `mandatory`, `award_criterion`, `mentioned_only`, `not_mentioned`. |
| Notes | (a) Published only after approval and with the notice of the simap.ch API terms on every view. (b) Tender documents are not used. |

#### replaceability

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123). |
| Definition | Property of a building block of an organisation: the organisation can switch its provider without loss of data or function, because (a) its data can be exported in an open, documented format, (b) the interfaces used follow open standards, (c) at least one other provider meets the same requirements, and (d) the switch costs are known per category of «switch costs». |
| Source | Project definition (decision of 14.12.2026, #123); `docs/PRODUCT.md` lines 17, 46, 142, 590 («how replaceable», «substitutability»). |
| Deprecated synonyms | «substitutability» (`docs/PRODUCT.md`:590), «Ersetzbarkeit». |
| Machine-readable names kept | `config/stack.toml` `[functions.*]`; `providers.json` (substitutability per function). |
| Notes | Criteria (a) to (d) are assessed per function; an assessment is published only when approved (`approved = true`). |

#### source check

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 14.12.2026 (#123). |
| Definition | Verification, before publication, that every statement, value and item carries a source linking to the exact location (RFC section, article of an enactment, register entry, DNS query, certificate) and a check date; an item without such a source is published only as an assessment or not at all. |
| Source | Decision of Daniel Saeuberli of 22.11.2026 («Sources and verification»); REQ-CON-009. |
| Deprecated synonyms | «Quellenprüfung». |
| Machine-readable names kept | `sources`, `checked` members of curated configuration entries; `tools/check_repo.py` curated-statement checks. |
| Notes | «Working method» (RES-TERM-01, AQ-084) is retired: no source defines it and no requirement depends on it (decision of 14.12.2026, #123). |

#### sovereignty (digital)

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 21.12.2026 (definition on the start page of /v2). |
| Definition | Property of an organisation: its control plane reaches its services and dependencies, so that it can actively manage them and has options to change them; it can act digitally in its own name (digital agency); and the key strategic control points are under democratic control. |
| Source | Project definition (decision of 21.12.2026). Related terms: «control layer», «lever», «replaceability», «identity building block», «sovereign democratic control» (#411). |
| Deprecated synonyms | «Souveränität» as a general term without these elements. |
| Machine-readable names kept | Category key `sovereignty` (rating category; narrower: measured network, DNS, hosting and CA jurisdiction). |
| Notes | The rating category «sovereignty» measures part of this property; the definition is broader than what is rated. |

#### trust (digital)

| | |
|---|---|
| Status | **Approved** by Daniel Saeuberli 21.12.2026 (definition on the start page of /v2). |
| Definition | In the digital world, and for decisions increasingly taken autonomously, trust rests on verification: a machine or a person can check who acted, under which authority, and whether the data are authentic and unaltered. |
| Source | Project definition (decision of 21.12.2026). Related terms: «authentication», «verification», «identity building block». |
| Deprecated synonyms | – |
| Machine-readable names kept | None. |
| Notes | Verification by a machine or a person establishes authenticity and integrity of data and the authority of the actor as stated; it does not establish factual accuracy (EDITORIAL ED-15). |
### 3.9 Post-quantum measurements

Terms of the information measurements of `docs/PQC_SPECS.md` (proposals (1) to (6) of ADR-019; data contract «Post-quantum information»). The values they describe are not rated (REQ-F-057). The term «endpoint» is that of section 3.2.

#### base handshake

| | |
|---|---|
| Definition | The TLS handshake of the existing endpoint probe (`probe._handshake` with certificate verification) or of the existing STARTTLS probe (`mail.MailCheck._starttls`), performed with the default client context of the measuring interpreter. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1). |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | The post-quantum tests run after it and depend on its outcome (`not_applicable` where it did not complete). |

#### supported group

| | |
|---|---|
| Definition | A value of the IANA registry «TLS Supported Groups» offered in the `supported_groups` extension of a ClientHello. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1); RFC 9846 (Proposed Standard, July 2026) section 4.3.7. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Members of `groups` (`X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, `MLKEM768`); `pqc_caps.groups`. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Group names are those of the registry; MLKEM768 is defined by an Internet-Draft (draft-ietf-tls-mlkem-11), not by an RFC. |

#### key share

| | |
|---|---|
| Definition | A `KeyShareEntry` in the `key_share` extension of a ClientHello. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1); RFC 9846 section 4.3.8. |
| Deprecated synonyms | None. |
| Machine-readable names kept | `pqc_caps.base_hello.key_shares`. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | A client can list a group in `supported_groups` without sending a key share for it. |

#### accepted (key exchange)

| | |
|---|---|
| Definition | Outcome of a handshake in which the client offered exactly one supported group with a key share for it and the handshake completed with that group (`ssl.SSLSocket.group()` returns its name). |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Value `accepted` of `groups`. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Distinct from «selected». Acceptance of a group does not establish the security of the connection and is not post-quantum authentication. |

#### selected (key exchange)

| | |
|---|---|
| Definition | Outcome of a handshake in which the client offered several key shares and the handshake completed with the named group. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Values `preferred`, `enabled` (mail `pq`; `sec.pqc`). |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Used for the server preference tests (M-B of the mail measurement; preference test of `sec.pqc`). |

#### HelloRetryRequest

| | |
|---|---|
| Definition | The ServerHello with the special Random value by which the server requests a key share for a group the client listed in `supported_groups` without a key share. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1), after RFC 9846 sections 4.2.1 and 4.2.4 as cited there. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Member `hrr`, values `hrr_pq`, `no_hrr`. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | The `ssl` module gives no indication of a HelloRetryRequest; it is inferred from completion with X25519MLKEM768 after a ClientHello with a key share for X25519 only (RFC 9846 section 4.2.1). Abbreviation HRR. |

#### large ClientHello

| | |
|---|---|
| Definition | A ClientHello that carries a key share for a group containing ML-KEM. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1); group list of `docs/PQC_SPECS.md` section 2.3. |
| Deprecated synonyms | None. |
| Machine-readable names kept | Member `large_hello`, `tries[].hello` value `large`; client group string G-LARGE. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Informative: such a ClientHello has 1 384 to 1 865 bytes with TLS 1.3 only, and can exceed one TCP segment (1 460 bytes on a path with an MTU of 1 500 bytes and IPv4 without options). A ClientHello without such a key share is «small» (`tries[].hello` `small`). |

#### failure class

| | |
|---|---|
| Definition | The closed classification of a handshake or session that did not complete: `connect_timeout`, `refused`, `unreachable`, `alert`, `handshake_timeout`, `reset`, `eof`, `local`, `smtp`, `other`. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1); section 2.5 (REQ-F-060). |
| Deprecated synonyms | None. |
| Machine-readable names kept | Member `fail` of a post-quantum value object; `tries[].fail`; `pqc_load.*.fail`. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Distinct from the error classes of the endpoint probe (`observations[].error_class`, ADR-043), which use other names for overlapping conditions. |

#### measurement origin

| | |
|---|---|
| Definition | The network from which the probe runs: a GitHub-hosted runner. |
| Source | Project definition, `docs/PQC_SPECS.md` section 1.3 (version 1.1); `config/sources.toml`; ADR-019 E7. |
| Deprecated synonyms | None. |
| Machine-readable names kept | None. |
| Decision | Decision of Daniel Saeuberli, 21.12.2026 (`docs/PQC_SPECS.md` approved; OP-PQC-23). |
| Notes | Values such as `intolerant`, `rejected` and `undetermined` are observations from the measurement origin; they do not identify whether the server, a middlebox or the path caused them. |

## 4 Abbreviations

| Abbreviation | Expansion | Source or entry |
|---|---|---|
| ADR | architecture decision record | ADR-001 |
| AGOV | Name of the authentication service of the Swiss federal administration; expansion not stated in project sources | `docs/PRODUCT.md` section 3 |
| AQ | identifier prefix of an entry of the ambiguity and open-question register | `docs/assessment/OPEN_QUESTIONS.md` |
| AS | autonomous system | RFC 1930, section 3; entry «autonomous system» |
| ASN | autonomous system number | entry «autonomous system» |
| BABS | Bundesamt für Bevölkerungsschutz (Federal Office for Civil Protection) | section 5 |
| BCP | Best Current Practice (RFC series) | RFC Editor |
| BFS | Bundesamt für Statistik (Federal Statistical Office, FSO) | section 5 |
| BGEID | Bundesgesetz über den elektronischen Identitätsnachweis und andere elektronische Nachweise (E-ID-Gesetz) | `config/governance.toml:15-16` |
| BIT | Bundesamt für Informatik und Telekommunikation (Federal Office of Information Technology, Systems and Telecommunication, FOITT) | section 5 |
| BL | identifier prefix of a backlog item | `docs/assessment/BACKLOG.md` |
| CA | certification authority | RFC 5280 |
| CAA | Certification Authority Authorization (DNS resource record) | RFC 8659, Abstract |
| CCADB | Common CA Database | `docs/RATING.md:50` |
| CDN | content delivery network | – |
| CRL | certificate revocation list | RFC 5280 |
| CT | Certificate Transparency | RFC 6962; entry «Certificate Transparency» |
| DANE | DNS-Based Authentication of Named Entities | RFC 6698 (title) |
| DID | decentralised identifier | Source to be verified: W3C Decentralized Identifiers (DIDs) |
| DKIM | DomainKeys Identified Mail | RFC 6376 (title) |
| DMARC | Domain-based Message Authentication, Reporting, and Conformance | RFC 7489 (Informational; obsoleted by RFC 9989, 9990, 9991; STD-02) |
| DNS | Domain Name System | RFC 9499 |
| DNSSEC | DNS Security Extensions | RFC 4033, Abstract |
| DoH | DNS Queries over HTTPS | RFC 8484 (title) |
| DPI | digital public infrastructure | entry «DPI» |
| DV, OV, IV, EV | domain, organization, individual, extended validation | entry «validation level» |
| ECH | Encrypted Client Hello | RFC 9849; entry «Encrypted Client Hello» |
| ECR | Engagement Context Role (vLEI credential) | GLEIF EGF overview page |
| EEA | European Economic Area | – |
| fedpol | Bundesamt für Polizei (Federal Office of Police) | BGEID Art. 13; section 5 |
| E-ID | electronic proof of identity for natural persons under the BGEID | BGEID Art. 1 Abs. 1 Bst. c; entry «E-ID» |
| FSO | Federal Statistical Office (BFS) | section 5 |
| FOITT | Federal Office of Information Technology, Systems and Telecommunication (BIT) | section 5 |
| GEVER | elektronische Geschäftsverwaltung (electronic records and process management) | entry «GEVER» |
| GLEIF | Global Legal Entity Identifier Foundation | – |
| HRR | HelloRetryRequest | RFC 9846; entry «HelloRetryRequest» |
| gTLD | generic top-level domain | – |
| HSTS | HTTP Strict Transport Security | RFC 6797, Abstract |
| I14Y | interoperability platform operated by the FSO under EMBAG Art. 14 | `config/governance.toml` (law `embag`) |
| IAM | identity and access management | entry «identity and access management» |
| KERI | Key Event Receipt Infrastructure | Source to be verified |
| LE | Legal Entity (vLEI credential type) | entry «vLEI» |
| LEI | Legal Entity Identifier | entry «LEI» |
| MTA | mail transfer agent | RFC 8461 |
| MTA-STS | SMTP MTA Strict Transport Security | RFC 8461, Abstract |
| MX | mail exchanger (DNS resource record) | – |
| OIDC | OpenID Connect | OpenID Connect Core 1.0; entry «authentication» |
| OCSP | Online Certificate Status Protocol | RFC 6960 (title) |
| OOBI | out-of-band introduction (KERI) | Source to be verified |
| OR | Obligationenrecht (Code of Obligations), SR 220 | section 2 |
| OOR | Official Organizational Role (vLEI credential) | entry «OOR credential» |
| PKI | public key infrastructure | RFC 5280 |
| PQC | post-quantum cryptography | `docs/RATING.md` section 2.C |
| QES | qualified electronic signature | `docs/PRODUCT.md` section 5.1 |
| QVI | Qualified vLEI Issuer | GLEIF EGF overview page |
| RDAP | Registration Data Access Protocol | RFC 7480, Abstract |
| RFC | Request for Comments | RFC Editor |
| RIR | regional internet registry | RFC 7020, section 3; entry «regional internet registry» |
| RVOV | Regierungs- und Verwaltungsorganisationsverordnung (Government and Administration Organisation Ordinance), SR 172.010.1 | `docs/EXTERNAL_SERVICES.md` |
| SAML | Security Assertion Markup Language | OASIS SAML 2.0 Core (title); entry «authentication» |
| SBOM | software bill of materials | `docs/DEPENDENCIES.md`, DEP-REQ-04 (CycloneDX 1.5) |
| SCIM | System for Cross-domain Identity Management | RFC 7643, RFC 7644 (titles); entry «identity and access management» |
| SCT | signed certificate timestamp | RFC 6962, section 3.2 |
| SKI | Schutz kritischer Infrastrukturen (protection of critical infrastructures; national strategy of the BABS) | `docs/RATING.md` section 5 |
| SNI | Server Name Indication | RFC 6066, section 3 |
| SPF | Sender Policy Framework | RFC 7208 (title) |
| SR | Systematische Rechtssammlung (Classified Compilation of Federal Legislation) | section 5 |
| STARTTLS | SMTP service extension for TLS | RFC 3207 (title: «SMTP Service Extension for Secure SMTP over Transport Layer Security») |
| TLD | top-level domain | – |
| TLS | Transport Layer Security | RFC 8446 (obsoleted by RFC 9846 per STD-02) |
| TLS-RPT | SMTP TLS Reporting | RFC 8460, Abstract |
| TLSA | TLS certificate association (DNS resource record of DANE) | RFC 6698 |
| UA | User-Agent (HTTP request header field); prefix of local identifiers UA-1 to UA-6 in `docs/EXTERNAL_SERVICES.md` | RFC 9110, section 10.1.5 |
| UID | Unternehmens-Identifikationsnummer (enterprise identification number) | entry «UID» |
| UIDG | Bundesgesetz über die Unternehmens-Identifikationsnummer, SR 431.03 | ADR-023 section 3, item 9; full title to be verified |
| vLEI | verifiable LEI | entry «vLEI» |
| ZertES | Bundesgesetz über Zertifizierungsdienste im Bereich der elektronischen Signatur und anderer Anwendungen digitaler Zertifikate (Bundesgesetz über die elektronische Signatur), SR 943.03 | Fedlex, title verified 14.12.2026 (section 2) |

Identifier prefixes for requirements and architecture elements (`REQ-F`, `REQ-Q`, `REQ-SEC`, `REQ-PRIV`, `REQ-IOP`, `REQ-OPS`, `REQ-CON`, `RAT`, `DCR`, `SN`, `PER`, `US`, `PD`, `AST`, `TA`, `TB`, `THR`, `PA`, `VP`, `AV`, `CR`) and the prefixes already in use (`STD`, `SEC`, `DAT`, `ARC`, `OPS`, `ISS`, `DEP`, `VER`, `CMP`, `LIC`, `DC`, `EXT`, `EXT-REQ`, `DEP-REQ`, `DEP-OPEN`, `RES-EXT`, `MV`, `BT`, `PY`, `AC`, `OP`, `OR`, `SP`, `IN`) are defined in ADR-022 section 5.1 and section 6. `RES` denotes a research item (e.g. RES-DOM, RES-TERM-01).

Entries marked «–» in the source column are expansions without a cited source in this version; they carry no normative content.

## 5 Official German names used in this glossary

ADR-017 L5: official German names stay German; the glossary carries an English gloss. This table covers the names used in this glossary. A complete list of the German names used in the project (BABS sectors, all enactments, authority names) is not yet compiled (outstanding item, section 9).

| German name | English gloss |
|---|---|
| Bundesamt für Bevölkerungsschutz (BABS) | Federal Office for Civil Protection |
| Bundesamt für Polizei (fedpol) | Federal Office of Police |
| Bundesamt für Informatik und Telekommunikation (BIT) | Federal Office of Information Technology, Systems and Telecommunication (FOITT) |
| Bundesamt für Statistik (BFS) | Federal Statistical Office (FSO) |
| Bundesgesetz über den elektronischen Identitätsnachweis und andere elektronische Nachweise (E-ID-Gesetz, BGEID) | Federal Act on the Electronic Proof of Identity and Other Electronic Credentials |
| Bundesgesetz über Zertifizierungsdienste im Bereich der elektronischen Signatur und anderer Anwendungen digitaler Zertifikate (Bundesgesetz über die elektronische Signatur, ZertES) | Federal Act on Certification Services in the Field of Electronic Signatures and Other Applications of Digital Certificates (English gloss of the project, not an official title) |
| elektronischer Nachweis | electronic credential (BGEID) |
| Obligationenrecht (OR) | Code of Obligations |
| rechtssicher | legally valid and enforceable (entry «legally valid and enforceable») |
| Vertrauensinfrastruktur | trust infrastructure (BGEID Art. 1 Abs. 1 Bst. a) |
| Verordnung über die elektronische Geschäftsverwaltung in der Bundesverwaltung (GEVER-Verordnung) | Ordinance on Electronic Records and Process Management in the Federal Administration |
| Geschäftsverwaltungssystem | records and process management system |
| Regierungs- und Verwaltungsorganisationsverordnung (RVOV) | Government and Administration Organisation Ordinance |
| Systematische Rechtssammlung (SR) | Classified Compilation of Federal Legislation |
| Unternehmens-Identifikationsnummer (UID) | enterprise identification number |
| Verwaltungseinheit | administrative unit |

## 6 Open terms

The following terms are not defined. They shall not be used in normative text until resolved. Each row names its open question.

| Id | Term | Status | Owner | Open questions |
|---|---|---|---|---|
| RES-TERM-01 | «Swiss control» («Schweizer Kontrolle», «in der Schweiz kontrolliert»), «control layer» («Kontrollschicht»), «lever» («Hebel»), «replaceability», «working method» | Research item opened by ADR-023 section 3, item 3. Not defined; no normative use until resolved. Requirements that depend on these terms (sovereignty concepts in `docs/PRODUCT.md`) cannot be written in verifiable form until then (ADR-023 section 6). | Daniel Saeuberli | AQ-018, AQ-022, AQ-084 Definitions of «Swiss control», «control layer» and «lever» proposed 09.12.2026 (section 3.4; ADR-030 item F); «replaceability» approved and «working method» retired 14.12.2026 (#123). |
| OT-01 | «private» («Bei Privaten»): private-sector organisations, private-sector operators or private individuals | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-010 |
| OT-02 | «Grundbaustein» (basic building block) and «Grunddienste» (basic services): synonymous or distinct | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-025 |
| OT-03 | «Werteaustausch» (value exchange): definition; whether it equals digital payments. Distinct from «value» (ADR-009 section 10, R-3). | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-158 |
| OT-04 | «rot» (red) in the user stories: whether it denotes the traffic light red | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-154 |
| OT-05 | «29 Einheiten» (units) in issue #114: what the units are. In prose «unit» is deprecated for «organisation» (ADR-023 section 3, item 2); the meaning in #114 is a question of fact about the issue text. | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-238 |
| OT-06 | «Security» and «Gesamtwert» (overall score) in issue #114: category value of connection security or overall value | Open (ADR-023 section 3, item 9). | Daniel Saeuberli | AQ-243 |
| OT-07 | «authority» («Autorität»), «agency», «delegation», «representation» | Not decided by ADR-023 (section 3, item 4 lists neither). Recorded here so that the terms are not used normatively without definition. The decision of 14.12.2026 (AQ-156) uses «digital agency», «delegation» and «representation» in the definition of the identity building block without defining them. | Daniel Saeuberli | AQ-141 |
| OT-08 | Canonical display name of each category and check (variants recorded under STD-12) | Not decided by ADR-009 or ADR-023. Decided for the category `privacy` only: German «Verbindungsschutz», English «Connection privacy» (Daniel Saeuberli, 14.12.2026, issue #362; `docs/EDITORIAL.md` section 4). Open for the other categories and for the checks. | Daniel Saeuberli | STD-12 (no AQ) |
| OT-09 | «seat», «jurisdiction», «local» in the sovereignty rules | Definitions proposed 09.12.2026 (section 3.4; ADR-030 item F); approval pending (STD-03). | Daniel Saeuberli | AQ-022 (related) |

OT-07 to OT-09 are additions of this glossary to the list of ADR-023 section 3, item 9; their identifiers are local to this document.

## 7 Answers to the linked open questions

| AQ | Subject | Answered by | Status |
|---|---|---|---|
| AQ-001 | «Die Karte» and «Der Radar» for the product | radar; map view; former map | Answered (ADR-009 T1). |
| AQ-010 | «Bei Privaten» | organisation (rated party); OT-01 | Open for «private». |
| AQ-011 | «UID-Eintrag» | UID | Answered (ADR-023 section 3, item 9); article of the UIDG to be verified. |
| AQ-018 | Control layer as layer or as view | RES-TERM-01 | Open. |
| AQ-022 | «Swiss control» undefined | RES-TERM-01; domicile | Open for «Swiss control»; domicile defined. |
| AQ-025 | «Grundbaustein» / «Grunddienste» | OT-02 | Open. |
| AQ-036 | «Wert» of an organisation | value | Answered (ADR-009 T5). |
| AQ-057 | «Posture» undefined | posture | Answered (ADR-009 T6). |
| AQ-061 | GEVER undefined | GEVER | Answered (ADR-023 section 3, item 9). |
| AQ-079 | «Login» as provider type and as capability | service; authentication | Partly: login is a service; its use as provider type is open. |
| AQ-084 | Control layer, levers, replaceability, working method | RES-TERM-01 | Resolved 14.12.2026 (#123): control layer, lever and replaceability approved; working method retired. |
| AQ-108 | DPI undefined | DPI | Answered (ADR-023 section 3, item 9). |
| AQ-129 | Identity / identifier not distinguished | identity; identifier; identification | Answered (ADR-023 section 3, item 4); ISO source to be verified; description of `dpi.identity` recorded as conflict C-10. |
| AQ-141 | «Authority» and «agency» | authorisation; OT-07 | Partly: authorisation defined; authority, agency, delegation, representation open. |
| AQ-143 | «verdichtete Werte» | value (note e) | Answered as terminology; method in `docs/AGGREGATION.md`. |
| AQ-156 | «Own login»: identity provider for federated sign-in or accounts administered by the organisation | identity building block; authentication; identity and access management | Answered (decision 14.12.2026, issue #197): two access criteria. |
| AQ-157 | Costs of a switch beyond the effort | switch costs | Answered (decision 14.12.2026, issue #197): closed set of six categories; data contract change pending. |
| AQ-154 | «rot» | traffic light; OT-04 | Open. |
| AQ-158 | «Werteaustausch» | OT-03 | Open. |
| AQ-162 | «rechtssicher» | legally valid and enforceable | Answered (decision 14.12.2026, issue #197). |
| AQ-159 | «Prüfung»: contribution review or technical check | check; review | Proposal: two concepts, «check» and «review»; confirmation by the owner open. |
| AQ-192 | «prüfen» / «validieren» in issue #53 | verification; validation; validation level | Partly: terms distinguished; whether #53 denotes distinct actions is open. |
| AQ-238 | «29 Einheiten» in issue #114 | organisation; OT-05 | Open. |
| AQ-243 | «Security» and «overall score» in issue #114 | value; category; score; OT-06 | Partly: «score» is internal, the result is «value»; meaning in #114 open. |

## 8 Recorded conflicts with the decided terms

The following deviations of existing artefacts from the decided terms were found on 08.12.2026 (C-01 to C-18) and 14.12.2026 (C-19 to C-21). They are recorded, not resolved; documents are aligned when next edited (ADR-023 section 5, item 1). Changes to `docs/RATING.md` and `config/settings.toml` follow ADR-022 section 5.1, item 9.

| Id | Location | Deviation | Decided term |
|---|---|---|---|
| C-01 | `docs/RATING.md:15-17, 23, 140-144, 161-166, 198, 208-212` | «resource» for the rated object | host (ADR-009 T3) |
| C-02 | `docs/RATING.md:43` | domicile defined as «the country of the company that controls the service» | domicile (ADR-009 T8; ADR-023 section 5, item 4) |
| C-03 | `docs/RATING.md:56-57` | network domicile described as «registration country of the autonomous system»; the implementation reads the prefix country code (RES-DOM section 1) | domicile |
| C-04 | `docs/RATING.md:19` | endpoint defined without port | endpoint (ADR-023 section 3, item 1) |
| C-05 | `docs/PRODUCT.md` §14 | «The radar shows only counts, never names.» Resolved 08.12.2026: replaced by the ADR-006 rule. | OOR credential (ADR-006 R-OOR-5) |
| C-06 | ADR-009 section 9.2, T6 | posture defined as «the whole assessment», while «assessment» is a decided term with another meaning (ADR-023 section 3, item 4) | posture; assessment |
| C-07 | ADR-023 section 3, item 2; `src/tlsmap/public.py:30`; `docs/DATA_CONTRACT.md` entry `index.json` | level named «services» in prose; machine value `organisation`; «services» collides with «service» (a function), `organisation` with «organisation» (every rated party) | level |
| C-08 | ADR-023 section 3, item 5; `config/stack.toml:36-102` | `[functions.*]` is named as the key of «service», but its keys (`dns`, `ca`, `send`, `mail`, `idp`, `cloud`, `saas`) denote supply functions, not services such as website or login | service |
| C-09 | ADR-023 section 3, item 7(b); `docs/RATING.md:237`; `config/settings.toml:244`; `src/tlsmap/mail.py:222` | `mail.mx` rates the «domicile of the mail servers' networks» with the same network data as `sov.hosting`, but ADR-023 names only `sov.hosting` and `sov.dns` | domicile |
| C-10 | `docs/PRODUCT.md:460` | building block «identity» described as «digital capacity to act», covering identity, authorisation and representation. Resolved 14.12.2026: the building block is the term «identity building block» (decision AQ-156), distinct from «identity». | identity; identity building block |
| C-11 | `docs/assessment/`; mandate section 19 | «assessment» for the project's review of its artefacts | assessment |
| C-12 | `docs/PRODUCT.md:15` and further occurrences | «map» for the product | radar (ADR-009 T1) |
| C-13 | `docs/PRODUCT.md:106, 118, 134, 157` | «commune» | municipality (ADR-023 section 3, item 9) |
| C-14 | `docs/PRODUCT.md:700, 702, 703, 705` | «score» in the specification of user-facing texts of the widget and the browser extension | value; score (ADR-023 section 3, item 6) |
| C-15 | `docs/DATA_CONTRACT.md:557, 576` | «Scores 0–100», «A score of `0`» in prose; `docs/DATA_CONTRACT.md` is not among the documents where «score» may appear | value |
| C-16 | `config/settings.toml:54, 208` | «hostname», «Resource weight» in comments | host |
| C-17 | `docs/AGGREGATION.md:34-43` | table «Services and their objects» lists building blocks and infrastructure services (data exchange, identity (swiyu), payments) as services | service; infrastructure service |
| C-18 | ADR-022 sections 5.1 item 7 and 10; ADR-023 sections 3 item 10 and 10 | Resolved 08.12.2026: ADR-024 to ADR-026 and the register rows for ADR-022 to ADR-026 were committed together with the ADRs (`docs/adr/README.md`). | – |
| C-19 | `docs/PRODUCT.md:79`; `docs/AGGREGATION.md:20, 42`; `config/model.toml` `[[implementation]]` «swiyu» (`also` aspect `identity` of `dpi.identity`) | swiyu listed as an example of identity («E-ID, swiyu, vLEI»; «Identity (swiyu)»); in `config/model.toml` the `also` aspect is a machine value whose consistency with the decision is to be reviewed (the Trust Registry carries identity trust statements of registered parties) | swiyu; identity building block (decision 14.12.2026, AQ-156) |
| C-20 | `config/model.toml` `[[control]]` for `cloud.platform`; issue #63 row 6 before 14.12.2026 | lever «Sign-in runs through the organisation's login» does not separate the two access criteria (draft, `approved = false`) | authentication; identity and access management (AQ-156) |
| C-21 | `docs/DATA_CONTRACT.md`, `providers.json` field `costs`; `config/stack.toml` `[functions.*] costs` | free text per function instead of the six switch-cost categories | switch costs (AQ-157) |

## 9 Outstanding items of this version

1. ISO candidate sources (ISO/IEC 24760-1, ISO/IEC 27000, ISO/IEC 17000, ISO 9000) and ISO 17442: edition and clause not verified; entries carry «source to be verified».
2. UIDG article defining the UID, swiyu naming source, CA/Browser Forum Baseline Requirements clauses, W3C DID and KERI sources: not verified.
3. Complete list of German official names with English glosses (ADR-017 L5): not compiled.
4. Copy to the public repository and the identity check of `tools/check_repo.py` (ADR-023 V2): performed; `check_glossary()` verifies that both copies are identical (status corrected 09.12.2026).
5. Owner review of the proposal in the entry «review» (AQ-159) and of the open terms OT-07 to OT-09.
6. Entry «E-ID»: whether the E-ID conforms to a specific verifiable-credential specification (the decision says «verifiable credential», the BGEID says «elektronischer Nachweis») is not verified; the BGEID is not yet in force.
7. Entry «switch costs»: the data contract change of `costs` to the six categories (both repositories), the restructuring of `config/stack.toml` `[functions.*]` and the checklist in the change plan view are outstanding (C-21).
8. Conflicts C-19 and C-20 are recorded, not resolved: `docs/PRODUCT.md:79` (in place only), `docs/AGGREGATION.md`, `config/model.toml` (`[[implementation]]` «swiyu», `[[control]]` for `cloud.platform`, review #63).
9. English title of the ZertES and of the Obligationenrecht: project glosses; official English titles, where published, not verified.

## 10 Change record

| Version | Date | Change | Kind |
|---|---|---|---|
| 1.0 | 08.12.2026 | First issue: terms of ADR-009 T1 to T8 and ADR-023 section 3; abbreviations; open terms; answers to the linked AQ entries; recorded conflicts. | normative |
| 1.0.1 | 12.12.2026 | Line references into `config/settings.toml` and `src/tlsmap/pipeline.py` renumbered after the change of BL-055 (issue #175); statements unchanged. | editorial |
| 1.1.0 | 12.12.2026 | Term «product identification» added (section 3.6); field `product` added to the term «evidence» (ADR-036 D1, issue #372). | normative (addition) |
| 1.2.0 | 12.12.2026 | Term «discovery source» added (section 3.6); field `discovered` added to the term «evidence»; line reference into `src/tlsmap/pipeline.py` renumbered (issue #321). | normative (addition) |
| 1.3.0 | 14.12.2026 | Term «deployment status» added (section 3.3; issue #403, ADR-040). | normative (addition) |
| 1.4.0 | 14.12.2026 | Decisions of 14.12.2026 on AQ-156, AQ-157 and AQ-162 (issue #197): terms «identity building block», «identity and access management», «E-ID» (sections 3.5, 3.7), «switch costs» and «legally valid and enforceable» (new section 3.8) added; entries «identity», «authentication» and «swiyu» supplemented (notes, deprecated synonyms; definitions unchanged); sources BGEID, ZertES, OR, RFC 7643, RFC 7644, OASIS SAML 2.0 Core and OpenID Connect Core 1.0 added (sections 1, 2); ZertES expansion corrected; abbreviations fedpol, OIDC, OR, SAML, SCIM added; conflict C-10 resolved, C-19 to C-21 recorded; OT-07 note; outstanding items 6 to 9. | normative (addition) |
| 1.4.1 | 14.12.2026 | Entry «publication gate»: definition and notes follow the amendment of ADR-020 (section 10, data-only branch `published`, issue #170); the condition itself is unchanged. | clarification |
| 1.5.0 | 15.12.2026 | Entry «deployment status»: status **unreachable** added and the definition of **ct_only** stated by the TCP connection; machine-readable names and notes (d) to (f) added (ADR-043; data contract 2.19.0). | normative (addition) |
| 1.6.0 | 17.12.2026 | Terms «trust statement (swiyu)», «statement validity», «status list», «non-compliance trust list», «protected issuance trust list» and «DID log» added (section 3.7); sources RFC 7519, Trust Protocol 2.0, Swiss Profile VC 1.0, draft-ietf-oauth-status-list-20, did:webvh 1.0 and did:tdw 0.3 added (section 2); data contract 2.21.0, decision of Daniel Saeuberli, 17.12.2026. | normative (addition) |
| 1.7.0 | 21.12.2026 | Section 3.9 «Post-quantum measurements» added with the terms of `docs/PQC_SPECS.md` section 1.3: «base handshake», «supported group», «key share», «accepted (key exchange)», «selected (key exchange)», «HelloRetryRequest», «large ClientHello», «failure class», «measurement origin»; the term «endpoint» of that section is the existing entry (section 3.2), whose notes name the use (OP-PQC-23; specification approved by Daniel Saeuberli, 21.12.2026; data contract 2.25.0). | normative (addition) |
| 1.8.0 | 22.12.2026 | Terms «sovereign democratic control», «Swiss public body», «governance control», «technical control», «control chain», «public stake», «foreign public body» and «lever statement» added (section 3.4), from `docs/DEMOCRATIC_CONTROL.md` section 1.3 as approved with the decisions of Daniel Saeuberli of 22.12.2026 (issue #411; OP-DC-17); data contract 2.28.0. | normative (addition) |
| 1.9.0 | 22.12.2026 | Terms «standard terms», «binding type» and «observed requirement (procurement)» added (section 3.8; decisions of 22.12.2026 on issues #407 and #412; data contract 2.29.0). | normative (addition) |
