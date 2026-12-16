# Trust & Sovereignty Posture rating – proposal v0.1 (draft for discussion; rating rules version 0.3.0)

> Code, configuration and data files named in this document are kept in the
> non-public pipeline repository; see README.md.

This document proposes how the Trust & Sovereignty Posture checks are combined into a
rating. It implements the four check categories of the Trust & Sovereignty Posture concept
(V 0.3, August 2026) and the requirements stated there: checks are automated,
run by a party external to the checked resource, combine into a weighted
compound score, and every check execution is logged.

All weights and thresholds below are parameters in `config/settings.toml`
(`[trust_posture]`). They are proposals for the body that will own the standard
to confirm or change. Version history: 0.2.0 of 14 December 2026 adds the deployment status rule (section «Hosts that do not answer»; docs/adr/ADR-040.md); 0.1.1 of 9 December 2026 marked rules in use before their review as provisional (docs/adr/ADR-030.md item G); 0.1.0 of 8 December 2026 is the first stated version (docs/adr/ADR-024.md). 0.3.0 of 14 December 2026 makes a check whose lookup or request failed «not assessed» instead of failed (section 2, first paragraph; docs/adr/ADR-041.md).

## 1. What is rated

A **resource** is a hostname under an entity's domain that resolves in public
DNS (for example `www.zg.ch`, `login.stadtzug.ch`). Hostnames come from
Certificate Transparency; see [METHOD.md](../METHOD.md) for discovery. Since rating rules 0.2.0 a resource counts towards the values of its entity only when the live probe saw it serve a certificate (section «Hosts that do not answer»).

An **endpoint** is one address (A or AAAA record) of a resource. Live checks
connect to every endpoint with the resource's name as SNI, because a resource
is only as trustworthy as its weakest address.

A resource is **critical** when its name indicates login, portals, e-services,
mail, VPN, payment, tax or voting (`[critical]` in the settings).

## 2. Checks

Each check gives **pass** (1 point), **partial** (0.5), **fail** (0) or
**n/a** (not assessable; excluded from the score). Since rating rules 0.3.0 (decision Daniel Saeuberli, 14 December 2026; docs/adr/ADR-041.md; reviewed under #45 after implementation, provisional until then; `failure_not_assessed` in the settings) a check whose lookup or request failed is **n/a**, with evidence starting «not assessed:» that names the failed query or request, and never **fail**. A DNS answer establishes that a record is absent only with the response code NOERROR and no record of the queried type, or with NXDOMAIN; SERVFAIL, REFUSED, any other response code and a query that no resolver answered establish nothing. This applies to own.caa (a CAA query of the name or of a parent failed before a record was found), prv.ech (the HTTPS query failed), own.sectxt (section «security.txt») and the mail checks (section «Mail»). A host whose address query failed is not in use and not rated, and is not counted as absent from DNS. The rule is applied when a batch is measured; batches measured before keep their check statuses.

### A. Ownership visibility and protection

| ID | Check | Pass | Partial | Fail | Weight |
|---|---|---|---|---|---|
| own.identity | Identity-validated certificate on every endpoint | all endpoints serve OV or EV | some do | none (DV only) | 3 |
| own.revocation | Live revocation status, checked by the auditor (browsers mostly don't) | OCSP or CRL says good for all | – | – (revoked is a knock-out) | 2 |
| own.dnssec | DNSSEC validates the A/AAAA answer | validated | – | not signed or not validating | 2 |
| own.caa | CAA record restricts which CAs may issue | CAA found for the name or a parent up to the entity domain | – | none | 1 |
| own.ct | Certificate is logged in Certificate Transparency | at least 2 embedded SCTs on every endpoint | 1 SCT | none | 1 |

### B. Technology sovereignty

Domicile means the country of the company that controls the service. Swiss
earns a pass; EU/EEA earns a partial; any other country a fail. The DNS
check also counts how the zone is spread over independent operators (rule
below).

| ID | Check | Basis | Weight |
|---|---|---|---|
| sov.ca | Domicile of the issuing CA, defined by the root of the chain | CA owner of the root certificate in the CCADB, plus sourced parent companies | 3 |
| sov.dns | Control and spread of the DNS operation (rule below) | operator and network (AS) of the entity domain's authoritative name servers | 2 |
| sov.hosting | Domicile of the hosting provider; the organisation's own network counts with its seat | network (AS) of every endpoint address | 2 |
| sov.registrar | Domicile of the registrar (from 19 November 2026) | RDAP of the registry (rdap.nic.ch for .ch/.li, IANA bootstrap otherwise); for gTLDs the country from the registrar's RDAP or `config/registrars.json`. CH pass, EU/EEA partial, otherwise fail, unknown not assessed | 1 |
| sov.tld | Swiss top-level domain | `.ch` or `.swiss` pass, anything else fails | 1 |

Network domicile comes from the registration country of the autonomous
system (Team Cymru IP-to-ASN). A hyperscaler region in Zurich still belongs
to a US-registered network and counts as US: the check measures who controls
the infrastructure, not where the server stands.

A network that belongs to the rated organisation itself (its name in the AS
name, for example `UBS AG` for ubs.com) counts with the organisation's seat,
whatever country the network is registered in.

Name servers (sov.dns), from 19 November 2026:

| Status | Rule |
|---|---|
| pass | all name servers at the organisation itself or with Swiss operators, **or** the zone is spread over at least two independent operators, one of them local (own or Swiss), **or** over independent operators in at least two jurisdictions (for example USA and Asia; the EU/EEA counts as one) |
| partial | several independent operators within one foreign jurisdiction; or all within the EU/EEA |
| fail | a single foreign operator outside the EU/EEA serves the zone alone |

Independent operators are told apart by the operator in the AS name
(`Akamai International B.V.` and `Akamai Technologies, Inc.` are one
operator). Spreading a zone over independent operators means no single
provider can answer for it alone; together with a local operator the
organisation keeps control. Example: ubs.com is served by UBS's own name
servers, Akamai and Vercara, which is a pass.

Hosting (sov.hosting) keeps the domicile rule (all local = pass, local or
EU/EEA = partial, otherwise fail), with the organisation's own network
counted as local.

The rule is applied again at every merge from the stored name-server and
network data (`tlsmap merge`), so a change takes effect without measuring
again.

### C. Connection security

| ID | Check | Pass | Partial | Fail | Weight |
|---|---|---|---|---|---|
| sec.tls13 | TLS 1.3 | every endpoint negotiates TLS 1.3 | some do | none | 1 |
| sec.hsts | HSTS and no plain-text access (from 19 November 2026) | HSTS max-age of at least 180 days, and port 80 redirects to https:// or is closed | one of the two | neither | 1 |
| sec.pqc | Post-quantum key exchange offered and preferred | every endpoint accepts X25519MLKEM768 and chooses it when the client offers X25519 first (preferred) | accepted when offered alone but not chosen over X25519 (offered), or not on all endpoints | not accepted | 1 |
| sec.private_dns | No private address in public DNS (from 27 November 2026; **provisional until the review**, #114 and #45) | – | – | an A or AAAA record of the host points to private, shared, loopback or link-local space ([RFC 1918](https://www.rfc-editor.org/rfc/rfc1918#section-3), [RFC 4193](https://www.rfc-editor.org/rfc/rfc4193#section-3), [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598#section-7), [RFC 3927](https://www.rfc-editor.org/rfc/rfc3927#section-2.1)) | 1 |

`sec.private_dns` only counts a failure: a host whose public DNS answer
contains only public addresses is left out of the check (not assessed), so
that it does not raise the security value of every other host. A private
address in public DNS reveals the internal network (e.g. the address of a VPN
gateway behind the firewall); the host is usually unreachable from outside.

Why "offered" only earns a partial: Chrome, Edge, Firefox, Safari and
OpenSSL 3.5 put X25519MLKEM768 first, so a server that merely accepts it
already protects those connections. Clients that list the classical group
first (older libraries, apps, APIs, server-to-server connections) only get
post-quantum protection from a server that prefers it. The draft therefore
keeps "offered and preferred" as the requirement from the Trust & Sovereignty Posture
fundamentals, and gives half the points for "offered" (decided
19 November 2026).

### Hosts that do not answer

A host that resolves in DNS but answers over HTTPS on none of its addresses
keeps its rating, which then rests on the DNS checks only; the connection
checks are not assessed. Such hosts are marked "not reachable" on the map
and in `hostnames.csv` (`unreachable`), so the score is not mistaken for a
rated live service (decided 19 November 2026; 1,392 hosts in the first full
run). Since rating rules 0.2.0 (decision Daniel Saeuberli, 14 December 2026; docs/adr/ADR-040.md; reviewed under #45 after implementation, provisional until then): every resource has a deployment status, **served** (the live probe connected to at least one of its addresses on port 443 and that address presented a certificate), **ct_only** (the probe connected to at least one address and none presented a certificate; the certificate is known from Certificate Transparency only, if at all) or **not_probed** (no address of the resource was probed). Only served resources count towards an entity's overall and category scores, traffic lights, distribution of lights, knock-outs and eligibility (`require_served` in the settings). A ct_only or not_probed resource stays listed with its status as discovery evidence and keeps its own score, in which the certificate-based checks own.identity and sov.ca are not assessed (previously read from the certificate in Certificate Transparency); its DNS-based checks own.dnssec, own.caa, own.sectxt, sov.dns, sov.registrar, sov.hosting, sov.tld, prv.ech and sec.private_dns are assessed as before and count in the entity's per-check counts and in the building blocks computed from them. Consequences: a failed sec.private_dns, which occurs only on hosts that serve nothing, no longer lowers an entity's scores; an entity without a served resource (for example in a batch whose probe was refused) has no overall value. Since 15 December 2026 (decision Daniel Saeuberli; docs/adr/ADR-043.md; reviewed under #45 after implementation; rating rules version unchanged, because no value changes for identical measurements): the definition of ct_only above is implemented as stated, and the resources it did not cover get their own status. **ct_only**: the live probe established a TCP connection to at least one address of the resource (in any attempt) and no address presented a certificate; **unreachable**: addresses of the resource were probed and the probe established a TCP connection to none of them after all attempts (the probe repeats an attempt after a connect timeout, a refusal or a reset; `[probe]` `attempts` and `retry_delays_seconds` in the settings). Until then such resources were published as ct_only. An unreachable resource is treated exactly like a ct_only resource: it does not count towards the entity's values, stays listed with its status and keeps its own score as described above. An entity without a counted resource whose rated resources are all unreachable has no overall value with the reason «probe_unreachable» instead of «no_served_host».

### D. Connection privacy

| ID | Check | Pass | Fail | Weight |
|---|---|---|---|---|
| prv.ech | [Encrypted Client Hello (ECH)](https://support.mozilla.org/en-US/kb/understand-encrypted-client-hello) configured in DNS | HTTPS record with a structurally valid ECHConfigList (version 0xfe0d) | no HTTPS record, no `ech`, or invalid config | 1 |

### Knock-outs

A resource scores **0 overall** (category scores are still shown) when any
endpoint serves a certificate that does not validate (expired, wrong name,
untrusted chain) or one that is revoked. Users are exposed to these failures
directly, so no other strength should compensate for them.

An incomplete chain (the server does not send its intermediate certificate)
is not a knock-out: most browsers repair it on their own. It is reported per
endpoint in `endpoints.csv` (`verify_error`).

## 3. From checks to scores

**Category score** of a resource (0–100): the weighted share of points in
that category, over the checks that could be assessed.

**Overall score** of a resource (0–100): the weighted mean of its category
scores.

| Category | Weight | Reasoning |
|---|---|---|
| Ownership visibility and protection | 30% | who stands behind the resource, and whether that can be verified |
| Technology sovereignty | 30% | the campaign's core question: who controls the stack |
| Connection security | 30% | baseline protection of every connection (25% until 19 November 2026) |
| Connection privacy | 10% | Encrypted Client Hello (ECH) is still early: without it a host can still reach 90 and green; with 5% it would hardly count (15% until 19 November 2026) |

Categories that could not be assessed (for example connection security
without a live probe) are left out and the remaining weights are
normalised. Weights and rules are applied again at every merge (`tlsmap
merge`), so a change takes effect without measuring again. The rating shows which categories were assessed.

**Traffic light**, per category and overall: **green** from 80, **yellow**
from 50, **red** below 50.

## 4. From resources to cantons and municipalities

An entity's scores are the weighted mean over its resources, with critical
resources counting **three times**. The rating also reports, per check, how
many resources passed, partly passed and failed, the distribution of green,
yellow and red resources, and the number of knock-outs. Since rating rules 0.2.0 only resources with deployment status served enter the scores, lights, distribution, knock-outs and eligibility; the per-check counts include every rated resource (section «Hosts that do not answer»).

**Trust & Sovereignty Posture eligible** (proposal for the later signal): no knock-out and all
four categories green.

## 5. Sectors and critical services

Organisations from the host list are grouped by the sectors and sub-sectors
of the national strategy for the protection of critical infrastructures
(SKI, BABS). Each host has a service type; criticality follows from sector
and service type (proposal, can be overridden per host):

| Sector | Critical service types |
|---|---|
| Finance | login, transaction, API |
| Health | customer portal (patient portal, EPD, referrers), login |
| Energy | customer portal, remote access |
| Information and communication | login, customer portal |
| Transport | transaction (ticketing), API |
| Authorities | customer portal (e-government), login, API (e-ID/swiyu) |
| Other sectors | login, customer portal, remote access |

The sector view groups the list by sector, sub-sector, service type or
canton of the operator's seat, each split into critical and other services,
with cantons and municipalities as benchmark rows. A group is only shown
with at least five organisations, and the share of low-confidence rows is
shown next to it. Organisations appear by name only if they are marked
public in the list; at present all rows are public, and each group lists
its hosts with a drill-down to every check.

## 6. Logging

Every check execution is written to `checks.jsonl.gz`, one line per resource and
check: time of the check, entity, hostname, check ID, category, result,
measured value, method (for example `tls`, `ocsp`, `dns-ad`, `ccadb-root`)
and evidence. Endpoint-level details (address, TLS version, group, SCTs,
revocation method, certificate fingerprint) are in `endpoints.csv`. Together
they let anyone retrace a score and are the basis for signed measurements
later.

## 7. Examples

| Resource | Situation | Result |
|---|---|---|
| A canton login portal | SwissSign OV, DNSSEC, CAA, 2 SCTs; Swiss DNS and hosting; TLS 1.3; PQ enabled but not preferred; no ECH | ownership 100, sovereignty 100, security 75, privacy 0 → overall 82 (weighted mean 82.5; scores are rounded to the nearest integer with halves rounded to even, Python `round()`, `src/tlsmap/posture.py`), green |
| A municipal website | Let's Encrypt DV, no DNSSEC, no CAA, 2 SCTs; Swiss DNS, hosting on a US CDN; TLS 1.3, PQ preferred; no ECH | ownership 33, sovereignty 38, security 100, privacy 0 → overall 51, yellow |
| Any resource with an expired certificate | – | knock-out, overall 0, red |

## 8. Open questions for the standard's owners

1. **Weights.** Should sovereignty weigh as much as ownership, and privacy less while ECH is rare? (Privacy: #281.)
2. **EEA partial credit.** Is an EU/EEA provider half as good as a Swiss one, or should only Swiss count? (#287.)
3. **DV with automation.** Should automated short-lived DV certificates earn partial identity credit? (#288.)
4. **Hyperscaler regions.** Should Swiss regions of foreign clouds count as Swiss for hosting, given contractual or legal assurances? (#289.)
5. **TLD.** Should `.li` (Liechtenstein, same registry operator) count? (#290.)
6. **Revocation unknown.** When no OCSP responder or CRL is reachable, is that n/a (current proposal) or a fail? (#291.)
7. **PQ "preferred".** The test requires the server to choose the hybrid group when the client lists X25519 first. Is "enabled" enough for v1? (#292.) Decided 14.12.2026 (Daniel Saeuberli, alternative 3): «enabled» (accepted but not chosen over X25519) = partial, «preferred» = pass, as already stated in §2 C and implemented; no change of values or rating version; review by Vasily after the fact (#45).
8. **Thresholds.** Green from 80 or from 90? (#293.)
9. **Incomplete chains.** In the first Zug run, 15 of 313 endpoints did not send their intermediate certificate. Knock-out, a failed check, or report only (current proposal)? (#232.)
10. **Critical services.** Should DV on a critical service turn the ownership category red regardless of the other checks? (#294.)


## Mail (from November 2026)

Mail is rated per domain with its own checks and reported next to the web
Trust & Sovereignty Posture (map metric "Mail"); it does not change the web rating.
Domains without MX are not rated; municipalities that only share another
domain are left out.

| ID | Check | Pass | Partial | Fail | Weight |
|---|---|---|---|---|---|
| mail.mx | Domicile of the mail servers' networks (own network counts with the seat) | all local | local or EU/EEA | otherwise | 2 |
| mail.starttls | STARTTLS on port 25 with a certificate valid for the server | all TLS 1.3 | TLS 1.2, or only some servers | no STARTTLS | 2 |
| mail.transport | Encrypted delivery enforced | DANE (TLSA, DNSSEC-validated) on all MX, or MTA-STS mode enforce | MTA-STS testing, or DANE on some MX | none | 2 |
| mail.tlsrpt | TLS reporting configured | `_smtp._tls` TXT `v=TLSRPTv1` | | missing | 1 |
| mail.dmarc | DMARC policy | `p=reject` | `p=quarantine` | `p=none` or missing | 2 |
| mail.spf | SPF policy (redirects followed) | `-all` | `~all` | `?all`, `+all` or missing | 1 |

STARTTLS is tested once per mail server from the GitHub runner (port 25 is
reachable there, tested 19 November 2026); a server that does not answer is
not assessed. An entity's mail value is the mean of its rated mail domains. Since rating rules 0.3.0 (section 2, first paragraph; docs/adr/ADR-041.md): a domain whose MX query failed is listed with all six checks not assessed; mail.spf is not assessed when the TXT query of the domain or of an SPF redirect target failed, mail.dmarc when the `_dmarc` query failed, mail.tlsrpt when the `_smtp._tls` query failed; mail.transport is not assessed when the `_mta-sts` query failed, when the request for the MTA-STS policy failed other than with HTTP 404 or 410, or when the TLSA query of a mail server failed, unless DANE on every mail server or MTA-STS mode enforce already gives a pass. A policy request answered with HTTP 404 or 410 means that no policy is published (fail, value «MTA-STS absent»).


## security.txt (own.sectxt, from 19 November 2026)

Category ownership & protection, weight 1. `/.well-known/security.txt` on
the entity domain or `www.<domain>` with a `Contact:` line (RFC 9116): with a
valid `Expires:` pass, expired or without `Expires:` partial, missing fail. Since rating rules 0.3.0 (docs/adr/ADR-041.md) «missing» means that both hosts answered with HTTP 404 or 410 or with content that is not a security.txt; when no file is found and a request failed otherwise (network failure, timeout, certificate error, HTTP 429 or any status other than 404 and 410), the check is not assessed.
Checked per domain and applied to the domain's hosts, like CAA and DNSSEC.
