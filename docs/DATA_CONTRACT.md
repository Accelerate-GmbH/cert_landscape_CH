# Public data for the web app (schema 2, version 2.29.0)

The new frontend (`app/`, published under `/v2`) reads **only** this data.
This document is the same in both repositories. The pipeline repository
(`cert_landscape_CH_data`, not public) writes the data to its
`output/public/v2/` (`tlsmap public`, also at the end of every merge). The
workflow `publish map` of the public repository (`cert_landscape_CH`) reads it
from there at build time, together with the files of the current map, and
deploys it with the site; nothing is committed to the public repository.

| In the pipeline repository | Served as | Read by |
| --- | --- | --- |
| `output/public/v2/` | `/v2/data/` | `app/` (`app/js/data.js`, `BASE = "data"`) |
| `output/latest/map.json`, `hosts.json`, `search.json`, `resources/` | `/data/` | `web/` (current map) |
| (none: built by `publish map` from swiss-maps 4.7.0 with `tools/build_map.mjs`) | `/v2/map-ch.json` | `app/` (map as a lens: SVG paths of cantons, municipalities and lakes) |

Rule for anything added: a file the browser needs goes into the public folder
with an entry below and into the list of files `publish map` reads. Raw
results, CSV and Excel exports stay in the pipeline repository.

## Files

`meta.json`
: `schema`, `versions`, `built`, `data_generated`, `cfg` (rating weights and thresholds),
  `check_order`, `model` (layers and benchmark from `config/model.toml`; levers, implementations and aspects only in `infrastructure.json`, after approval and with sources), `counts`
  per level, `months` (the months with a run, `YYYY-MM`, oldest first),
  `run` (completeness of the snapshot, docs/adr/ADR-020.md; `null` for
  snapshots merged before the gate): `complete` (false when batches were
  carried forward), `batches_expected` (batch ids), `batch_sources`
  (`{batch id: "run" | <run id of reuse_run> | "carried:<run id>"}`),
  `override` (only when used: `missing`, `carried_from` `{batch id:
  YYYY-MM-DD}`, `carry_run`),
  `mail_weights` (weight per mail check), `provisional` (since 2.4.0: rating
  rules in use before their review is completed, from `[review] provisional`
  of `config/settings.toml`; `[{"id", "review"}]` with `id` a check id
  (`chk:<check>`) or an aggregation rule (`agg:<rule>`) and `review` the URL of
  the review issue; `[]` when none), `sources` (from
  `config/sources.toml`: `checked`, `rating` `{"title", "url"}`, `checks`
  `{check: [{"title", "url"}]}` the standard or rule each check applies,
  `data` `[{"title", "url", "use", "blocks"}]` the data sources and the
  building blocks they feed).
  `batches` (since 2.6.0; issues #350 and #175): the measuring toolchain and
  the probe status of each raw batch of the snapshot, `{batch id:
  {"toolchain", "probe"}}`, read from `run.json` of the snapshot
  (`batch_provenance`, `batch_probe`; docs/ARCHITECTURE.md section 4.7.3).
  The batch ids are those of `batch_provenance` and `batch_probe`; for a
  snapshot merged under the gate they equal the members of
  `run.batch_sources`. `batches` shall be `null` where `run.json` holds
  neither `batch_provenance` nor `batch_probe` (snapshots merged before raw
  format 2 and before 2.6.0, among them the snapshot of 3.12.2026); the
  consumer shall then treat toolchain and probe status of every batch as
  unknown. `toolchain` is `{"python", "implementation", "openssl",
  "openssl_cli"}`, copied from the `provenance` object the measuring job wrote
  into the batch (`src/tlsmap/cli.py`, `provenance`): `python` the interpreter
  version (`platform.python_version()`), `implementation` the interpreter
  implementation (`platform.python_implementation()`), `openssl` the OpenSSL
  library linked by the `ssl` module (`ssl.OPENSSL_VERSION`), `openssl_cli`
  the first line of `openssl version` (the command used by the post-quantum
  fallback) (informative example, values of the build environment of
  12.12.2026: `3.13.18`, `CPython`, `OpenSSL 3.5.9 29 Sep 2026`, `OpenSSL
  3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)`); each a non-empty string as recorded, or `null` where the job
  recorded none (for `openssl_cli`: no `openssl` command in the job).
  `toolchain` is `null` for a batch without `provenance` (raw format 1).
  `probe` is `{"ran", "canary"}`: `ran` (boolean) whether the live probe of
  the batch's endpoints ran, `canary` (closed enumeration, section «Closed
  enumerations») the result of the interception guard of the batch, classified
  by `canary_result` (`src/tlsmap/probe.py`). For a batch that records the
  member `probe_integrity` (docs/REQUIREMENTS.md REQ-SEC-032), the guard is the
  pinned canary check (`check_network`, REQ-SEC-030): each canary host is
  connected to directly, its chain is validated against the default trust
  store with host name verification, and the SHA-256 digests of the
  SubjectPublicKeyInfo of the validated chain (RFC 7469, section 2.4) are
  compared with the pin set configured for that host
  (`config/settings.toml`, `[probe.canary_pins]`). The values are: `pass` (no
  canary host failed and at least one was verified; the probe then ran;
  `probe_integrity.state` `probed`), `fail` (a canary host's chain matched no
  configured pin, did not validate, or has no configured pin: interception
  suspected; the probe did not run; state `refused` with a canary of status
  `pin_mismatch`, `untrusted` or `no_pins`), `unreachable` (no canary host could
  be verified and none failed; the probe did not run; state `refused`
  otherwise) or `not_run` (live probing was not requested; state
  `not_requested`). A batch whose check after the probe fails is void and not
  written (REQ-SEC-033); it does not occur in `batches`. For a batch written
  before `probe_integrity` existed (raw format 1 or 2, before 2.6.1), `canary`
  is classified from the note of the former issuer-name guard (member `probe`
  of the batch): `pass` (every canary host that served a certificate was served
  one whose issuer matches an entry of `config/ca_registry.toml`), `fail` (a
  canary host was served a certificate whose issuer matches no entry),
  `unreachable` (no canary host served a certificate) or `not_run` (live
  probing was not requested); that former check compared issuer names, not
  pinned keys. `ran` and `canary` are both `null` where `run.json` records no
  probe status for the batch (merges before 2.6.0) or the batch records
  neither member. Since 2.25.0 `probe` also carries `pqc_caps`, the
  capabilities of the post-quantum information tests of the batch (section
  «Post-quantum information», PQ-4), `null` where not recorded. The text of the guard
  (`probe_note`), which can name the issuer of an intercepting proxy, is not
  published. Commit, workflow run and lockfile digest of `provenance` are not
  published. The toolchain is published under ADR-013 R-RT-2 (decision of
  07.12.2026); it describes the producer's measuring jobs, not a measured
  service.
  `fallbacks` (since 2.26.0; section «Fallbacks», FB-1): every fallback of the
  snapshot after a failed request to a source, `[{"source", "outcome",
  "count", "data_as_of"}]`, `[]` where no source fell back.
  `producer` (since 2.8.0; BL-050, issue #170): the GitHub Actions run that
  wrote this `meta.json` and the commit it ran from, `{"run_id",
  "run_attempt", "workflow", "source_commit"}` (identifier syntax: ID-20).
  `run_id` is the value of the environment variable `GITHUB_RUN_ID` of the
  producing run («A unique number for each workflow run within a repository.
  This number does not change if you re-run the workflow run.», GitHub Docs,
  «Variables reference», section «Default environment variables»,
  https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables,
  retrieved 12.12.2026); `run_attempt` the value of `GITHUB_RUN_ATTEMPT` (the
  attempt of that run, starting at 1, same source); `workflow` the value of
  `GITHUB_WORKFLOW` (the `name` of the workflow, or the full path of the
  workflow file where it has no `name`, same source). `source_commit` is the
  object name of the commit of the pipeline repository from which the
  producing process ran: `GITHUB_SHA` in a workflow run, otherwise the output
  of `git rev-parse HEAD` in the producer's checkout. Changes of the working
  tree after that commit are not reflected in it: in the workflow «monthly
  snapshot» the merge job refreshes register stores and writes the output
  before committing both; a local rebuild may run with uncommitted changes.
  `run_id`, `run_attempt` and `workflow` shall be `null` outside a GitHub
  Actions run (no `GITHUB_RUN_ID` of 1 to 20 decimal digits), e.g. for a
  rebuild by `tlsmap public` on a workstation that is committed by hand;
  `run_attempt` and `workflow` shall be `null` where the variable is missing
  or does not meet ID-20; `source_commit` shall be `null` where neither source
  yields 40 lowercase hexadecimal digits. The commit that contains this
  `meta.json` (the *data commit*) is not recorded in the file: its object name
  depends on the file's content. The immutable identifier of a published
  snapshot is the object name of the data commit at which branch `published`
  stood when the site was built (the *publication commit*); it is recorded
  outside the published data, by an annotated tag
  `publication-YYYYMMDDTHHMMSSZ` of the pipeline repository and in the
  summaries of the runs of «publish to public site» and «rollback
  publication» (docs/RUNBOOK.md section 6.1). A consumer shall not assume
  that `source_commit` equals the publication commit. The run and the commit
  belong to a non-public repository; their pages are not accessible to the
  public. The members `commit` and `run_id` of the per-batch `provenance`
  stay unpublished (entry `batches` above). A `meta.json` written before
  2.8.0 has no `producer`; the consumer shall treat run and commit as
  unknown.
  `awards` (since 2.27.0; pipeline issue #316): the state of the award
  notices of simap.ch of this build, `{"source", "fetched", "stale",
  "status", "notices", "entities", "providers"}`: `source` the constant
  `{"title": "simap.ch", "url": "https://www.simap.ch"}`, `fetched`,
  `stale` and `status` as in the award files (AW-6), `notices` the number of
  distinct award notices published, `entities` and `providers` the number of
  files `awards/<level>-<id>.json` and `provider_awards/<id>.json` (section
  «Award notices of simap.ch»).
  `manifest` (since 2.17.0; BL-045, issue #165; docs/adr/ADR-042.md): the
  provenance manifest of this build, `{"path", "sha256"}`: `path` the path
  of the manifest relative to this folder, the constant `manifest.json`;
  `sha256` the SHA-256 of the octets of that file, 64 lowercase hexadecimal
  digits (section «Provenance manifest», MF-4; syntax ID-22). `meta.json`
  itself is not listed in the manifest (MF-3). A `meta.json` written before
  2.17.0 has no `manifest`; the consumer shall then treat the integrity of
  the folder as not verifiable by this mechanism.
  `versions` (docs/adr/ADR-024.md) shall carry `contract`, `rating` and
  `pipeline`, each a string MAJOR.MINOR.PATCH (Semantic Versioning 2.0.0):
  the version of this contract (first line of this file), of the rating
  rules (`rating_version` of `config/settings.toml`) and of the pipeline
  (`pyproject.toml`). `schema` shall equal the MAJOR of `contract`. A consumer
  shall not render data of a contract MAJOR it does not support, shall take the
  MAJOR from `schema` where `versions.contract` is absent or malformed, and
  shall render an unknown MINOR or PATCH of a supported MAJOR and ignore
  members it does not know. The rules for every consumer and every file
  type (read `meta.json` first, verification against `manifest.json`,
  unknown members and enumeration values, published schemas): section
  «Versioning and consumers».
  `cfg` shall carry exactly the members of `[trust_posture]` in
  `config/settings.toml` that the rating uses: `category_weights`
  (`{category: weight}` for `ownership`, `sovereignty`, `security`,
  `privacy`, summing to 1), `checks` (`{check: weight}`), `points`
  (`{"pass", "partial", "fail"}`, points per status), `green` and `yellow`
  (lower bounds of the traffic-light colours), `critical_resource_weight`
  (weight of a critical resource in the entity mean), `min_orgs_per_sector`
  (smallest group published as a sector aggregate) and `min_scts` (number of
  SCTs for `own.ct` pass); all are numbers.
  `model` shall carry `layer` and `benchmark` of `config/model.toml`:
  `layer` `[{"id", "group" (only for `dpi` layers), "blocks": [{"id",
  "checks" | "mail" | "deps" | "none"}]}]`, where a block carries exactly one
  of `checks` (check ids), `mail` (mail check ids), `deps` (`cloud`, `saas`,
  `idp` or `apps`) and `none` (`true`) (section «Measures per building
  block»); `benchmark` `{"top_share", "min_group", "tie_rule"}` (`tie_rule` optional, `all` or `one`) (section
  `benchmarks.json`).
  Translations: an object with a text field can carry `i18n` `{lang:
  {field: text}}`. Language codes are `de`, `fr`, `it` and `en`; `i18n`
  shall not carry the language of the object's own field. The texts of
  `config/sources.toml` and `config/model.toml` are English since
  27.11.2026, so their `i18n` carries `de`, `fr`, `it` (here `title`, `use`;
  from `config/sources.i18n.toml`; in `infrastructure.json` from
  `config/model.i18n.toml`); the texts of `governance.json` are German, so
  its `i18n` carries `fr`, `it`, `en`; `office` and `parts[].office` carry
  `fr`, `it`. A language may be absent where no translation exists. The
  frontend shows `i18n[lang][field]`, else the object's own field.

`manifest.json`
: (since 2.17.0; BL-045, issue #165; docs/adr/ADR-042.md) the provenance
  manifest of the folder: path, SHA-256 and size of every published file
  except `manifest.json` and `meta.json`, with the run identifier, source
  commit, versions and build time of the build that wrote them. Members,
  order, serialisation and the verification procedure of a consumer:
  section «Provenance manifest» (MF-1 to MF-7).

`schema/<version>/<name>.schema.json`
: (since 2.23.0; issue #345) the JSON Schema of each file type of
  `docs/schema/` for the contract version `<version>` of the build, with the
  absolute `$id` of its URL; only the version of the build is published.
  Section «Versioning and consumers», CV-5.

`uids.json`
: `{"schema": 2, "uids": ["105956490", …]}`: the UIDs (nine digits, ID-3) that
  have a page; the frontend links a UID only when it is listed here.

`uid/<digits>.json`
: one organisation with a UID and all its roles (docs/PRODUCT.md, section
  8.1): `uid` (`CHE-…`), `name`, `town`, `canton`, `bfs` (seat
  municipality, BFS number), `lei`, `hr` (commercial register number),
  `checked` (date of the register lookup, `null` for the administration),
  `src` (entry in the UID register); `town`, `canton`, `bfs`, `lei` and `hr`
  are `null` where the UID register (`data/uid/details.json`) holds no value,
  always for the administration, which needs no register lookup; `bfs` is a
  string of digits; `measured` (true when a role is a
  measured entity), `roles`: `{"kind": "entity", "key", "name", "level",
  "value"}`, `{"kind": "provider", "id", "name", "provider_kind"}` (matched
  by LEI), `{"kind": "zertes" | "delivery", "block", "name", "services":
  [{"name", "kind", "since"}]}`, `{"kind": "swiyu", "block", "name", "env",
  "did", "src", "state_actor"}`. Seat, legal form and LEI come from the UID
  register (`data/uid/details.json`, `tlsmap uiddetails`). No page for a
  sole proprietorship (legal form 0101) or an entry the register does not
  publish; the administration (cantons, municipalities, federal
  departments) needs no register lookup.

`places.json`
: `{"schema": 2, "places": {key: bfs}}`: seat municipality (BFS number,
  a string of digits, as everywhere in this contract) of organisations and educational institutions from the UID register,
  for the points on the map of users. Missing where the UID has no page.

`index.json`
: `{"schema": 2, "rows": [[key, name, canton, overall, uid, sector(, parent)], …]}` for
  the search. `key` = `<level>:<id>`, levels `federal`, `office`, `canton`,
  `municipality`, `organisation`, `education` (schools and education
  agencies from `data/education/institutions.csv`, measured like an
  administration: every name under their domains; `sector` is the type
  `hochschule`, `sek2`, `volksschule` or `agentur`, the entity's `subsector`
  the kind of Hochschule `uh`, `fh` or `ph`; `canton` and `uid` from the UID
  register where it has a clear match, else null; a missing `canton`, `uid`
  or `sector` is `null`, never the empty string). `office`: an office
  of a department as its own entity, id `<department>-<abbreviation>`
  (e.g. `EFD-ESTV`), derived when the runs are merged from the hosts and
  mail domains of the department that fall under the office's domains (a
  host counts for the longest matching domain); no measurement of its own,
  same rules as every entity. Only domains with a unit from Annex 1 of the
  RVOV (see `parts`), not the department's own domain. Its row carries the
  department's key as `parent`. Offices repeat the hosts of their
  department: `providers.json` and the sector aggregates count them once,
  with the department.

`overview.json`
: per level: `entities`, `rated`, `overall` (mean), `lights` (count per
  colour) and `cells` per building block `"<layer>.<block>"`:
  `{"v": 0–100 | null, "entities": n, "objects": n, "m": "share" | "count" | "none"}`
  (closed enumeration, section «Closed enumerations»).
  `v` is weighted by the number of objects (hosts or mail domains).

`scores.json`
: values per entity for the ranking in the view «Vergleich», loaded only
  there: `{"schema": 2, "series": [...], "rows": {key: [value | null, …]}}`.
  `series` in this order: `overall`, `cat:<category>` (ownership,
  sovereignty, security, privacy), then `blk:<layer>.<block>` for
  every measured building block of `model` (not `none`, not the count of
  service types). The mail value is the series `blk:ext.mail`; the former
  series `mail` (identical since 24.11.2026) is no longer written, and the
  views read `mail` as `blk:ext.mail`.

`history/<level>-<id>.json`
: the time series of one entity, one point per month:
  `{"schema": 2, "key", "points": [point, …], "predecessors": [{"key", "name", "merged", "points": [point, …]}, …]}`.
  A point: `{"month": "YYYY-MM", "run": "YYYY-MM-DD", "overall", "categories": {ownership, sovereignty, security, privacy}, "light", "knockouts", "mail", "ct_source", "hosts", "checks", "source_change"}`,
  `hosts` the number of rated hosts, `checks` `{check: 0–100}` the share per
  check (pass 1, partial ½, over the assessed hosts; missing where no host
  was assessed); both from the run's `results.json.gz`, `null`/`{}` where it
  is missing,
  values 0–100 with one decimal or `null`. Read from the dated run folders of
  the pipeline (`output/YYYY-MM-DD/entities.csv`); within a month the latest
  run that contains the entity counts.
  `ct_source` (since 2.14.0; closed enumeration `ctlogs`, `crtsh`,
  `certspotter`, `null`): the Certificate Transparency source of the point's
  run, read from `ct_sources_used` of the run's `run.json` (pipeline
  `output/YYYY-MM-DD/run.json`): the source family that answered the most
  discovery queries, with `crtsh_db` counted as `crtsh` (both read crt.sh);
  answers taken from the previous snapshot (`previous`) and failed queries
  (`none`) do not count; `null` where `run.json` or the member is missing, no
  family answered, or two families answered equally often.
  `source_change` (since 2.14.0; decision of Daniel Saeuberli, 14.12.2026,
  «maybe we should explain the history»; pipeline docs/adr/ADR-040.md):
  `{"from", "to"}` (values of `ct_source`) where the point's `ct_source`
  differs from the `ct_source` of the entity's previous point and both are
  not `null`; `null` otherwise (the first point, an unknown source on either
  side, or the same source). The marker is set automatically by `tlsmap
  public`; it states that a change of value against the previous point can
  come from the changed source (for `to` `ctlogs`: more hosts are discovered
  and measured) and is not by itself a change of the entity's posture. A
  consumer that shows the change between two points shall show the marker
  where it is not `null`. `predecessors`: municipalities merged
  into this one (BFS register of municipalities, `data/municipalities/mutations.json`
  in the pipeline repository), each with its own series up to the merge;
  `merged` is the date of the merge. Every entity of `index.json` has a file,
  also with no point yet.

`providers.json`
: the provider directory for the view «Abhängigkeiten»:
  `{"schema": 2, "functions": {function: {"model", "swap"}}, "rows": [row, …], "groups": [group, …]}`.
  `function` is one of `mail`, `send`, `saas`, `idp`, `cloud`, `ca`, `dns`.
  A row: `{"id", "name", "country", "country_origin", "country_sources", "country_checked", "operator", "parent", "parent_country", "parent_source", "ca_group", "democratic_control", "kind",
  "counts": {level: {function: n_entities}}, "counts_all": {level: n_entities}, "hosts": {level: {function: n_hosts}}, "terms"}`.
  `democratic_control` (since 2.28.0, issue #411; information, no check,
  weight, value or ranking depends on it): the governance classification of
  the legal entity operating the provider, as specified in section
  «Sovereign democratic control» (DC-1), `null` where no approved curated
  entry names the provider.
  `country_origin` (since 2.9.0, BL-078; closed enumeration) states where
  `country` comes from, as specified in section «Origin of country values»
  (OC-1): `curated`, `assessment`, `asn`, `ccadb`, or `null` exactly where
  `country` is `""`. `country_sources` (`[{"title", "url"}]`, at least one)
  and `country_checked` (date of the check, section «Dates and times») are
  the sources and check date of the curated statement where it has them
  (always for `curated`; for `assessment` where the entry carries sources
  that establish less than the statement), else `null`.
  `counts` is the number of entities of the level that depend on the provider
  for the function; `counts_all` (since 2.6.0, issue #353) is the number of
  distinct entities of the level that depend on it for at least one function,
  i.e. the number of distinct keys of the level in the union of the lists of
  `entities` of `providers/<id>.json` over all functions. `counts_all` is not
  the sum and not the maximum of `counts`: an entity that depends on the
  provider for several functions counts once (e.g. 2 entities for `mail`
  and 2 for `dns` with one entity in both give `counts_all` 3). A level
  without any dependent entity is absent from `counts` and `counts_all`.
  `id` is the key in `config/stack.toml` where the provider is listed there,
  else `x-<slug of the name>` (networks, CAs and DNS operators by name);
  `operator`: the company operating the product, where `config/stack.toml`
  assigns its LEI (assignment by the radar, only where the product carries
  the company's name), else `null`: `{"lei", "name", "country", "src", "parent",
  "parent_reason", "fetched"}` from GLEIF (`data/gleif/providers.json`),
  `parent` the ultimate parent GLEIF reports (`{"lei", "name", "country",
  "src"}`) or `null`, then `parent_reason` the reporting exception GLEIF
  records (e.g. `NON_CONSOLIDATING`), not interpreted. `parent`,
  `parent_country` and `parent_source` of the row repeat the ultimate parent
  from GLEIF with the link to its record, else `null`.
  `ca_group` (since 2.11.0, issue #312): for a row of function `ca` whose
  name is the `name` of a `[[ca]]` entry of `config/ca_registry.toml`, the
  group parents of the CA owner, else `null`. Informative: `sov.ca` does
  not use it (docs/RATING.md; a change of the rule is reviewed in #45).
  `{"lei", "name", "country", "src", "direct", "ultimate", "fetched",
  "lei_checked", "complements"}`. `lei` is the LEI the entry assigns to the
  legal entity of the CA owner (assignment by the radar, only where legal
  name and jurisdiction of the GLEIF record match the CA owner), `null`
  where none is assigned (no record found, or a candidate not established;
  the entry's `lei_note` records the searches, not published).
  `name`, `country` and `src` are those of its GLEIF record (`null` without
  `lei`). `direct` and `ultimate` (`null` without `lei`):
  `{"parent", "since", "reason"}` for the relationships
  `IS_DIRECTLY_CONSOLIDATED_BY` and `IS_ULTIMATELY_CONSOLIDATED_BY` of
  GLEIF Level 2 data: `parent` `{"lei", "name", "country", "src"}` of the
  parent's record where GLEIF holds a relationship record, else `null`;
  `since` the start of its `RELATIONSHIP_PERIOD` where recorded, else
  `null`; `reason` the reporting exception GLEIF records where it reports
  no parent (e.g. `NATURAL_PERSONS`, `NON_CONSOLIDATING`, `NON_PUBLIC`,
  `NO_KNOWN_PERSON`, `NO_LEI`), as received and not interpreted, `null`
  where a parent is reported or GLEIF records neither. `fetched`: date of
  retrieval from GLEIF (`data/gleif/ca_parents.json`), `null` without
  `lei`; `lei_checked`: date of the GLEIF search for the entry.
  `complements` (possibly empty): complementary primary sources where GLEIF
  reports no LEI, no parent or a reporting exception, or contradicts another
  source, `{"level", "name", "country", "lei", "source_type", "title",
  "url", "checked", "note"}` from `group_sources` of the entry, in the order
  of the entry: `level` (closed enumeration) the place in the chain the
  source states, `name` and `country` (`null` where the source states no
  country) the company it names, `lei` its LEI where a GLEIF record of the
  same registration exists, else `null`, `source_type` (closed enumeration),
  `title` and `url` the exact location, `checked` the date of retrieval,
  `note` (or `null`) a statement of the relation to GLEIF, including any
  contradiction. A complement is never the sole basis of a country used in
  a rating. `hosts` only for `cloud` and `ca`. Rows sorted by the
  number of dependent entities, most first. `functions`: whether the function
  runs over an open protocol or a platform (`model`: `protocol` | `platform`),
  and, once approved, how replaceable a provider is: `swap` (`easy` |
  `effort` | `hard`), `data` (which data lie with the provider), `export` (how
  they can be taken out and stay reusable), `costs` (what a switch costs
  beyond the work), `sources` (`[{"title", "url"}]`, links to the exact place
  that supports the facts in the texts), `checked` (date of the check) and
  `assessment` (`true`: the texts are an assessment, shown as such). Only
  entries approved and checked are published. From `[functions]` in
  `config/stack.toml`; texts in German.
  `groups` (since 2.6.0, issue #353): the providers per controlling company,
  `{"lei", "name", "country", "country_origin", "src", "providers", "counts", "counts_all"}`.
  The controlling company of a provider is the ultimate parent of its
  `operator` as GLEIF reports it (`operator.parent`), else the `operator`
  itself; `lei`, `name`, `country` and `src` are those of that company;
  `country_origin` (since 2.9.0) is `gleif` (legal address in GLEIF), `null`
  where `country` is `""`. A
  provider with `operator` `null` belongs to no group. `providers` lists the
  ids of the rows of the group in the order of `rows`; `counts` `{level:
  {function: n}}` is the number of distinct entities of the level that depend
  on at least one provider of the group for the function; `counts_all`
  `{level: n}` the number of distinct entities of the level that depend on at
  least one provider of the group for at least one function. Groups are
  sorted by the sum of `counts_all` over the levels, most first, then by
  `name` and `lei`. A group has one member where GLEIF reports no further
  provider of the same company. Host counts (`hosts`) are not aggregated per
  group. The denominator of a share is `meta.json` `counts` of the level (the
  entities listed for the level, e.g. 2 110 municipalities in the snapshot of 3.12.2026), not
  the number of municipalities of Switzerland.
  `terms` (since 2.29.0; pipeline issue #412, decision 6 of Daniel
  Saeuberli, 22.12.2026): references to the standard terms the provider
  publishes without login, from `config/terms.toml`
  (`src/tlsmap/terms.py`, `published`), `null` where that file records no
  approved document for the provider, else `[doc, …]` in the order of the
  file. TM-1 (scope): the documents are the provider's standard terms; the
  contract of an organisation (order form, enterprise or framework
  agreement, a public buyer's own general terms) can deviate from them. A
  consumer shall state this wherever it shows them and shall not present a
  clause as a term of an organisation's contract. A doc: `{"doc", "title",
  "url", "lang", "version_text", "retrieved", "sha256", "clauses", "check",
  "checked"}`: `doc` (closed enumeration: `terms` the main agreement or
  general terms, `service_terms` terms of single services, `dpa` data
  processing terms, `sla` service level agreement, `index` a page that lists
  the provider's agreements), `title` as published, `url` the exact
  document as requested (a page or a PDF), `lang` the language of the text
  retrieved (ID-18), `version_text` the version or date marker as published
  (e.g. «Last modified December 4, 2026»), `null` where none was found,
  `retrieved` the date of the retrieval whose text `sha256` digests,
  `sha256` the SHA-256 of that text (TM-2; ID-22), `clauses` `[{"category",
  "ref", "url"}]` references to clauses, without quotation: `category` one
  of the six switch-cost categories (closed enumeration
  `parallel_licences`, `export_egress`, `notice_term`, `revalidation`,
  `reregistration`, `training`; docs/GLOSSARY.md «switch costs»), `ref` the
  section as the provider numbers or names it (e.g. `§8.2`, `Ziff.
  11.2.1`), `url` the document, or the section where the page offers an
  anchor; `[]` where no clause of a category is recorded. `check`: the
  result of the latest re-retrieval by `tlsmap terms`, `{"date",
  "result"}`, `result` (closed enumeration) `unchanged` (the text digests
  to `sha256`), `changed` (the text differs; the clause references are to
  be checked again) or `failed` (no text was retrieved); `null` before the
  first re-retrieval. `checked`: the date of the review of the entry.
  TM-2 (text and digest): for a body served as HTML, the text is the body
  decoded with the charset of its media type (UTF-8 where none is given),
  with the content of the elements `script`, `style`, `noscript` and
  `template` and all other markup removed, character references decoded,
  every run of white space replaced by one U+0020 and leading and trailing
  white space removed; for any other media type (PDF) the octets of the
  body. `sha256` is computed over the UTF-8 octets of that text (or over the
  octets of the body). A changed digest states that the delivered text
  changed, including parts of a page that are not terms; it does not state
  that a clause changed. A changed URL, a redirect to another document or
  an effective date after the retrieval date (stated in `version_text`) is
  recorded by the review, not by the digest.

`providers/<id>.json`
: one provider: the row above plus `"entities": {function: [key, …]}`, the
  entities of all levels that depend on it for that function, and (since
  2.27.0) `awards`, the path of the award notices of simap.ch that name the
  provider as a winning vendor (`provider_awards/<id>.json`, AW-1), `null`
  where none is written. Award notices do not change `counts`, `counts_all`,
  `hosts` or any rating (AW-5).

`awards/<level>-<id>.json`, `provider_awards/<id>.json`
: (since 2.27.0; pipeline issue #316) the award notices of simap.ch of one
  entity (as awarding authority) or naming one provider of the directory (as
  winning vendor); members, rules and the notice a consumer shall show:
  section «Award notices of simap.ch» (AW-1 to AW-7).

`infrastructure.json`
: the digital public infrastructure (layers with `"group": "dpi"` in `model`:
  trust infrastructure; identity, authentication, data exchange, value
  exchange; identity as digital capacity to act and authentication as proof
  at access are separate blocks `dpi.identity` and `dpi.authentication`):
  `{"schema": 2, "source": {"title", "url"}, "blocks": {"<layer>.<block>": {"implementations": [...], "alternatives": [...]}}, "control": [...]}`.
  `aspects`: labels of the aspects of the identity block (identity,
  authority, agency), `aspects_i18n` `{lang: {aspect: label}}`,
  `aspect_sources` the sources for this distinction; `source` carries
  `i18n` for its `title`; each implementation carries `i18n` for `operator`
  and `role` (from `config/model.i18n.toml`). An implementation: `id` (stable key of the service, `id` in `config/model.toml` or the name in lower case with `-`; the same in every block it appears in; equal to a provider key where the service is also recognised as provider, e.g. `agov`; page `#/dienst/<id>`), `name`, `aspect` (identity block only),
  `environment` (`production`, `sandbox` or `null`; swiyu: the sandbox or
  public beta and the announced production are separate implementations),
  `environment_assessment` (true where the assignment of hosts to the
  environment is an assessment, not documented by the operator),
  `operator`, `role`, `sources` (`[{"title", "url"}]`),
  `checked`, `providers` (keys in `config/stack.toml` through which use is
  recognised), `hosts` (number of its measured hosts that run the service
  itself), `host_roles` (`{"service", "info", "test", "other"}`: how many
  of all its hosts run the service, an information site, a test
  environment, or are not sorted; `null` while unclassified), `classified`
  (date the hosts were sorted by their start page, `null` while
  unclassified), `overall` (mean value of the service hosts), `rests_on` (per check `sov.ca`, `sov.dns`, `sov.hosting`,
  `sov.registrar`: `[{"value", "hosts", "status", "evidence"}]`, what its hosts
  rest on, with the evidence of the check), `examples` (up to 12 host names),
  `categories` (mean category values of the service hosts, one decimal), `checks`
  (`{check: {"pass", "partial", "fail"}}` over the service hosts),
  `service_hosts` (`[{"host", "overall", "ko", "key"}]`, `key` the entity
  whose `evidence/` file holds the host's evidence),
  `usage` (sedex and I14Y from their public sources, `data/exchange/`,
  `tlsmap exchange`; vLEI from GLEIF's vLEI index, `tlsmap gleif`): `{"kind" (sedex | i14y | vlei), "fetched", "sources",
  "summary", "unit", "tiles": [{"key", "label"
  {lang: text}, "n", "detail"}], "map_keys", "map_assessment"}`; `unit`
  (closed enumeration) states what `n` of a tile counts: `participants`
  (sedex: production participants), `entries` (I14Y: published entries) or
  `holders` (vLEI: entities holding an active Legal Entity credential).
  sedex tiles
  are domains (participants of production, 30 largest and one tile for the
  rest): `detail` `{"office", "description", "cantons", "message_types",
  "examples"}` with `office` and `description` the domain's entry in the
  sedex domain directory (`""` where it has none), `cantons` `{canton: n}`
  the participants per canton derived from the sedex ID (assessment),
  `message_types` the number of message types of the domain and `examples`
  up to 8 message types (`"<number> <name>"`); the tile of the rest (`key`
  `other`) has `detail` `{"domains": [[domain, n], …]}`; `summary`
  `{participants, test_participants, domains, message_types}` (participants
  of production, of test, domains, message types). I14Y tiles are themes
  (published entries; I14Y shows who publishes,
  not who uses): `detail` `{"counts": {entry type: n}, "publishers":
  [{"name" {lang: text}, "n"}]}` (up to 8 publishers per theme); `summary`
  `{entries, <entry type>: n …, publishers, organisations}` (all entries,
  entries per type `datasets`, `dataservices`, `publicservices`,
  `concepts`, publishers with at least one entry, organisations registered
  in I14Y); all summary values are integers. `map_keys` are entity keys for the map of users,
  `map_assessment` true where the place is derived from the sedex ID scheme,
  which is not documented; vLEI tiles are the countries of the holders of an
  active Legal Entity credential, `detail` `{"holders": [{"name", "lei",
  "since", "qvi", "src", "record", "oor": [{"person", "role", "since",
  "src"}]}], "oor"}` (`oor` of the tile: number of active OOR credentials), summary `{qvi, le, le_revoked, oor, oor_revoked, countries, ch}`,
  `map_keys` the radar's entities that hold one (none on the map otherwise),
  `users` (`{level: n_entities}` seen to use it). Posture and use are kept
  apart (docs/PRODUCT.md, section 5.1): `hosts`, `overall` and `rests_on`
  are the posture of the service itself, part of the supply chain of its
  users; `users_list` names the entities that use it,
  `[{"key", "name", "role", "env", "evidence": [{"kind", "where", "what", "src"}]}]`
  (`src` the URL of the record that states the use for kinds `registry`,
  `vlei` and `law`; `null` for the kinds observed in DNS or HTTP, `redirect`,
  `path`, `csp`, `spf`, `txt`, `dkim`, `cname`, `mx`, whose `where` names the
  host or DNS name to check),
  `role` `login` (recognised as login provider, also further along a
  redirect chain across hosts: `what` is the chain, e.g. `login.kanton.ch →
  idp.agov.admin.ch`), `hint` (the service is named in the
  Content-Security-Policy of a page, kind `csp`; listed, not counted in
  `users` and not on the map of users), `law` (a cantonal enactment names
  the service, from `legal` in `config/model.toml`: evidence kind `law` with
  `where` = reference and article, `what` = quote, `src` = the enactment,
  `title`; the entry carries `scope`; a legal basis, not detected use, so not
  counted in `users` and shown apart on the map), `participant` or
  `issuer`, `verifier` or `issuer_or_verifier` (swiyu Trust Registry, matched by UID; roles as in the register), `holder`
  (vLEI: active Legal Entity credential of the entity's LEI, evidence kind `vlei`), `kind` of evidence
  `registry`, `vlei`, `law`, `path`, `redirect`, `csp`, `spf`, `txt`, `dkim`, `cname` or `mx`. An implementation can
  appear in more than one block (swiyu: trust infrastructure and identity). `alternatives` (authentication
  only): foreign login providers used instead, `{"id", "name", "country",
  "users"}`. Only implementations with sources and a check date appear.
  `register`: an official list of recognised providers for the block,
  `kind` `zertes` (seal and time stamp blocks, from the Swiss Trusted List of
  the SAS) or `delivery` (data exchange: delivery platforms recognised by the
  EJPD, list of the BJ, kept by hand in `config/model.toml` with `checked`)
  or `vlei` (on the implementation `vlei` of the identity block, not on the
  block: qualified vLEI issuers from the GLEIF API,
  `data/gleif/vlei_issuers.json`; per provider also `lei`, `country`, `src`
  (GLEIF record), the service `since` is the qualification date; the register
  carries `api` and `checked`, `issued` is null; whether an entity holds a vLEI
  is not published and not measured),
  or `swiyu` (trust infrastructure: participants of the swiyu Trust Registry,
  `data/swiyu/trust_registry.json`, read from the public API of production
  and sandbox. Authenticity (since 2.4.1): the pipeline decodes the trust
  statements (JWS-signed JWT) without verifying their signatures; the published
  values rest only on the TLS connection to the registry host. A statement
  altered at the registry or on a compromised path would be published as
  read (residual risk; `docs/research/RES-SWIYU-TP.md`); per provider also `env` (`production` | `sandbox`), `did`,
  `state_actor`, `src` (the API query returning the statement), `roles`
  (`issuer` with a protected issuance authorisation, `verifier` with a
  verification query or protected verification authorisation, else
  `issuer_or_verifier`: the identity statement is provided by issuers and
  verifiers, Trust Protocol 2.0) and `issues`
  (credential types it is authorised to issue); the
  service `since` is the date of the statement. Every name the registry
  publishes is shown, names of persons included; the register's
  `envs` gives per environment `api`, `participants` (all), `unnamed`
  (entries without a name) and `verifiers` `[{"did", "name" (null when not
  published), "statements", "purposes": [{"scope", "name", "description"}],
  "src"}]` with names and descriptions per language `de`, `fr`, `rm`, `en`;
  since 2.20.0 the register also carries `history`, the count history of the
  registry: `[{"date", "envs": {env: {"identity", "verification",
  "issuance_auth", "verification_auth", "non_compliance",
  "protected_issuance", "participants", "verifiers", "issuers"}}}]`, oldest
  first, one point per `date`, both environments in every point, every member
  an integer ≥ 0. `identity`, `verification`, `issuance_auth` and
  `verification_auth` are the numbers of identity trust statements,
  verification query public statements, protected issuance authorisation
  trust statements and protected verification authorisation trust statements
  returned by the list endpoints `/api/v2/<kind>/` of the environment with
  their default `filterActive=true`, i.e. the statements the registry deems
  active (Trust Protocol 2.0, draft, last edited 2026-12-15, section «Trust
  Registry»,
  https://swiyu-admin-ch.github.io/specifications/trust-protocol-v2-0/#retrieving-identity-trust-statements
  and the three following subsections; the producer does not verify whether
  a statement is active); `non_compliance` is the number of entries of
  `non_compliant_actors` of the Non-Compliance Trust List Statement read from
  `/api/v2/non-compliance-trust-list`, and `protected_issuance` the number of
  entries of `vct_values` of the Protected Issuance Trust List Statement read
  from `/api/v2/protected-issuance-trust-list` (same specification, sections
  «Non-Compliance Trust List Statement (ncTLS)» and «Protected Issuance Trust
  List Statement (piTLS)»; the entries themselves are not published);
  `participants`, `verifiers` and `issuers` are, for the same read,
  `envs.*.participants`, the number of members of `envs.*.verifiers` and the
  number of participants with at least one credential type in `issues`. A
  point states the counts first read on `date`; every later successful read
  up to the read that produced the next point gave the same counts. A point
  is recorded only when the counts differ from those of the previous point;
  of two reads on one date the later one is kept. Days without a successful
  read (failed read, no run) are not marked. The history holds counts only:
  no name, DID or other value of an entry (pipeline docs/adr/ADR-006.md
  R-OOR-4). It is `[]` until the first read after 17.12.2026. The pipeline
  reads the registry daily (workflow «swiyu Trust Registry daily») and with
  every snapshot; register `checked` is the date of the read whose data are
  published, which is the later of the last read that changed the registry
  data (any member other than the date of the read) and the last snapshot; a
  daily read that finds only the date changed is not published (decision of
  Daniel Saeuberli, 17.12.2026). Since 2.21.0 the history members
  `identity`, `verification`, `issuance_auth` and `verification_auth` are the
  numbers of statements of the kind that are valid at the time of the read
  (SV-3; before: the statements returned with `filterActive=true`; for the
  read of 17.12.2026 the two differ only for production verification query
  public statements, 1761 against 1706, SV-4); a read in which a trust
  list could not be read adds no point (its count is unknown); the change
  of a trust list statement that the registry issues anew with the same
  content (members `jti`, `issued_at`, `valid_from`, `expires_at`) and the
  time of the read `fetched_at` are not a change of the registry data. The
  names and descriptions of `verifiers` are given since 2.21.0 also in `it`.
  Since 2.21.0 (section «swiyu statement validity»,
  SV-1 to SV-6): `participants`, `unnamed`, `providers` and `verifiers`
  count and list only statements valid at the time of fetching (before
  2.21.0: every statement the registry returned by default); the register
  carries `fetched_at` (the time of fetching, at which validity was
  evaluated, SV-2) and per environment `statements` (per statement kind
  `identity`, `verification`, `issuance_auth` and `verification_auth`:
  `total` and the number per validity class of SV-3), `other` (DIDs whose
  identity trust statements are all not valid: `[{"did", "validity" (of the
  latest statement), "issued", "expires", "statements" (their number),
  "src"}]`, without a name, docs/adr/ADR-006.md R-OOR-3),
  `non_compliance` and `protected_issuance` (the trust list statements of
  SV-5, `null` where the list could not be read) and `dids` (the number of
  DIDs named by a statement of the environment, each with a file
  `swiyu/<id>.json`); per provider also `flags` (the entries of the valid
  non-compliance trust list naming its DID: `[{"flagged_at", "reason"}]`,
  `reason` per language) and `expires` (`exp` of its identity trust
  statement as a UTC date),
  `{"kind", "source", "rules",
  "issued", "sequence", "next_update", "providers": [{"name", "uid",
  "trade_names", "services": [{"name", "kind", "for", "since"}], "withdrawn"}]}`;
  `uid` is `null` where the register gives none or gives a value that is not
  a UID in an accepted representation (ID-2); `uid_received` (since 2.6.0,
  present only where the register gave a UID value that differs from the
  published `uid`) is that value as received (e.g. swiyu sandbox
  `CHE274893645`, published as `uid` `CHE-274.893.645`);
  the service `kind` (closed enumeration) is, in a `zertes` register,
  `certificates` (qualified certificates, `for` `signatures` and/or
  `seals`), `remote_qscd` or `timestamp`, and equals the register `kind` in
  the other registers (`delivery`, `vlei`, `swiyu`), where `for` is empty;
  only granted services, `withdrawn`
  counts the withdrawn ones. A provider or participant with a UID that has a
  page also carries `seat` `{"bfs", "canton", "town"}` from the UID register
  (for the map of the users of swiyu).
  `control`: the lever per building block of the control layer, a view
  across all layers (`blocks`, `lever`, `checks`, `sources`, `checked`,
  `assessment`: true when the lever is the radar's assessment and the
  sources state the mechanism only); only approved entries with sources appear.

`swiyu_dids.json`
: (since 2.21.0) Index of the detail files of the DIDs named by a statement
  of the swiyu Trust Registry (SV-6): `{"schema", "checked" (date of
  fetching), "fetched_at", "dids": {<DID>: {"path" (`swiyu/<id>.json`,
  ID-23), "envs" (the environments whose statements name the DID)}}}`,
  ordered by DID. Written by every build; `dids` is empty and `checked` and
  `fetched_at` are `null` without swiyu data. A consumer resolves the detail
  file of a DID through this index. Since 2.22.0 each entry also carries, per
  environment of `envs`, `name` (as `name` of `swiyu/<id>.json`), `lists`
  (the lists that name the DID, SX-5) and `log` (`status`, `versions` and
  `deactivated` of the DID log summary of SV-6, `null` where no DID log was
  requested).

`swiyu/<id>.json`
: (since 2.21.0) One DID named by a statement of the swiyu Trust Registry: the
  subject of a statement, an actor of the non-compliance trust list or an
  issuer of a type of the protected issuance trust list (SV-6). `{"schema",
  "did", "checked", "fetched_at", "envs": {<env>: {…}}}`; per environment
  `api`; `name` (from the valid identity trust statement, `null` without
  one, docs/adr/ADR-006.md R-OOR-3); `uid` (as received); `state_actor`;
  `src` (per statement kind present, the API query returning every
  statement of the DID of that kind, active or not:
  `…/api/v2/<kind>/?sub=<DID>&filterActive=false`); `statements` (every
  statement of the DID, ordered by kind and issue time: `kind`, `jti`,
  `issued_at` (`iat`), `valid_from` (`nbf`), `expires_at` (`exp`),
  `validity` and `reason` (SV-3), and per kind `name` and `state_actor`
  (`identity`; `null` unless the statement is valid), `scope`
  (`verification`), `vct` and `vct_name` (`issuance_auth`), `fields`
  (`verification_auth`)); `counts` (statements per validity class);
  `purposes` (`{<scope>: {"name", "description"}}` per language, of the
  scopes of its verification query public statements); `flags` (entries of
  the non-compliance trust list naming the DID, with `list_validity` and
  `src` of the list); `protected_issuance` (types of the protected issuance
  trust list the DID holds a valid authorisation for, with `list_validity`
  and `src`); `log` (the DID log summary of SV-6; `null` where no DID log
  was requested in the run that wrote the data). Names are published as the
  registry publishes them; the file holds no earlier name (R-OOR-4).

`swiyu_list/<env>-<list>.json`
: (since 2.22.0) One list of one environment of the swiyu Trust Registry
  (section «swiyu list files», SX-1 to SX-5): `<env>` `production` or
  `sandbox`, `<list>` one of `identity`, `verification`, `issuance_auth`,
  `verification_auth`, `non_compliance`, `protected_issuance` (ID-24); twelve
  files, written by every build that has swiyu data read since 2.22.0.
  `{"schema", "env", "list", "abbr" (the abbreviation of the statement type in
  Trust Protocol 2.0: `idTS`, `vqPS`, `piaTS`, `pvaTS`, `ncTLS`, `piTLS`),
  "checked", "fetched_at", "src" (the API URL read), "spec" (the section of
  Trust Protocol 2.0 that defines the statement type), "api_spec" (the
  section that defines its retrieval), "read" (false where a trust list could
  not be read), "statements" [row], "entries"}`; `entries` only for the two
  trust lists (`actors` or `types` of SV-5, `null` where the list was not
  read). A row: `sub`, `jti`, `issued_at`, `valid_from`, `expires_at`,
  `time`, `status`, `status_reason`, `validity`, `reason`, `jwt`, `header`,
  `payload`, `withheld` (SX-2 to SX-4). Statements are published as the
  registry publishes them, current state only; the file holds no earlier
  statement (R-OOR-4).

`governance.json`
: the legal bases of the governance view, from `config/governance.toml`:
  `{"schema": 2, "checked", "laws": [law, …]}`. A law: `id`, `level`
  (`federal` | `canton`), `canton` (code for cantonal law, `null` for
  federal law), `abbr`,
  `name`, `ref` (SR, BBl or cantonal systematic number), `url`, `status` (`in_force` |
  `angenommen` | …), `status_text`, `status_sources` (`[{"title", "url"}]`),
  `scope` (who it applies to), `languages` (languages in which the act is officially published; cantonal acts are not translated into other languages), `provisions` (`[{"art", "text", "url",
  "blocks"}]`: article, short summary close to its wording, link to the
  article, building blocks of `model` it concerns, `i18n` `{fr, it, en}` the
  summary in other languages), `blocks` (union of the provisions' blocks),
  `i18n` (`{lang: {"abbr", "name", "status_text", "scope", "status_sources"}}`,
  `status_sources` a list of titles in the order of `status_sources`, from
  `config/governance.i18n.toml`; not official translations, French and
  Italian follow the official texts). Only laws whose provisions all carry a
  link appear.
  Binding type (since 2.29.0; pipeline issue #412, decision 7 of Daniel
  Saeuberli, 22.12.2026, option A: the type is stated on this list, which
  keeps its name `laws`): each law carries `kind` and `binding`. `kind`
  (closed enumeration): `enactment` (a federal act of the kinds published
  in the Amtliche Sammlung, PublG Art. 2, consolidated in the SR, Art. 11;
  also an adopted act not yet published there), `agreement` (an agreement
  between the Confederation and the cantons published in the BBl),
  `standard` (a standard of a standards body), `recommendation` (a
  publication of a federal office that recommends measures), or `null`
  where no source of the kind is recorded (on 22.12.2026 every cantonal
  act). `binding`: for whom the item is binding or a recommendation,
  `[rule, …]` in the order of `config/governance.toml`, `[]` where no
  source is recorded («not set»). A rule: `{"effect", "for", "basis",
  "i18n"}`: `effect` (closed enumeration) `binding` (legal obligations
  arise for the addressees), `recommendation` (the item recommends; it does
  not oblige the addressees), `binding_if_declared` (binding for the
  addressees once a competent authority declares it binding; whether a
  declaration was made is not stated); `for` the addressees (German text),
  or `null` for «the addressees named in `scope`»; `basis` (`[{"title",
  "url"}]`, at least one) the exact source of the rule (article, Ziff. or
  section of a page); `i18n` `{lang: {"for"}}` (`fr`, `it`, `en`; absent
  where `for` is `null`). Sources used on 22.12.2026: PublG Art. 2, 8 and
  11 (federal acts in the AS and SR), the framework agreement on the
  Digitale Verwaltung Schweiz Ziff. 2 Abs. 3 (BBl 2021 3030), the page
  «Verbindlichkeit von eCH-Standards» of the association eCH, EMBAG Art. 12
  Abs. 1 and the page «IKT-Minimalstandards» of the Bundesamt für
  Cybersicherheit (obligation by sector). `binding` does not state which
  provision binds whom; `scope` states the addressees as the act names
  them. Since 2.29.0 `status` can also be `issued` (a standard or
  recommendation published by its issuer; no entry into force applies), an
  item of `kind` `agreement`, `standard` or `recommendation` carries `level`
  `federal` (a national item, not cantonal law) and can have provisions with
  `blocks` `[]`, and the links of a law of `kind` `standard` or
  `recommendation` point to the issuer's page instead of Fedlex. A consumer shall show `effect` with
  `for` and the basis, and shall not present an item of `effect`
  `recommendation` as an obligation (docs/EDITORIAL.md ED-14).

`requirements.json`
: (since 2.12.0; issue #307; REQ-F-020, REQ-F-021, US-025; approval gate
  REQ-CON-003) the approved entries of the good-practice catalogue
  (`config/practice.toml`) as a requirements list for specifications
  (Pflichtenhefte) and calls for tender, written by `tlsmap public`
  (`src/tlsmap/plan.py`, `requirements_list`) to
  `output/public/v2/requirements.json` and served as
  `/v2/data/requirements.json`. Structure: `{"schema": 2, "checked",
  "blocks": [{"block", "items"}], "items": [item, …]}`.
  RQ-1 (selection): an entry of `config/practice.toml` shall appear in
  `items` if and only if it has `approved = true`, a check date (its own
  `checked`, else the `checked` of the file), an `effort` of the enumeration
  below and at least one source with a `title` and a link starting with
  `https://`. An entry with `approved = false`, without `approved` or
  failing any other condition shall not appear in any member of the file;
  the producer emits no diagnostic in the file. The member `review` of an
  entry (notes for the reviewer) shall never be published.
  RQ-2 (item): `id` (the entry's identifier, ID-21), `blocks` (building-block
  keys of `model`, ID-17, in the order of `config/model.toml`: every block
  whose `checks` or `mail` list contains a check of the item; `[]` when no
  block measures any of them), `checks` (check ids, ID-17, at least one, the
  conformity checks by which the radar verifies the requirement),
  `requirement` (the requirement text), `step` (the next step for an
  organisation that does not meet it), `effort` (closed enumeration),
  `assessment` (true when requirement and step are the radar's assessment
  based on the sources and the sources state the mechanism, not the
  obligation), `sources` (`[{"title", "url"}]`, at least one, each link to
  the exact location: RFC section, article of an enactment, section of a
  standard; `https://` only), `rule` (`{"title", "url"}`: section 2 of the
  published rating rules, which defines the pass, partial and fail criteria
  of each listed check, from `[public] rules` of `config/settings.toml`;
  `null` where that setting is empty), `checked` (date of the check of the
  entry, DT-2 class L). Texts are English as approved (source texts English
  since 27.11.2026); `requirements.json` carries no `i18n`.
  RQ-3 (order): `items` in the order of the entries in
  `config/practice.toml`; `blocks` lists every building block of `model`
  that has at least one item, in model order, with `items` the ids of its
  items in the order of `items`; an item with several blocks appears under
  each.
  RQ-4 (empty list): where no entry meets RQ-1, the file shall be
  `{"schema": 2, "checked": null, "blocks": [], "items": []}`; the consumer
  shall then state that no requirement is approved and shall not substitute
  draft entries. `checked` is the latest `checked` of the items, `null` when
  `items` is empty.
  RQ-5 (verbal form): the producer publishes `requirement` as approved and
  does not rewrite it. Whether a requirement uses «shall» or «should»
  (ISO verbal forms, `docs/adr/ADR-022.md` section 5.1 item 8; REQ-F-021) is decided at approval
  (`docs/adr/ADR-027.md` P-27, recommendation, not decided); the file
  carries no member stating the normative strength.
  Informative: the file is the requirements list only; the package of
  measures with the requirement text, the HERMES solution requirement with
  acceptance criterion and the SLA and ISDS items of REQ-F-021 and REQ-F-023
  are not part of it. On 13.12.2026 no entry is approved, and the file is
  the empty list of RQ-4.

`procurement.json`
: (since 2.29.0; pipeline issue #407, decisions of Daniel Saeuberli,
  22.12.2026; use of simap.ch: issue #316, decision of 14.12.2026, option B)
  observed requirements of public buyers on sovereign capabilities and on
  the reuse of public components, quoted from notices published on
  simap.ch, from the curated file `config/procurement.toml` (`tlsmap
  public`, `src/tlsmap/procurement.py`, `published`). Structure:
  `{"schema": 2, "checked", "notice", "components": [component, …], "items":
  [item, …], "searches": [search, …]}`.
  PR-1 (selection): an `[[observed]]` entry shall appear in `items` if and
  only if it has `approved = true`, a check date `checked`, a retrieval
  time `retrieved` that is not before 08:00 (Europe/Zurich) of the
  publication date of the notice and not after the build, links `url` and
  `api` starting with `https://www.simap.ch/`, and a quoted field with at
  least one block (PR-3). The terms of the simap.ch API allow disclosure to
  third parties from 08:00 of the day of publication (Ziff. 5); the
  producer publishes no entry before that time. An entry failing any
  condition shall not appear in any member of the file. The members
  `review`, `html`, `proc_office_id`, `project_id` and `publication_id` of
  an entry are never published. Contact fields of a notice (names, e-mail
  addresses and telephone numbers of persons) are not quoted and not
  stored.
  PR-2 (item): `id` (ID-26), `topic` (closed enumeration), `component` (the
  `id` of an element of `components` where `topic` is `public_component`,
  else `null`), `class` (closed enumeration: `mandatory` an eligibility
  criterion, participation condition or requirement on the subject of the
  procurement that a compliant offer must meet; `award_criterion` an award
  criterion or its description; `mentioned_only` named without obligation
  or evaluation), `direction` (closed enumeration: `require`, `prefer`,
  `exclude`, `none`), `own_component` (true where the procurement is for
  the component itself), `quote` (PR-3), `lang` (language of the quoted
  text, ID-18), `original` (true where `lang` is the creation language of
  the publication, `base.creationLanguage`; translations are not quoted),
  `criterion` (`{"title", "weighting"}` for a quoted criterion: its title as
  published and, for an award criterion, its weighting in per cent as
  published, else `null`; `criterion` is `null` for a quoted free-text
  field), `source`, `buyer`, `retrieved` (time of retrieval), `checked`
  (date of the review of the entry), `blocks` (building-block keys, ID-17:
  the `blocks` of the component, `[]` without component).
  `source`: `{"number", "type", "date", "corrected", "title", "lot",
  "field", "label", "url", "api"}`: the publication number
  (`base.publicationNumber`, e.g. `9002-01`), the publication type as
  published (`base.type`, e.g. `tender`, `advance_notice`,
  `direct_award`; a value of the source, ID-19, not an enumeration of this
  contract), the publication date (`base.publicationDate`), `corrected`
  (`base.corrected`; `false` where the publication carries no such member),
  the title of the project in the language quoted, `lot` (`{"number",
  "title"}` of the lot whose field is quoted, else `null`), `field` (the
  path of the quoted member in the publication document of the simap.ch
  API, e.g. `lots[0].qualificationCriteria[8]`), `label` (the label of the
  field or section on the page of simap.ch, e.g. «Eignungskriterien»),
  `url` (the page of the publication on simap.ch: `…/project-detail/<project
  id>` for the current publication of a project, `…/<publication id>/past`
  for an earlier one) and `api` (the URL of the publication document,
  operation `getPublicationDetail`).
  `buyer`: `{"name", "recipient", "entity", "recipient_entity"}`: `name`
  the procurement office as the publication names it
  (`project-info.procOfficeAddress.name`), `recipient` the requiring office
  where the publication names another organisation
  (`project-info.procurementRecipientAddress.name`, organisation name only),
  else `null`; `entity` and `recipient_entity` the entity keys (ID-10)
  assigned to them by the curated map `[[buyer]]` of
  `config/procurement.toml`, else `null`. A key is assigned only where the
  map records its basis (the institution path of simap.ch, or the identical
  name of an entity of the radar); no UID is derived from a name.
  PR-3 (quoted text): `quote` lists the quoted parts in the order of the
  publication, `[{"part", "label", "blocks"}]`: `part` (closed
  enumeration: `description` and `verification` of a criterion, `field` a
  free-text field), `label` the label of the part on simap.ch (e.g.
  «Beschreibung», «Nachweis», «Gegenstand und Umfang des Auftrags»), and
  `blocks` `[{"kind", "text"}]`: the value of the member as received, a
  text in HTML, divided into blocks at its paragraph and list-item elements
  in document order (`kind` `p` or `li`), every other markup removed,
  character references decoded, a line break element as U+000A, leading
  and trailing white space of a block removed and blocks without text
  dropped; no other character is changed. A part is the complete member;
  excerpts are not published (decision 5 of 22.12.2026).
  PR-4 (notice and presentation): `notice` is the constant «Dies ist keine
  amtliche Veröffentlichung. Massgebend sind die auf der Plattform
  www.simap.ch veröffentlichten Daten.» (terms of the simap.ch API, Ziff.
  5; issue #316, condition 1). A consumer shall show `notice` on every view
  that shows an item, shall show the quoted text unchanged and visibly
  distinct from its own texts, shall present an item as an observed
  requirement of the buyer it names and not as a recommendation of the
  radar, and shall link `source.url`.
  PR-5 (components): `{"id", "name", "operator", "url", "service",
  "blocks", "checked"}` from `[[component]]`, every component named by an
  item, in the order of the file: `id` (ID-26), `name` and `operator` as
  recorded, `url` the operator's page that describes the component,
  `service` the `id` of an implementation of `infrastructure.json` or of a
  row of `providers.json` (ID-12) that is the component, else `null`,
  `blocks` the building blocks of `model` under which `infrastructure.json`
  lists that implementation, in model order (`[]` otherwise), `checked`.
  PR-6 (searches): the search records of `[[search]]` with `approved =
  true`, `{"id", "target", "method", "query", "period", "retrieved",
  "projects", "hits", "result"}`: `target` a component `id` or a `topic`,
  `method` (closed enumeration `api_search`, `full_text`), `query` the
  search value or the patterns as used, `period` `{"from", "to"}`,
  `retrieved` the date of the search, `projects` the number of projects
  searched, `hits` the publication numbers found, `result` (closed
  enumeration `found`, `not_mentioned`). The class «not mentioned» is
  stated only by a search record.
  PR-7 (order, empty list): `items` in the order of the entries in
  `config/procurement.toml`; `checked` is the latest `checked` of the items,
  `null` when `items` is empty. Where no entry meets PR-1, `items` and
  `components` are `[]`; the consumer shall then show no item and shall not
  substitute entries that are not approved.
  Informative: tender documents are not used; they are obtained only after
  registration as a vendor (decision 3 of 22.12.2026). On 22.12.2026 the five
  extracts E1 to E5 of pipeline docs/research/RES-SIMAP-REQUIREMENTS.md are
  approved; further observed entries are recorded with `approved = false`.

`evidence/<level>-<id>.json`
: the evidence behind the values of one entity, loaded only when a host is
  opened: `{"schema": 2, "key", "hosts": {host: {"at", "ips", "cert",
  "chk", "product", "discovered", "first_seen", "deployment", "observations", "pqc"}}, "ct_truncated"}`, only for hosts listed in its entity file. `at` the time of the
  first live measurement (UTC), `null` where no address of the host was
  measured live, `ips` `[[ip, asn, as_name, country], …]`,
  `cert` `{"src", "id", "iss", "org", "val", "exp", "nb", "key", "url", "sha256", "served", "logged", "log", "fetched"}` or `null`,
  `chk` `[[check, status, value, method, detail], …]` with `method` how the
  value was obtained (e.g. `dns-ns-asn`, `rdap`, `tls`) and `detail` the zone,
  register entry or URL it refers to. `value` is a string, except for
  `own.ct` after a live measurement (an integer: the smallest number of SCTs
  over the addresses that served a certificate) and `own.dnssec` (a boolean:
  whether the host's zone is DNSSEC-signed); it is not `null`. For
  `sov.registrar` the `method` states the origin of the registrar country
  (since 2.9.0, section «Origin of country values», OC-3): `rdap-address`,
  `registrar-table`, `registrar-table-assessment` or `unrecorded`, and
  `rdap` where the check is `n/a` (no country).
  `cert`: `src` (closed enumeration) is the Certificate Transparency source of
  the certificate, `ctlogs` (ctlogs.dev, since 2.13.0), `crtsh` or `certspotter`,
  with `id` its identifier there and `exp` its expiry; `src` is `""` where no certificate of the host was found in
  Certificate Transparency (a host from the host list of critical services,
  `data/hosts_ch.csv`), and then `id` and `exp` are `""`. `iss`, `org` and
  `val` are those of the certificate served at the live measurement where an
  address served one, else those of the certificate found in Certificate
  Transparency; `val` is `unknown` where neither gives the validation level.
  A host with `discovered` `dns-standard` carries, where Certificate
  Transparency holds a current wildcard certificate for its parent name
  (`*.<domain>` for `<label>.<domain>`), that certificate in `src`, `id` and
  `exp`; otherwise `src`, `id` and `exp` are `""` as for a listed host
  without a certificate in Certificate Transparency.
  Since 2.13.0 (docs/adr/ADR-039.md): `nb` is the start of validity
  (`notBefore`) of the certificate found in Certificate Transparency, `""` where
  `src` is `""`, `null` in snapshots that did not record it (before 2.13.0);
  `key` is the key type and size of that certificate, «<key type> <bits>»
  (`RSA 2048`, `EC-secp256r1 256`, `Ed25519 256`; the key type alone where no
  size is recorded), `null` where not recorded (crt.sh records carry a key only
  where the certificate was downloaded; ctlogs.dev rows state it, member
  `key_algo`); `url` is the page of the certificate at its source, where the
  values can be verified: `https://crt.sh/?id=<id>` for `crtsh`,
  `https://ctlogs.dev/cert/<id>` for `ctlogs`, `null` for `certspotter`, for
  `src` `""` and without `id`. A consumer that shows a value of a `ctlogs`
  certificate shall show the attribution «Certificate data: ctlogs.dev» with a
  visible link to `https://ctlogs.dev` (licence of 14.12.2026, ADR-039 D3).
  Since 2.14.0 (issue #403), describing the observation of the certificate in
  Certificate Transparency: `sha256` the SHA-256 fingerprint of that
  certificate (64 lower-case hexadecimal digits), `null` where not recorded
  (crt.sh records carry it only where the certificate was downloaded;
  ctlogs.dev certificate records state `final_sha256`, `null` where ctlogs.dev
  holds only the precertificate); `served` `true` where an address of the
  host presented a certificate with the same fingerprint at the live
  measurement (an entry of `observations` with equal `sha256`), `false` where
  the host was probed (`deployment` `served`, `ct_only` or, since 2.19.0,
  `unreachable`) and no address
  presented it, `null` where `sha256` is `null` or the host was not probed;
  `logged` the earliest SCT timestamp (RFC 6962 section 3.2, the time at which
  a log promised to incorporate the entry) among the log entries of the
  certificate that the source lists, a UTC instant `YYYY-MM-DDTHH:MM:SSZ`;
  `log` `{"id", "entry", "url"}` of that log entry: `id` the log ID
  (RFC 6962 section 3.2, SHA-256 of the log's public key) in lower-case
  hexadecimal as the source states it, `entry` its index in the log (integer,
  `null` where not stated), `url` the log's URL (`null` where not stated);
  both from the ctlogs.dev certificate record (`GET /v1/cert/<id>`, member
  `sightings`: `log_id`, `entry_idx`, `log_url`, `sct_ts`; pipeline
  `docs/ARCHITECTURE.md` section 4.7.8, CTL-8) or carried from the previous
  snapshot's row of the same certificate; `null` for crt.sh and Cert Spotter
  records (their search answers state no log entry), where the record was
  not fetched, and in snapshots before 2.14.0; `fetched` the UTC instant at
  which the discovery query that returned the certificate was answered,
  `null` where not recorded (snapshots before 2.14.0); the answer can come from
  the producer's HTTP cache, which keeps a Certificate Transparency answer at
  most `cache_ttl_hours.ct` (72) hours (pipeline CTE-6), so the retrieval from
  the source can lie up to that long before `fetched`. The crt.sh reference of
  a `crtsh` certificate is `id` with `url`.
  Since 2.15.0 (pipeline docs/adr/ADR-039.md amendment 1, `docs/ARCHITECTURE.md`
  section 4.7.8, CTL-8 and CTL-8a; decision of Daniel Saeuberli, 14.12.2026),
  the producer requests the ctlogs.dev certificate record only for
  certificates used by at least one host whose live measurement presented no
  certificate (`deployment` `ct_only`, `unreachable` or `not_probed`, and names that are not
  measured live). For a host with `src` `ctlogs` and `deployment` `served`
  whose certificate record was neither carried from the previous snapshot nor
  requested for another host with the same `id`: `sha256` is the SHA-256 of
  the certificate an address of the host presented whose issuer organisation,
  serial number and validity (`notBefore`, `notAfter`) equal those of the
  certificate found in Certificate Transparency (the same certificate: a CA
  assigns a serial number unique among the certificates it issues,
  RFC 5280 section 4.1.2.2), and `null` where no presented certificate is
  equal in all of them or the comparison could not be made (serial number not
  stated); `served` is `true` where `sha256` is not `null`, `false` where every
  presented certificate differs in issuer organisation, serial number or
  validity, and `null` where the comparison could not be made; `logged` and
  `log` are `null` (no certificate record). Where the certificate record is
  available, `sha256` is `final_sha256` of the record or, where that is
  `null` (precertificate only), the SHA-256 of a presented certificate equal by
  the comparison above. For hosts with `deployment` `ct_only`, `unreachable` or `not_probed`
  and for other sources nothing changes. `iss`, `org`, `val` and `key` of a
  served host come from the served certificate as before.
  `deployment` (since 2.14.0, issue #403; closed enumeration): the deployment
  status of the host's certificate. `served`: the live probe connected to at
  least one address of the host and that address presented a certificate in
  the TLS handshake; `ct_only`: the probe established a TCP connection to at
  least one address of the host (in any attempt) and no address presented a
  certificate, so certificate data come from Certificate Transparency only
  (`cert.src` not `""`) or are absent; `unreachable` (since 2.19.0, pipeline
  docs/adr/ADR-043.md): addresses of the host were probed and the probe
  established a TCP connection to none of them after all attempts (every
  attempt ended in a connect timeout, a refusal or a routing error), so the
  measurement observed nothing about the host's TLS service; `not_probed`: no
  address of the host was probed (the probe did not run or was refused for
  the batch, or no address was eligible, e.g. IPv6 addresses where the probe
  host has no IPv6). From rating rules 0.2.0 only `served` hosts count
  towards the entity's values (docs/RATING.md, «Hosts that do not answer»).
  From 2.14.0 to 2.18.0 `ct_only` also covered the case now published as
  `unreachable`; for snapshots measured before 2.19.0 the producer
  classifies such hosts again from the recorded error text of each address
  (pipeline docs/adr/ADR-043.md R-PR-6: `TimeoutError: timed out`
  from the TCP connect, `ConnectionRefusedError`, and `OSError` errno 101 or
  113 establish that no TCP connection was made; any other or no error text
  leaves `ct_only`). From 2.19.0 the live probe repeats an attempt after a
  connect timeout, a refusal or a reset (pipeline docs/adr/ADR-043.md
  R-PR-1, `config/settings.toml` `[probe]` `attempts`,
  `retry_delays_seconds`); before 2.19.0 it made one attempt per address.
  `observations` (since 2.14.0, issue #403): one entry per address the live
  probe attempted (2.14.0 to 2.18.0 stated «connected to»; the producer has
  always listed every attempted address), `[{"ip", "port", "protocol", "at",
  "presented", "sha256", "connected", "attempts", "error_class"}]`: the TLS
  connection to `ip` on `port` 443 with the host name as SNI (`protocol`
  `tls`, closed enumeration), `at` the time of the last attempt (UTC
  instant, `null` where not recorded), `presented` whether a certificate was
  presented, `sha256` its SHA-256 fingerprint (`null` where none was
  presented); since 2.19.0 (pipeline docs/adr/ADR-043.md) `connected`
  whether a TCP connection to the address was established in an attempt
  (`true`, `false`; `null` where not determinable: an error text that does
  not establish it, or none recorded), `attempts` the number of connection
  attempts made to the address (integer ≥ 1; `null` for snapshots measured
  before 2.19.0, which made one attempt), `error_class` the class of the
  error that ended the final attempt (closed enumeration, section «Closed
  enumerations»; `null` after an attempt in which the address answered,
  where the certificate presented failed validation (the reason is in
  `served[].err`), and where not determinable). `[]` where the host was not
  probed. The endpoint host is the evidence key `host`.
  `cert` is `null` where neither Certificate Transparency nor the live
  measurement gave a certificate. Where an address serves a
  certificate that does not validate, `served` lists it per address:
  `[{"ip", "err" (message of the TLS library), "iss", "exp", "sha" (SHA-256 of
  the certificate), "names" (its DNS names, at most 20), "subj" (common name),
  "name_ok" (true when its names cover the host by RFC 6125 section 6.4.3
  although the library reported a mismatch: a possible measurement error),
  "src" (crt.sh by SHA-256, `null` where the SHA-256 is not known, `sha`
  then `""`)}]`; `names`, `subj` and `name_ok` from the run of
  2.12.2026 on, `null` before.
  `product` (since 2.7.0; ADR-036 D1, issue #372): the product
  identification of the host's HTTPS response, `{"method", "server",
  "x_powered_by", "withheld", "ip", "at"}`, or `null` where none was recorded;
  specified in section «Product identification» (PI-1 to PI-4).
  `discovered` (since 2.10.0; issue #321; closed enumeration): how the host
  came into the radar's scope. `ct`: its name appears in a current
  certificate in Certificate Transparency under a domain of the entity;
  `dns-standard`: its name is one of the standard names `www`, `mail`,
  `webmail`, `autodiscover`, `mta-sts`, `login`, `portal` under a domain of
  the entity, not found by name in Certificate Transparency, resolving to an
  address in public DNS and not a DNS wildcard answer (pipeline repository
  `docs/ARCHITECTURE.md` section 4.7.5, SND-1 to SND-12); `listed`: the host
  is listed for the organisation in the host list of critical services.
  Every host of an organisation is `listed`; standard names are resolved
  only for entities that are not organisations and have no shared domain.
  Hosts measured before 2.10.0 are `listed` for organisations and `ct`
  otherwise (the only sources at the time). The resolution of standard
  names is disabled in the pipeline until enabled by decision (review #45);
  while it is disabled no host is `dns-standard`.
  `first_seen` (since 2.13.0; ADR-039): the first appearance of the host name
  in Certificate Transparency, from the entity's hostname history (entry
  `cthistory/<level>-<id>.json`, HH-5): `{"logged", "not_before", "src"}` with
  `logged` the date of the first SCT timestamp of the name and `not_before`
  the earliest validity start of a certificate naming it, both as stated by
  ctlogs.dev, and `src` the search page `https://ctlogs.dev/?q=<host>`; `null`
  where the entity has no history file or its history does not hold the name.
  The name is matched literally: a wildcard host `*.<domain>` has the history
  of the name `*.<domain>`, a host covered only by a wildcard certificate has
  none.
  `ct_truncated` (since 2.13.0; pipeline `docs/ARCHITECTURE.md` section 4.7.8,
  CTL-6): the discovery queries of the entity whose ctlogs.dev answer was cut
  by the page cap `[sources.ctlogs] max_pages`, `[{"domain", "pages",
  "rows"}]` (pages and rows read; integers, `null` where not recorded),
  sorted by `domain`; `[]` when none. Rows come newest first, so a cut answer
  lacks the oldest certificates of the window (valid now or expired within the
  last 90 days); hosts named only in those can be missing.
  `pqc` (since 2.25.0): post-quantum information of the host, not rated;
  specified in section «Post-quantum information» (PQ-1 to PQ-7).

`cthistory/<level>-<id>.json`
: (since 2.13.0; decision of Daniel Saeuberli, 14.12.2026, «History should
  be shown»; docs/adr/ADR-039.md) the hostname history of one entity from
  ctlogs.dev, loaded only when the history is opened:
  `{"schema": 2, "key", "source": {"title": "ctlogs.dev", "url":
  "https://ctlogs.dev"}, "fetched", "queries": [{"name", "complete", "url"}],
  "hosts": [[name, logged, not_before, last_not_after], …]}`.
  HH-1 (presence): `tlsmap public` shall write the file for an entity when at
  least one history query of the snapshot (pipeline `results.json.gz` member
  `ct_history`, `/v1/hosts-history/<name>` of ctlogs.dev) belongs to it under
  HH-2 and has no error, and HH-3 yields at least one name; the entity's member `ct_history` names the path, else
  it is `null` and no file is written. Entities whose `no_data` is `shared`
  have no file. A snapshot measured without ctlogs.dev history (no key, a plan
  without history, or a snapshot before 2.13.0) has no file for any entity.
  HH-2 (queries): a history query belongs to an entity when its name equals
  one of the entity's `domains`, lies under one, or one of the domains lies
  under it; for an organisation, when it equals one of its hosts. `queries`
  lists them sorted by `name`, with `complete` false where the page cap
  `[sources.ctlogs] history_max_pages` ended the paging (HH-4) and `url` the
  search page `https://ctlogs.dev/?q=<name>`; at least one entry.
  HH-3 (hosts): every name held by the belonging queries that equals or lies
  under a domain of the entity (organisation: equals one of its hosts), once,
  sorted by name (code point order). `logged` is the date of the first SCT
  timestamp of the name (`first_seen`), `not_before` the date of its earliest
  validity start (`first_not_before`), `last_not_after` the date of its latest
  expiry, `null` where ctlogs.dev does not know the latest record. Dates are
  the first ten characters of the instants ctlogs.dev states (UTC). Where two
  queries hold the same name, the earliest `logged` and `not_before` and the
  latest `last_not_after` are taken. Rows without `first_seen` or
  `first_not_before` are not published.
  HH-4 (completeness): the history covers names certified since 2013 as
  indexed by ctlogs.dev; it is not a statement that a name is in use. A query
  with `complete` false lacks names after the last page read (the API sorts
  by name). `fetched` is the earliest UTC date of retrieval of the belonging
  queries, `null` where not recorded.
  HH-5 (evidence): evidence `first_seen` of a host is `logged` and
  `not_before` of the row with the host's name.
  HH-6 (licence and attribution): the file is evidence for one entity; the
  producer offers no file that combines the history of several entities
  (licence of 14.12.2026: no redistribution as dataset, feed or API). A
  consumer that shows any value of the file shall show the attribution
  «Certificate data: ctlogs.dev» with a visible link to `source.url`.

`rss/<level>-<id>.xml`
: RSS 2.0 feed of one entity, one item per month (newest first): value,
  change to the previous month, categories, mail; link to the report page
  `#/org/<key>/bericht?m=YYYY-MM` under `[public] site` of
  `config/settings.toml`. German only. The key in the links and the file
  name in `atom:link href` are percent-encoded (RFC 3986 section 2.1).
  Since 2.14.0 the description of an item whose history point has a
  `source_change` ends with a German sentence stating the change of the
  Certificate Transparency source and that a change of values can come from
  it (for `to` `ctlogs`: «Ab <Monat> werden Hosts mit ctlogs.dev gefunden; es
  werden mehr Hosts gemessen; eine Veränderung der Werte kann aus der
  breiteren Abdeckung stammen.»).
  Format, elements and media type:
  section «Encoding, syntax and media types» (SER-4 to SER-6).

`benchmarks.json`
: values 0–100 with one decimal; per level and series (`overall`, `cat:<category>`, `chk:<check>`, `mail`,
  `blk:<layer>.<block>`): with at least 40 entities the best 5 % by rank,
  `{"mode": "top", "share": 0.05, "value": <lowest in the group>, "mean": …, "group": n, "examples": [keys], "n": …}`;
  otherwise the single best, `{"mode": "best", "value": …, "examples": [keys], "n": …}`.
  `n` is the number of entities of the level with a value in the series
  (the ranked population); `examples` lists up to 5 keys of the group. In mode
  `best`, `examples` lists the entities that reach the highest value, ordered by
  key, at most 5; with `tie_rule = "one"` in `config/model.toml` only the first
  (tie rule provisional, docs/adr/ADR-027.md, P-05).
  Series without any value are left out.

`entities/<level>-<id>.json`
: one entity: `schema`, `key`, `kind`, `id`, `name`, `canton`, `domains`, `uid`,
  `uid_name`, `sector`, `subsector`, `place`;
  `posture` (`overall`, `categories`, `lights`, `checks` with
  pass/partial/fail/assessed, `resources`, `knockouts`, `distribution`,
  `not_counted`);
  `not_counted` (since 2.14.0; rating rules 0.2.0, docs/RATING.md «Hosts that
  do not answer»): `{"ct_only", "unreachable", "not_probed"}` (`unreachable`
  since 2.19.0; for a snapshot merged before 2.19.0 the producer moves the
  hosts it classifies `unreachable` from `ct_only`, pipeline
  docs/adr/ADR-043.md R-PR-6), the number of rated hosts of
  the entity with that deployment status (evidence `deployment`), which do not
  count towards `overall`, `categories`, `lights`, `distribution`,
  `knockouts` and `resources`; their DNS-based checks count in `checks`, so
  `checks.*.assessed` can exceed `resources`; `null` for a snapshot rated
  before rating rules 0.2.0 (every rated host counted);
  `lights` `{"overall", "ownership", "sovereignty", "security", "privacy"}`
  the traffic-light colour of each value (`green` from `cfg.green`, `yellow`
  from `cfg.yellow`, else `red`; `none` for a `null` value), `{}` without
  rated resources; `distribution` `{"green", "yellow", "red", "none"}` the
  number of rated resources per colour of their `overall`, `{}` without
  rated resources;
  `mail` (`overall`, `checks`, `domains`, `detail` per domain
  `{"domain", "overall", "checks", "mx"}` with `overall` the mail value of the
  domain (0–100 or `null`); each detail
  check `{"check", "status", "value", "src"}`, `value` a string, `src` the DNS query the value
  was read from, `null` for `mail.starttls`; `mx` (since 2.7.0; ADR-036 D1,
  issue #372) the SMTP greetings of the domain's mail servers, `[{"host",
  "method", "greeting", "withheld", "ip", "at", "port", "protocol", "pq"}]` (`port`
  25 and `protocol` `smtp-starttls` since 2.14.0, issue #403: the connection
  of the STARTTLS probe), `[]` where none was
  recorded, specified in section «Product identification» (PI-1 to PI-4);
  `pq` (since 2.25.0) the post-quantum key exchange of the mail server, not
  rated, section «Post-quantum information», PQ-3);
  `src` where the entity's values come from: `{"evidence"` (path of the
  evidence file of its hosts), `"checks"`, `"scores"`, `"aggregation"`,
  `"mail"}` (links to the sections of the rating rules that define the
  checks, turn them into scores and combine hosts into the entity's values);
  `layers` (`{layer: {block: {"v", "m", "n"}}}`, same blocks as `model`);
  `dependencies` (see below); `stack`
  `{"tld", "dns", "host", "ca", "root", "dnssec"}`: `tld` the top-level
  domains of the entity's domains, `dns` `[[operator, country], …]` (up to
  4 network operators of its name servers), `host` `[[country, n], …]` (up
  to 4 countries of the networks serving its hosts in use, with the number
  of hosts), `ca` `[[name, country, n], …]` (up to 4 issuing CAs with the
  country of the controlling company and the number of hosts; `name` `""`
  for hosts with no certificate from Certificate Transparency or the live
  measurement, `Unknown CA` for an issuer not in the CA register), `root`
  `[["owner (CC)", n], …]` (up to 4 owners of the root CAs of its hosts in
  use, with the number of hosts; the country written as in MV-3), `dnssec` (true when at
  least one of its zones is DNSSEC-signed); a country is an ISO code, or
  `""` where unknown; `no_data` (reason when unrated; closed
  enumeration, section «Closed enumerations»);
  `shared_web` (since 2.19.0; pipeline docs/adr/ADR-043.md, decision 3):
  `{"url", "source", "checked"}` where the entity publishes its website as a
  page under the canton's domain while its own domains carry other services
  (for example mail), `null` otherwise: `url` the page (https), `source` the
  address at which this is observed or stated, for example the entity's own
  web address answering with a redirect to `url` (http or https), `checked`
  the date of that observation (DT-2 class L); from the producer's list
  `data/overrides.json` (`shared_web`) at publication. The entity's own
  domains stay measured and its mail stays rated;
  `ct_stale` (true when Certificate Transparency failed for at least one
  domain and its hosts and certificates come from the previous snapshot;
  DNS, network and live checks are current);
  `ct_history` (since 2.13.0): the path of the entity's hostname history file
  (`cthistory/<level>-<id>.json`, HH-1), `null` where none is written;
  `awards` (since 2.27.0): the path of the entity's award notices of simap.ch
  (`awards/<level>-<id>.json`, AW-1), `null` where none is written;
  `carried_from` (`YYYY-MM-DD` or `null`: set only when the snapshot was
  merged with the override of docs/adr/ADR-020.md and this entity's batch
  was missing; all values of the entity are those of the snapshot of that
  date, not of this snapshot);
  `hosts` (`host`, `overall`, `cats`, `status`, `critical`, `knockout`,
  `unreachable`, `deployment`); `cats` the four category values of the host in the order
  ownership, sovereignty, security, privacy (0–100 or `null`); `deployment`
  (since 2.14.0) the host's `deployment` in the evidence file, `null` where the
  evidence file has no entry for the host.
  `plan` (Phase 3, not shown on the site before the good practice is
  approved): `{"base", "target", "target_kind": "benchmark", "goal": null,
  "proposed_value", "reaches", "items": [{"check", "hosts", "sample",
  "value", "gain", "effort", "practice", "proposed"}]}` or null without
  rated resources. Per check that fails or partly passes on at least one
  rated resource (and `knockout` for invalid or revoked certificates): the
  entity value if it passed on every affected resource (`value`, `gain`
  against `base`), the number of affected hosts and up to 20 of them
  (`sample`). Same rules as the rating (check and category weights, points,
  critical resources three times). `target`: the benchmark of the level
  (mean of the best 5 %, or the best) until a yearly goal is agreed (`goal`).
  `proposed`: the smallest set in order of gain that reaches `target`;
  `reaches` false when all measures together stay below it. `effort` and
  `practice` (id in `config/practice.toml`) only for approved entries, else null.
  `services`: the matrix services × functions, `[{"service", "host",
  "hosts", "cells"}]`. `service` is `website`, `portal`, `login`, `gever`
  (GEVER application), `remote` (remote access such as VPN, from 27.11.2026;
  `operate` shows operator and country of its network) or `mail`, recognised by host name
  (`[apps]` in `config/stack.toml`) or, for mail, the mail domain; `host`
  the host (or mail domain) shown, `hosts` how many hosts of this kind were
  rated. `cells` per function `resolve` (check `sov.dns`), `registrar`
  (`sov.registrar`), `secure` (`sov.ca`; mail: `mail.starttls`), `operate`
  (`sov.hosting`; mail: `mail.mx`), `identity` (`own.identity`; mail:
  `mail.dmarc`): `{"check", "status", "value", "count": {"pass", "partial",
  "fail"}}`, where `status` and `value` are those of `host` and `count`
  covers all hosts of the kind; `value` is a string, `null` where `status` is
  `null`; every service carries all five functions, the cell `null` where no
  check applies (for `mail`: `resolve` and `registrar`). Seals and
  time stamps are not measurable from outside and have no cell.
  `uses`: the services of the building blocks the entity uses,
  `[{"id", "service", "block", "role", "env", "evidence", "service_posture",
  "service_hosts"}]`, `evidence` as in `users_list`; `service_posture` is the posture value (`overall`) of
  the service, shown beside the entity's own value as part of its supply
  chain, never part of it (decision 23.11.2026); `id` is the implementation `id` (page `#/dienst/<id>`).
  Besides the roles of `users_list`, two roles come from the data exchange
  services (`data/exchange/`): `exchange_participant` (sedex: participants
  whose sedex ID is `1-<BFS number>-n` for a municipality or `2-<canton>-n`
  for a canton; `assessment: true` because the ID scheme is not documented;
  evidence kind `sedex_dir` with `src` = the participant directory and kind
  `sedex_id` with `where` = sedex ID, `what` = domain; no participant names)
  and `publisher` (I14Y: publisher UID = entity UID, federal offices without
  UID by name; `counts` per entry type; evidence kind `i14y_<type>` with `src`
  = the API query for the publisher and `n` = number of entries). Both carry
  `fetched`; `env` is `null`. A building block without a value of its own
  (`m` `none`) shows these uses instead of a value.
  `swiyu`: the entity's identity trust statements in the swiyu Trust
  Registry, matched by its UID: `[{"env", "name", "did", "src",
  "state_actor"}]`, empty without one.
  `identity`: the LEI of the entity, matched by its UID in the GLEIF
  data (`data/gleif/lei.json`, CC0): `{"lei", "name", "entity_status",
  "registration_status" (ISSUED, LAPSED …), "next_renewal", "src" (link to
  the GLEIF record), "fetched", "vlei"}`, `null` without an LEI. `vlei`: the
  active Legal Entity vLEI of the LEI in GLEIF's vLEI index
  (`data/gleif/vlei_credentials.json`): `{"said", "issued", "qvi" (LEI of the
  issuer), "src" (the credential in the index), "oor" (active OOR credentials
  of the LEI: `[{"person", "role", "since", "src"}]`, published as GLEIF
  publishes them, decision 24.11.2026), "fetched"}`, `null`
  without one.
  `parts` (federal level only): the department by the domains of its
  offices as listed in `config/entities.toml`, `[{"domain", "office", "hosts",
  "overall", "knockouts"}]`; `office` the administrative unit whose
  abbreviation equals the first label of the domain, from Annex 1 of the
  RVOV (`data/federal/units.json`): `{"abbr", "name", "i18n": {fr, it},
  "src", "version"}`; where the first label is no abbreviation, the unit
  named in the title of the domain's start page or by the first label of its
  redirect target (`data/federal/by_title.json`), then with `via`
  `{"title", "url", "checked"}`; where neither names it (since 2.23.0), the
  unit of Annex 1 RVOV whose website domain the domain is in the
  Staatskalender der Schweizerischen Eidgenossenschaft
  (https://www.staatskalender.admin.ch/; pipeline
  `data/federal/staatskalender.json`, issue #314), then with `via`
  `{"source": "staatskalender", "url", "checked", "stale"}`: `url` the
  unit's page in the Staatskalender, `checked` the date of retrieval,
  `stale` (present only as `true`) when the last refresh failed and the
  stored retrieval, at most 35 days old, was used; the frontend shows the
  attribution «Staatskalender der Schweizerischen Eidgenossenschaft» with
  `url` and `checked` wherever it shows such an office; else `null`. A
  department's domains can include website domains of its offices that
  only the Staatskalender supplies (measured from the run after their
  retrieval); a host counts for the longest matching domain;
  `overall` is the mean of its rated hosts, `null` without one; `key` the
  key of the office entity (`office:<department>-<abbr>`) where there is one.
  Office entities (level `office`) carry `parent` (key of the department)
  and `office` (the unit as in `parts`); `canton` is null.
  `democratic_control` (since 2.28.0, issue #411; information, no check,
  weight, value or benchmark depends on it): the result per building block
  as specified in section «Sovereign democratic control» (DC-2).

`contributions.json` (specified, not implemented)
: status and integration of community contributions as specified in
  docs/PRODUCT.md section 15: per contribution `id`, `kind`, `entity`,
  `status`, `history`, `reason`, `run` and `effect`. `tlsmap public` does not
  write the file, and `output/public/v2/` does not contain it; a consumer
  shall not expect it. Content, source, contact address and review notes of a
  contribution are never published.

## swiyu statement validity

This section is normative (since 2.21.0; decision of Daniel Saeuberli,
17.12.2026; pipeline issue #408). It applies to register kind `swiyu` of
`infrastructure.json`, `swiyu_dids.json` and `swiyu/<id>.json`. Sources:
«Trust Protocol» version 2.0, status «draft - content is under review and may
still change», last edited 2026-12-15
(https://swiyu-admin-ch.github.io/specifications/trust-protocol-v2-0/), applied
by «Swiss Profile Trust» version 1.0, status «draft - technically complete,
but might to be reformulated», last edited 2026-10-26
(https://swiyu-admin-ch.github.io/specifications/swiss-profile-trust/); «Swiss
Profile VC» version 1.0, status «draft», last edited 2026-12-08
(https://swiyu-admin-ch.github.io/specifications/swiss-profile-vc/), section
«Token Status List (TSL) Draft 20», which profiles the Internet-Draft
draft-ietf-oauth-status-list-20 of 20 April 2026 (work in progress, not an
RFC; https://www.ietf.org/archive/id/draft-ietf-oauth-status-list-20.html);
RFC 7519; «The did:webvh DID Method» v1.0
(https://identity.foundation/didwebvh/v1.0/) and «Trust DID Web - did:tdw -
v0.3», status «HISTORICAL» (https://identity.foundation/didwebvh/v0.3/).
All retrieved 17.12.2026.

**SV-1 (statements read).** The producer reads from the Trust Registry of
both environments (`https://trust-reg.trust-infra.swiyu.admin.ch`,
`https://trust-reg.trust-infra.swiyu-int.admin.ch`) every statement of the
kinds `identity` (`/api/v2/identity-trust-statement/`), `verification`
(`/api/v2/verification-query-public-statement/`), `issuance_auth`
(`/api/v2/protected-issuance-authorization-trust-statement/`) and
`verification_auth`
(`/api/v2/protected-verification-authorization-trust-statement/`), each with
the query parameter `filterActive=false` (Trust Protocol 2.0, «Trust
Registry»: with the default `true` the registry returns only statements «it
deems active», and «The client still needs to validate the statements»), and
the trust list statements `/api/v2/non-compliance-trust-list` and
`/api/v2/protected-issuance-trust-list` (one statement each). A localised
claim `<claim>#<language tag>` (Trust Protocol 2.0, «Localization»; BCP 47) is
published per primary language subtag `de`, `fr`, `it`, `rm`, `en`: the tag
with region `CH` first, then the tag without region, then the first other
region; the non-localised value is published as `en` only where no localised
value exists.

**SV-2 (time of evaluation).** Validity is evaluated once, at the time of
fetching, published as `fetched_at` (instant, DT-2 class I) and as its UTC
date `checked`. A statement valid at `fetched_at` can be expired, revoked or
suspended when the data are displayed; a consumer that shows validity shall
show `fetched_at` or `checked` with it and shall not re-evaluate the validity
from the published dates.

**SV-3 (validity classes).** Each statement is assigned exactly one class, by
the first rule that applies:

| Class | Rule |
| --- | --- |
| `malformed` | `exp` is absent or not a number, or `nbf` is present and not a number (Trust Protocol 2.0, «JWT Format»: `exp` is required) |
| `not_yet_valid` | `nbf` is present and `fetched_at` < `nbf` (RFC 7519 section 4.1.5) |
| `expired` | `fetched_at` ≥ `exp` (RFC 7519 section 4.1.4) |
| `status_unknown` | the statement type defines a `status` claim (every kind except `verification`, Trust Protocol 2.0, «Statement types») or the statement carries one, and its status cannot be determined; `reason` names the cause: `no_status_reference` (no `status.status_list` with `uri` and a non-negative integer `idx`), `uri_outside_status_registry`, `fetch_failed: <class>`, `sub_differs_from_uri`, `status_list_expired`, `lst_not_zlib` (draft-20 section 8.3, steps 2, 4 a, 4 c, 5), `index_out_of_bounds` (step 6), `status_list_issuer_differs` (the DID of the `kid` of the status list differs from the DID of the `kid` of the statement; Trust Protocol 2.0, claim `status`), `status_type_0x..` (a status type other than 0x00 to 0x02) |
| `revoked` | status 0x01 «INVALID» (draft-20 section 7.1) |
| `suspended` | status 0x02 «SUSPENDED» (draft-20 section 7.1) |
| `valid` | none of the above: within the time window and, where evaluated, status 0x00 «VALID» |

The time window precedes the status (draft-20 sections 7.1 and 8.3). The
status is read from the status list token named by `status.status_list.uri`
(`application/statuslist+jwt`), bit position per draft-20 section 4.1 (index
`idx`, `bits` bits per status, packed from the least significant bit),
`lst` decompressed with DEFLATE in the ZLIB format (RFC 1950). `reason` is
`null` for every class other than `status_unknown`. A verification query
public statement without a `status` claim is evaluated by its time window
only.

**SV-4 (limits).** The signatures of statements and of status list tokens
are not verified (draft-20 section 8.3, step 3 a, not performed; BL-056; as
stated since 2.4.1 for register `swiyu`): a published class rests on the TLS
connections to the Trust Registry and the status registry. The comparison of
`kid` values in SV-3 compares identifiers as published, not keys. Status
list tokens are read only from the status registry of the environment
(`status-reg.trust-infra.swiyu.admin.ch`,
`status-reg.trust-infra.swiyu-int.admin.ch`; Swiss Profile VC 1.0, «12.1.
Observability of Issuers»). The producer does not use the registry's own
selection of active statements: on 17.12.2026 the production registry
returned with `filterActive=true` 17 of 25 identity trust statements (equal to
the statements classed `valid` under SV-3) and 1706 of 1761 verification
query public statements, all 1761 of which are within their time window and
carry no status claim; the criterion of that selection is not documented
(pipeline docs/research/RES-SWIYU-SOURCES.md section 7).

**SV-5 (trust lists).** `non_compliance`: `jti`, `issued_at`, `valid_from`,
`expires_at`, `validity` and `reason` of the list statement (SV-3), `src`
(the API path) and `actors` `[{"did", "name", "flagged_at", "reason"}]`:
`flagged_at` as published (RFC 3339), converted to an instant (DT-1;
fractional seconds truncated; `null` where it is not a date-time with
offset); `reason` per language (SV-1); `name` from the valid identity trust
statement of the actor in the same environment, else `null`. A provider
carries `flags` only from a list whose `validity` is `valid`. The radar
publishes the entry as the registry publishes it; it does not establish the
facts of the reason. `protected_issuance`: the same members of the list
statement and `types` `[{"vct", "name", "issuers": [{"did", "name"}]}]`, one
entry per value of `vct_values` in list order; `issuers` are the subjects of
valid protected issuance authorisation trust statements whose `can_issue.vct`
equals the value (Trust Protocol 2.0, «Protected issuance»: «Issuers who
issue such a VC MUST have a Protected Issuance Authorization Trust
Statement»), in the order read; `name` of the type is `can_issue.vct_name` per
language of the first such statement, `null` without one; an issuer's
`name` comes from its valid identity trust statement, else `null`. A listed
issuer is authorised by the registry; whether it issues credentials is not
observed.

**SV-6 (DID logs).** For every DID named by a statement of an environment
(subjects, actors of the non-compliance list, issuers of SV-5; no other DID,
no enumeration: the Base Registry offers none, pipeline
docs/research/RES-SWIYU-SOURCES.md section 2.3) the producer requests the DID
log only where the DID is a `did:webvh` or `did:tdw` DID whose domain
component is the Base Registry host of that environment
(`identifier-reg.trust-infra.swiyu.admin.ch`,
`identifier-reg.trust-infra.swiyu-int.admin.ch`); the URL is derived by «The
DID to HTTPS Transformation» (did:webvh 1.0, section of that name; did:tdw
0.3, same section), `GET` with `Accept: application/jsonl+json`. `log`:

| Member | Content |
| --- | --- |
| `status` | `read` (HTTP 200); `unknown` (any other outcome: HTTP 404, 425 or another status, network failure); `not_read` (another DID method or another host; no request) |
| `http`, `url`, `reason` | the final HTTP status (`null` without a response or request), the URL requested (`null` for `not_read`), the cause where not read per a specification (`not_on_base_registry`, `http_<status>`, `network: <class>`, `not_json_lines`, `empty_log`, `method_version_not_supported`, `entry_format_differs_from_method`, `version_numbers_not_consecutive`) |
| `structure` | `spec`: the first entry declares the parameter `method` `did:webvh:1.0` or `did:tdw:0.3`, the method of the DID equals the method of that value, every entry has the form of that version (did:webvh 1.0, «The DID Log File»: a JSON object with `versionId`, `versionTime`, `parameters`, `state`, `proof`; did:tdw 0.3, «The DID Log File»: a JSON array of five items, `parameters` third) and the version numbers of `versionId` are 1 to n; `unverified`: any other log that was read; `null` when not read |
| `spec` | the URL of the section «The DID Log File» of the version applied (`structure` `spec`), else `null` |
| `versions` | the number of non-empty lines of the log (`read`), else `null` |
| `method` | the value of the parameter `method` of the first entry, else `null` |
| `deactivated` | `structure` `spec`: the value of the parameter `deactivated`, carried from entry to entry, default `false` (did:webvh 1.0, «did:webvh DID Method Parameters», `deactivated`; did:tdw 0.3, «Deactivate (Revoke)»); `unverified`: the flag as published, `true` where any JSON object of the log carries `"deactivated": true`, `false` where one carries `false` and none `true`, else `null`; `null` for `unknown` and `not_read` |
| `created`, `updated` | `versionTime` of the first and of the last entry as instants (DT-1), `null` unless `structure` is `spec` |
| `scid_match` | whether the SCID segment of the DID equals the parameter `scid` of the first entry, `null` unless `structure` is `spec` |

A failed request is never published as a deactivation, although did:webvh 1.0
(«Deactivate (Revoke)») names the removal of the log as a way of retiring a
DID: an absent log is not distinguishable from an outage. Entry hashes, the
derivation of the SCID, the proofs and witness proofs are not verified;
`structure` `spec` states the form of the log, not its integrity or
authenticity. The DID log is requested with the client policy `swiyu`
(pipeline docs/EXTERNAL_SERVICES.md EXT-43), one request per DID and run.

Conformity: `tests/test_swiyu.py` (boundaries of `nbf` and `exp`, every class
of SV-3, flagged participant, list not valid, DID logs of both versions, HTTP
404 and 425, DIDs outside the Base Registry, no name of a statement that is not
valid); the JSON Schemas `infrastructure.schema.json`,
`swiyu_dids.schema.json`, `swiyu_did.schema.json`.

## swiyu list files

This section is normative (since 2.22.0; decision of Daniel Saeuberli,
17.12.2026: the swiyu views of the radar take the functions and presentation
of the open-source «Swiyu Trust Registry Explorer» (https://trustexplorer.ch,
version 1.2.15) as a model). It applies to `swiyu_list/<env>-<list>.json` and
to the members `name`, `lists` and `log` of `swiyu_dids.json`. Sources as in
section «swiyu statement validity»; section names of «Trust Protocol» 2.0
as cited there.

**SX-1 (lists).** Per environment there are six lists: the four statement
kinds of SV-1 (`identity`, `verification`, `issuance_auth`,
`verification_auth`), each with every statement the registry returned with
`filterActive=false` over all pages, in the order returned (page by page,
within a page in the order of `content`), and the two trust lists
(`non_compliance`, `protected_issuance`), each with the one statement read
(none where it could not be read: `read` false, `statements` empty,
`entries` `null`). The file of a list is written also when the list is
empty.

**SX-2 (row).** Each statement is one row. `jwt` is the statement in JWS
Compact Serialization (RFC 7515 section 7.1) exactly as received, with
leading and trailing white space removed; `null` where it is withheld
(SX-4). `header` (the JOSE header) and `payload` (the JWT claims set, RFC 7519
section 4) are `null` where `jwt` is given: the consumer obtains them by
base64url-decoding the first two parts of `jwt` (RFC 7515 section 2,
«Base64url Encoding») as UTF-8 JSON. Where `jwt` is `null`, `header` and
`payload` are given as decoded, without the claims named in `withheld`. Their
members are values as received: they are not enumerated by this contract,
not subject to NUM-3 and DT-2, and are R1 as a whole («Classification of
published fields»). `sub` and `jti` are the claims of the same name where
they are non-empty strings, else `null`; `issued_at`, `valid_from` and
`expires_at` are `iat`, `nbf` and `exp` as instants (DT-2 class I), `null`
where absent or not a number. The signature part of `jwt` is published but
not verified (SV-4).

**SX-3 (separate classes).** Besides `validity` and `reason` of SV-3, each
row carries the two components separately: `time` is the class of the time
window at `fetched_at` (`malformed`, `not_yet_valid`, `expired` or `valid`,
by the first three rules of SV-3, in their order); `status` is the status in
the referenced status list (`valid`, `revoked`, `suspended`, or
`status_unknown` with `status_reason` as `reason` in SV-3), evaluated by the
same rules as in SV-3 but whatever the time window, and `null` where the
statement type defines no `status` claim and the statement carries none
(verification query public statement), or where status lists were not read
in the run. `status_reason` is `null` unless `status` is `status_unknown`.
`validity` remains the combined class of SV-3; a consumer that shows `time`
and `status` apart shall show `validity` as the class that applies (for
example a statement with `time` `expired` and `status` `revoked` has
`validity` `expired`).

**SX-4 (names of statements that are not valid).** For an identity trust
statement whose `validity` is not `valid`, `jwt` is `null`, and the claim
`entity_name` and every localised claim `entity_name#<tag>` are removed from
`payload` and named in `withheld` (docs/adr/ADR-006.md R-OOR-3: a name whose
statement is revoked, expired, suspended or not yet valid is not published).
`withheld` is `[]` in every other row. No other claim is removed.

**SX-5 (index).** In `swiyu_dids.json`, `lists` of an environment names, in
the order of SX-1, every list in which the DID occurs: a statement kind where
the DID is the `sub` of at least one statement of that kind (any validity
class); `non_compliance` where the DID is an actor of the list (SV-5, any
validity of the list); `protected_issuance` where the DID is an issuer of a
type of the list (SV-5: subject of a valid protected issuance authorisation
trust statement for a listed type). `name` and `log` are those of
`swiyu/<id>.json` for the environment (`log` reduced to `status`, `versions`,
`deactivated`).

The list statement of a trust list (`jwt`, `time`, `status`,
`status_reason`) is not part of register `non_compliance` and
`protected_issuance` of `infrastructure.json`, which are unchanged. Its daily
reissue with unchanged entries is not a change of the registry data (entry
`infrastructure.json`, member `history`).

Conformity: `tests/test_swiyu_lists.py` (order of rows, JWS as received,
status outside the time window, no status column of a verification query
public statement without `status` claim, withheld name claims and JWS of
revoked and expired identity trust statements, trust lists read and not
read, index members, register without the list statement, daily reissue);
the JSON Schemas `swiyu_list.schema.json` and `swiyu_dids.schema.json`.

## Post-quantum information

Since 2.25.0. Source: pipeline `docs/PQC_SPECS.md`, proposals (1) to (5)
(issues #207 to #215), approved with the decisions of Daniel Saeuberli of
21.12.2026; publication as information only by decision of 14.12.2026. The
measurement of HTTP/3 (proposal (6), members `quic` and `h3` of
`docs/PQC_SPECS.md` section 9, issue #217) is not part of this version.

PQ-1 (status). The members of this section are information. No check status,
value, weight, traffic light, knock-out or benchmark depends on them (pipeline
REQ-F-057). A consumer that shows them MUST label them as information that is
not rated. All members are R1 (section «Classification of published fields»)
and carry no `x-origin`.

PQ-2 (evidence `pqc`). Every host of `evidence/<level>-<id>.json` carries
`pqc`: `null` where the snapshot did not record it (raw batches before format
10 of the pipeline, every snapshot before the first one measured with this
version), else `{"at", "endpoints", "ech_kem", "crypto", "crypto_ct_missing"}`.

* `at`: the UTC instant of the first live measurement of an address of
  `endpoints`, `null` where `endpoints` is `[]`.
* `endpoints`: one object `{"ip", "groups", "hrr", "large_hello"}` per address
  of the host measured live on port 443 (at most 6 per host, as `observations`),
  in the order measured; `[]` where the host was not probed live (live probing
  not requested or refused for the batch, no address, or the tests disabled
  in the pipeline configuration).
  * `groups` has exactly the members `X25519MLKEM768`, `SecP256r1MLKEM768`,
    `SecP384r1MLKEM1024` and `MLKEM768`, each a value object (PQ-5). The value
    of `X25519MLKEM768` is derived from the acceptance test of `sec.pqc` at the
    address, without a further handshake: `accepted` (endpoint value of
    `sec.pqc` `preferred` or `enabled`), `no` (the acceptance test ended with a
    TLS alert `handshake_failure` or `insufficient_security`), `failed` (any
    other failure class), `no_or_failed` (`sec.pqc` `no` with a failure class
    not recorded), `not_applicable` (the base handshake did not complete or
    negotiated TLS 1.2), `untested`. Each of the three other groups is offered
    alone in one TLS 1.3 handshake: `accepted` (completed with the offered
    group), `no` (alert `handshake_failure` or `insufficient_security`),
    `failed` (any other failure class, or completion with another group,
    class `local`), `not_applicable` (as above), `untested` (reason
    `not_scheduled`: the batch was measured in a month in which the pipeline
    does not test these groups, every third monthly snapshot; reason
    `capability`: the measuring interpreter lacks the group).
  * `hrr`: a value object, `null` where the test is disabled: one handshake
    that lists X25519MLKEM768 and X25519 but sends a key share for X25519 only,
    at an address whose `sec.pqc` value is `preferred` or `enabled`. `hrr_pq`:
    completed with X25519MLKEM768, which requires a HelloRetryRequest of the
    server (RFC 9846 section 4.2.1); `no_hrr`: completed with X25519;
    `failed`: not completed (whether a HelloRetryRequest was sent is
    unknown); `not_applicable`: `sec.pqc` value not `preferred` or `enabled`;
    `untested`.
  * `large_hello`: a value object with the member `tries`, `null` where the
    test is disabled. `tolerated`: the base ClientHello of the measuring
    interpreter already carried an X25519MLKEM768 key share (`meta.json`
    `batches.*.probe.pqc_caps.base_hello`), the `sec.pqc` value is
    `preferred` or `enabled`, or a handshake with a large ClientHello (key
    shares for X25519MLKEM768 and X25519) completed; `intolerant`: two
    attempts with a large ClientHello ended with failure class
    `handshake_timeout`, `reset` or `eof`, and an attempt with a small
    ClientHello (key share for X25519 only) to the same address completed, in
    the same snapshot; `rejected`: at least one attempt with a large
    ClientHello ended with a TLS alert (`alert` names the first) and an
    attempt with a small ClientHello completed; `undetermined`: no attempt
    with a small ClientHello completed, or the failure classes of the large
    attempts fit neither `intolerant` nor `rejected`; `not_applicable`: no TCP
    connection was established for the base handshake, or it failed with a
    failure class other than `handshake_timeout`, `reset`, `eof` or `alert`;
    `untested`. `tries` lists the attempts in order, `[{"hello", "fail"}]`
    with `hello` `large` or `small` and `fail` the failure class or `null`
    (completed), `[]` where no handshake was made; `fail` and `alert` of the
    value object are those of the last large attempt that did not complete.
* `ech_kem`: the HPKE identifiers of the Encrypted Client Hello
  configurations of the host's HTTPS resource records (RFC 9848 section 3,
  RFC 9849 section 4), from the DNS answer of the check `prv.ech` (no further
  query): `null` where that query failed, `[]` without HTTPS record or without
  `ech` parameter, else one object `{"version", "kem_id", "class", "suites"}`
  per ECHConfig, in the order of the answer and of the list. `version` and
  `kem_id` are four-digit lower-case hexadecimal strings (`0xfe0d`,
  `0x0020`); for a version other than `0xfe0d` `kem_id` and `suites` are
  `null` and `class` `unsupported_version`; a list whose lengths are
  inconsistent gives one object with `version`, `kem_id` and `suites` `null`
  and `class` `invalid`. `class` classifies `kem_id` by the IANA registry
  «HPKE KEM Identifiers» (file of 10.11.2026): `traditional`
  (0x0010 to 0x0016, 0x0020 to 0x0022), `pre_standard_hybrid` (0x0030), `pq`
  (0x0040 to 0x0042), `pq_t_hybrid` (0x0050, 0x0051, 0x647a), `reserved`
  (0x0000), `unregistered` (any other value). `suites` lists the
  HpkeSymmetricCipherSuite entries `[{"kdf_id", "aead_id"}]` (four-digit
  hexadecimal strings), `null` where the configuration ends before them.
  `prv.ech` is unchanged.
* `crypto`: the certificate cryptography inventory, one object
  `{"sha", "src", "pos", "spki_oid", "spki", "key_bits", "curve_oid",
  "sig_oid", "sig"}` per certificate of the chains the server sent in the
  completed base handshakes of the live measurement (`src` `probe_chain`,
  `pos` the position in the chain, 0 for the leaf; once per certificate and
  position), followed by the certificate found in Certificate Transparency
  where its DER encoding was available to the producer (`src` `ct`, `pos`
  `null`). `sha` is the SHA-256 of the DER encoding (64 lower-case
  hexadecimal digits); `spki_oid` and `sig_oid` the dotted OIDs of the
  subject public key algorithm and of the signature algorithm (RFC 5280
  sections 4.1.2.7 and 4.1.1.2), read without constructing the public key;
  `spki` and `sig` their classes (closed enumerations); `key_bits` the
  modulus length of an RSA key, else `null`; `curve_oid` the named-curve OID
  of an EC key, else `null`. `[]` where no certificate was obtained.
* `crypto_ct_missing`: `1` where the host has a certificate in Certificate
  Transparency whose DER encoding was not available, so that it is not in
  `crypto`; else `0`.

PQ-3 (mail). Each element of `mail.detail[].mx[]` of the entity file
carries `pq`: `null` where not recorded, else a value object (PQ-5) with the
member `at` (UTC instant of the determination). Two SMTP sessions at most are
added after the STARTTLS session of the mail server, each with STARTTLS on
port 25: M-A offers X25519MLKEM768 alone, M-B (only after M-A accepted)
offers key shares for X25519 and X25519MLKEM768, X25519 first. Values:
`preferred` (M-A accepted, M-B selected X25519MLKEM768), `enabled` (M-A
accepted, M-B completed with another group), `enabled_unconfirmed` (M-A
accepted, M-B did not complete), `no` (M-A ended with alert
`handshake_failure` or `insufficient_security`), `failed` (M-A ended with
another failure class, among them `smtp`), `tls12_only` (the STARTTLS
session negotiated TLS 1.2), `not_applicable` (the STARTTLS session did not
complete), `untested`. No value per domain or entity is formed.

PQ-4 (`meta.json`). `batches.*.probe.pqc_caps` is `{"python", "openssl",
"groups", "base_hello"}` or `null` where the batch did not record it:
`python` the version of the measuring interpreter, `openssl` its OpenSSL
library (`ssl.OPENSSL_VERSION`), `groups` the groups of PQ-6 that the library
implements, `base_hello` `{"bytes", "key_shares"}` the length of the first
flight of the base handshake context and the groups it sends key shares for
(`null` where not determined).

PQ-5 (value object). `{"v", "fail", "alert", "reason"}`: `v` the value; `fail`
the failure class of the handshake or session that determined it (closed
enumeration), `null` where none failed; `alert` the received TLS alert as a
lower-case name (RFC 9846 section 6, for example `handshake_failure`,
`insufficient_security`, `protocol_version`), `null` without alert; `reason`
for `v` `untested`: `not_probed`, `capability` or `not_scheduled`, else
`null`. The exception text of a failure is not published (it can contain
reply text of the server).

PQ-6 (labels). The groups are those of the IANA registry «TLS Supported
Groups» (file of 05.11.2026): X25519MLKEM768 (4588, Recommended Y),
SecP256r1MLKEM768 (4587, Recommended N), SecP384r1MLKEM1024 (4589,
Recommended N), all RFC 10024 (Proposed Standard); MLKEM768 (513,
Recommended N) is defined by the Internet-Draft draft-ietf-tls-mlkem-11, not
an RFC; X25519 (29), secp256r1 (23), secp384r1 (24). A consumer that shows a
group or an HPKE KEM identifier MUST name its registry entry and the status
of its defining document, and MUST label MLKEM768 «Internet-Draft
draft-ietf-tls-mlkem-11». It MUST NOT state or imply that a post-quantum or
hybrid key exchange provides post-quantum authentication, or that a measured
property establishes the security of a connection. It MUST state that
`intolerant`, `rejected` and `undetermined` are observations from the
measuring network that do not identify the cause (server, middlebox or path).

PQ-7 (completeness). The values are observations of one snapshot from the
measuring network; they are not carried from an earlier snapshot. The
pipeline tests the three further groups of `groups` only every third monthly
snapshot until the operating limits of the measurement are decided (pipeline
ADR-010, issue #130); in the other snapshots they are `untested` with reason
`not_scheduled`.
## Fallbacks

This section is normative (since 2.26.0; decision of Daniel Saeuberli on
issue #163 of the pipeline repository, 14.12.2026, recorded as rules R1 to R4
in pipeline `docs/EXTERNAL_SERVICES.md` section 9.2; the identifiers R1 to R4
of that section are not the classes R1 and R2 of «Classification of published
fields»). It states how a published value is marked where its source did not
answer in the snapshot.

**FB-1 (disclosure).** `meta.json` `fallbacks` lists every fallback of the
snapshot, one entry per `source` and `outcome`, sorted by `source` and then
`outcome`; `[]` where no source fell back. `source` (closed enumeration) names
the source or the stored data:

| `source` | Source | `count` counts |
| --- | --- | --- |
| `ct_discovery` | Certificate Transparency search (all sources of the query failed) | queries |
| `ct_history` | ctlogs.dev hostname history | queries |
| `ccadb` | CCADB All Certificate Records | `null` (one index) |
| `registrar_store` | RDAP lookup of the run, filled from the stored registrar of the domain | checks `sov.registrar` |
| `registrar_lookups` | RDAP lookups of the register refresh | domains |
| `registrars` | RDAP register refresh as a whole | `null` |
| `mutations` | BFS register of municipalities, mutations | `null` |
| `tsl` | Swiss Trusted List | `null` |
| `gleif` | GLEIF API (LEI records, companies, CA group parents, vLEI) | `null` |
| `swiyu` | swiyu Trust Registry | `null` |
| `rvov` | Fedlex, RVOV annex 1 | `null` |
| `start_pages` | start pages of federal office domains (unit named in the title) | domains |
| `exchange` | sedex directories and I14Y | `null` |
| `uiddetails` | UID register, register entries, as a whole | `null` |
| `uid_lookups` | UID register, look-up of single UIDs | UIDs |
| `uid_search` | UID register, search of the UID of an administration | entities |
| `control` | UID register, register entries of the operators of sovereign democratic control, as a whole (since 2.28.0) | `null` |

`outcome` (closed enumeration): `stale`, the value of the last snapshot was
used and is published marked as in FB-2; `not_assessed`, no earlier value was
at most one snapshot old, and the value is not published (FB-3). `count` is
the number of items concerned (integer ≥ 1), `null` where the stored data of
the source were used or withheld as a whole. `data_as_of` is the UTC date of
the oldest data used (for `not_assessed` of the data withheld), `null` where
the producer did not record it.

**FB-2 (marker).** A value taken from stored data after a failed request
carries the marker of its file, the UTC date of the stored data, so that a
consumer can show the value as of that date:

* `entities`: `identity.stale` (GLEIF); `parts[].office.via.stale` and
  `office.via.stale` of the form `{"title", "url", "checked", "stale"}`
  (`checked` of a mapping kept after its start page did not answer, else
  `null`); the form with `source` `staatskalender` keeps its own `stale`
  (present only as `true`, since 2.24.0);
* `providers.json`, `providers/<id>.json`: `operator.stale`,
  `ca_group.stale` (GLEIF);
* `infrastructure.json`: register `stale` (kinds `zertes`, `vlei`, `swiyu`;
  `null` for registers kept by hand) and `usage.stale` (kinds `sedex`, `i14y`,
  `vlei`);
* `uid/<digits>.json`: `stale` (`checked` of an entry published after its
  look-up failed);
* `cthistory/<level>-<id>.json`: `queries[].stale` (boolean; the history of
  the query is the last snapshot's, and `fetched` is its date);
* `evidence`: host member `stale` `{check: date}`, present only where the
  value of a check comes from stored data (`sov.registrar` from the stored
  registrar of the domain).

Each of these members is `null` (`false`, absent for `evidence`) where the
value was obtained from its source in this snapshot. Certificates of a query
taken from the last snapshot are marked by the entity member `ct_stale` and
dated by `cert.fetched` of the evidence (since 2.14.0).

**FB-3 (age limit).** A value is used at most one snapshot after it was last
obtained from its source: a value that was itself taken from stored data in
the preceding snapshot is not used again, and the item is not assessed: the
value is absent (register, usage, identity, UID page, mapping) or the check is
`n/a` (MV-5). Exceptions decided with the rule (pipeline
`docs/EXTERNAL_SERVICES.md` section 9.6): measurements of third-party
endpoints have no fallback (PX-01); the Swiss Trusted List is used while its
`next_update` has not passed (PX-05); RVOV annex 1 is used without the
snapshot limit, identified by its consolidated version date `version` (PX-06);
the details of a certificate are reused by its identifier without age limit
(PX-04); without a CCADB index the CA attribution continues from the curated
registry of the pipeline (`config/ca_registry.toml`), not «not assessed», and
the missing index is disclosed in `fallbacks` (source `ccadb`) where a cached
index was not used (PX-11, decision of Daniel Saeuberli, 22.12.2026).

**FB-4 (publication).** A fallback does not stop the publication; the
publication fails only where the share of failed Certificate Transparency
queries exceeds the producer's threshold (pipeline `config/settings.toml`
`[sources] max_ct_error_share`). Consumer behaviour (informative): a consumer
should show a value with `stale` as a value of its date, not of the snapshot.

Conformity: `tests/test_fallback_rules.py` of the pipeline repository (stale,
withheld and disclosed values per source); the JSON Schemas
`meta.schema.json`, `entity.schema.json`, `common.schema.json`,
`infrastructure.schema.json`, `uid.schema.json`, `cthistory.schema.json`,
`evidence.schema.json`.

## Award notices of simap.ch

This section is normative (since 2.27.0; decision of Daniel Saeuberli,
14.12.2026, option B; pipeline issue #316, docs/EXTERNAL_SERVICES.md EXT-46).
Source: the public API of simap.ch, the common procurement platform of the
Confederation and the cantons (OpenAPI definition
https://www.simap.ch/api/specifications/simap.yaml), read without
authentication by `tlsmap simap`. Terms: «AGB der Nutzung des Application
Programming Interfaces (API) von simap.ch» (https://www.simap.ch/de/about/legal,
tab «AGB», version history up to «13.11.2023»), Ziff. 4 and 5.

**AW-1 (files).** `awards/<level>-<id>.json` holds the award notices whose
procurement office belongs to the entity (AW-4); `provider_awards/<id>.json`
those that name the provider `<id>` of `providers.json` as a winning vendor.
A file is written only where it holds at least one notice; the entity member
`awards` and the provider member `awards` name the path or are `null`. The
file name follows ID-10 (`file_stem` of the key) and ID-12. Members:
`schema`; `key` (the entity key, `null` in a provider file); `provider` (the
provider id, `null` in an entity file); `source` (the constant
`{"title": "simap.ch", "url": "https://www.simap.ch"}`); `notice` (AW-2);
`coverage` (AW-3); `fetched`, `stale`, `status` (AW-6); `awards`, newest
first (by `date`, then `ref`), each `{"ref", "project", "lot", "url",
"date", "decided", "type", "process", "corrected", "cpv", "authority",
"vendors"}`: `ref` the publication number of the award notice and `project`
the project number (ID-25); `lot` the lot number (integer ≥ 1) or `null`
for a notice without lots; `url` the page of the project on simap.ch
(`https://www.simap.ch/de/project-detail/<project id>`, with
`?lot-id=<lot id>` for a lot; a consumer may replace the language segment
`de` by `fr`, `it` or `en`), `null` where the project id is missing; `date`
the publication date of the notice and `decided` the date of the award
decision (`null` where not published); `type` `award` (award after an open,
selective or invitation procedure) or `direct_award` (direct award);
`process` the procedure (`open`, `selective`, `invitation`, `direct`; `null`
where not published); `corrected` whether simap.ch marks the notice as
corrected; `cpv` the main CPV code of the notice with its label per
language as published by simap.ch (`{"code", "label": {"de", "fr", "it",
"en"}}`, a label `null` where simap.ch publishes none); `authority`
`{"name", "entities"}`: `name` the name of the procurement office as
published, `entities` the radar entities it belongs to, `[{"key", "name",
"match"}]` (AW-4); `vendors` the winning vendors in the order published,
each `{"name", "uid", "withheld", "provider", "provider_match"}`: `name` and
`uid` (ID-2) as simap.ch publishes them for the vendor (`uid` `null` where
none is published), both `null` where `withheld` is `true` (AW-7);
`provider` the id of the provider of the directory (ID-12) where the vendor
is linked to one (AW-5), else `null`, and `provider_match` how
(`curated`, `uid`, `name`), else `null`.

**AW-2 (notice).** The terms of the API (Ziff. 5) require: «Die simap-Daten
dürfen inhaltlich nicht verändert werden und müssen so dargestellt werden,
dass sie sich optisch deutlich von Kommentaren oder ähnlichen Zusätzen
unterscheiden. Sie sind mit folgendem Hinweis zu versehen: «Dies ist keine
amtliche Veröffentlichung. Massgebend sind die auf der Plattform
www.simap.ch veröffentlichten Daten.»». `notice` carries this notice in the
four language versions of the terms, `{"de", "fr", "it", "en"}` (the German
version is authoritative, Ziff. 13). A consumer that shows any value of an
award file shall show, with it and visibly set apart from its own texts, the
notice in the language of the page and a link to `source.url`, and shall not
change the values published by simap.ch (names, numbers, dates, CPV labels).

**AW-3 (coverage).** `coverage` is `{"law", "cpv"}`: `law` the constant
link to Art. 48 of the Federal Act on Public Procurement (BöB, SR 172.056.1;
https://www.fedlex.admin.ch/eli/cc/2020/126/de#art_48), `cpv` the CPV codes
under which a notice's main CPV code must lie to be published
(`[{"code", "label"}]`, pipeline `config/simap.toml`; Common Procurement
Vocabulary, Regulation (EC) No 213/2008): 48000000, 72000000 and the groups
64200000, 30200000, 32400000, 32500000. Only award notices published on
simap.ch are covered: under BöB Art. 48 para. 1 and the corresponding
cantonal law, awards in open and selective procedures and direct awards from
the threshold values; awards below the thresholds (invitation procedure,
direct awards below the threshold) need not be published and are mostly
absent. A consumer that shows awards shall state this limitation; the
absence of an award notice does not mean that no procurement took place.

**AW-4 (awarding authority).** A procurement office of simap.ch belongs to a
radar entity by one of these rules (pipeline `src/tlsmap/simap.py`,
`match_offices`), stated in `match`: `curated` (assignment in
`config/simap.toml`); `name` (the office name, or its part before the first
separator, without a parenthesised part or trailing abbreviation, equals
the name or UID-register name of exactly one entity of level
`organisation`, `education` or `office`; for an office of type «communal»,
the name without «Gemeinde», «Stadt», «Commune de», … equals the name of
exactly one municipality of its canton); `institution` (the institution
tree of simap.ch: an office of the central federal administration belongs to
its department and, where the radar has one, to the office entity of its
unit; an office of type «cantonal» under «Kanton» belongs to the canton
unless the rule `name` matched it to another entity; an office under «Stadt
/ Gemeinde» belongs to the municipality named by that institution).
simap.ch publishes no UID of procurement offices; the matching is an
assignment by the radar, not a statement of simap.ch.

**AW-5 (providers).** A vendor is linked to a provider of the directory where
its UID is the UID of the operating company named in the provider's sources
in the pipeline's `config/stack.toml` or registered with the provider's LEI
in the UID register (`uid`), else where its name without legal form equals
the provider's name or the name of its operating company (`name`), or by
an assignment in `config/simap.toml` (`curated`), and only where the
provider has a file `providers/<id>.json`. Award notices are informative:
they change no rating, no dependency and no count of the directory.

**AW-6 (time of disclosure, reading and failure).** The terms (Ziff. 5)
permit disclosure of simap data to third parties «ab 8:00 Uhr des
Erscheinungstages»: a notice is published only when 08:00 Europe/Zurich of
its `date` lies before the build (`meta.json` `built`); the producer also
stores only notices released at the time of reading. `fetched` is the UTC
date of the read whose notices are published (`null` without a read).
`status` is `ok`, or `not_assessed` where there is no read or the read is
more than 45 days older than the snapshot (`meta.json` `data_generated`):
then no notice is published (pipeline failure rule R2) and only `meta.json`
`awards` states it. `stale` is `true` where the read is more than 2 days
older than the snapshot, i.e. the snapshot's own read failed and the stored
read is used (rule R1); a consumer shall then show `fetched`.

**AW-7 (organisation-level data only).** Only the members of AW-1 are
published. Names, e-mail addresses and telephone numbers of contact persons,
vendor contacts, prices, justifications and other free texts of the notices
are neither stored nor published. A vendor whose published name contains no
legal form or designation of an organisation (e.g. AG, SA, GmbH, Sàrl,
Genossenschaft, Stiftung, Verein, Kanton, Gemeinde, Universität; pipeline
`src/tlsmap/simap.py`, `ORG_WORDS`) may be a natural person (sole
proprietorship): its `name` and `uid` are `null` and `withheld` is `true`.

Conformity: `tests/test_simap.py` (records, matching, the 08:00 rule,
withholding, failure states, provider links); the JSON Schema
`awards.schema.json`; journeys AW1 and AW2 of the public repository.

## Classification of published fields

Basis: `docs/adr/ADR-005.md` (R1 to R3) and `docs/adr/ADR-026.md`, section 4.

* **R1** (data from public sources and observations every conforming client receives in a standard connection to a service the organisation offers to the public, ADR-026 section 3 item 1) is published. Since 2.7.0 this includes product identification observed in such a connection (vendor, product or version named in HTTP response header fields or a protocol greeting), published with its source (host, check, time) under section «Product identification» (docs/adr/ADR-036.md D1, which supersedes ADR-026 section 3 item 3).
* **R2** (results beyond public-source data: probes of administration or remote-access protocols such as SSH on port 22 or IKE on UDP 500 or 4500, ADR-026 section 3 item 2, ADR-036 D3) shall not be published, apart from the critical actions of ADR-026 section 3 item 4. Before 2.7.0, R2 also covered every recorded observation naming the vendor, product or version of software or of an appliance (ADR-026 section 3 item 3, superseded in part by ADR-036 D1).

The classification of each member is recorded in the JSON Schema of its file type (`docs/schema/`): a property whose schema carries `"x-origin": "R2"` is R2; every other property is R1. Every object schema is closed (`additionalProperties`, `patternProperties` or `unevaluatedProperties`), so a member without a classification fails validation. The closure states the conformity of the producer's output; a consumer applies CV-3 of section «Versioning and consumers» (unknown members). Since 2.22.0 the members of `header` and `payload` of `swiyu_list/<env>-<list>.json` (SX-2) are not enumerated: they are values as received from the swiyu Trust Registry, classified R1 as a whole by the schema of their object (`additionalProperties` with that classification). On 08.12.2026 no property is R2: every field published on 07.12.2026 is R1 (ADR-026 section 3 items 1 and 7). The measurements of BL-101 (SSH) and BL-102 (IKEv2) shall be classified R2 when they are added.

`tlsmap public` removes every R2 member from the files of `output/public/v2/` after writing them (`src/tlsmap/disclosure.py`); `tests/test_disclosure.py` fails if an R2 member appears in `output/public/v2/` or if an object schema is open. The members of section «Product identification» are R1 and carry no `x-origin` (`tests/test_product.py`). The error texts of the STARTTLS probe, which can contain reply text of the mail server, are not published: `mail.starttls` carries only the TLS versions (verified 08.12.2026, BL-014); the first line of the greeting is published only as `mail.detail[].mx[].greeting` under PI-2 and PI-3.

## Product identification

This section is normative (docs/adr/ADR-036.md D1; issue #372). «Shall»
states a requirement on the pipeline (`tlsmap run`, `tlsmap public`); a
consumer requirement names the consumer.

**PI-1 (fields and sources).** Two published members carry product
identification observed in a standard connection:

| Member | Location | Observed in | Members |
| --- | --- | --- | --- |
| `product` | `evidence/<level>-<id>.json`, `hosts.<host>` | the response head of the HTTPS request `GET /` sent by `webextra.http_security` to address `ip` with SNI and `Host` equal to `<host>` (the request that also gives `sec.hsts`; no further connection) | `method` `https-get`; `server`, `x_powered_by`; `withheld`; `ip`; `at` |
| `mx[]` | `entities/<level>-<id>.json`, `mail.detail[]` | the greeting of the SMTP server at address `ip` of mail server `host` on port 25, received by the STARTTLS probe of `mail.MailCheck.starttls` before `EHLO` (RFC 5321 section 4.3.1) | `host`; `method` `smtp-greeting`; `greeting`; `withheld`; `ip`; `at` |

* `server`: the field value of the first field line named `Server`
  (RFC 9110 section 10.2.4), names compared case-insensitively, as cleaned
  by PI-2; `x_powered_by`: the same for `X-Powered-By` (not registered in
  the IANA HTTP Field Name Registry; a de facto field). A field line with
  whitespace between name and colon is not taken (RFC 9112 section 5.1); a
  continuation line (obsolete line folding, RFC 9112 section 5.2) is not
  joined.
* `greeting`: the text of the first line of the greeting reply (RFC 5321
  section 4.2), without the reply code and its separator, as cleaned by
  PI-2. The greeting is recorded whatever its reply code; an entry is
  written only where a reply was received.
* `host` (`mx[]` only): the mail server name as in the MX record (lower
  case, without final dot); `ip`: the address connected to (IPv4 dotted
  decimal or IPv6 text form as resolved); `at`: the time of the request or
  connection attempt (section «Dates and times», class I); `method`: the
  check that observed the value (closed enumeration, section «Closed
  enumerations»). Host, check and time together form the source of each
  value (ADR-036 D1).
* `product` is `null` where no HTTPS response head was recorded for the host
  (live probe not run, no address answered, the request failed or the
  response did not start with `HTTP/`, or the host was measured with a raw
  batch format before version 3, docs/ARCHITECTURE.md section 4.7.3). `mx`
  is `[]` where no greeting was recorded for any mail server of the domain;
  only the mail servers with a recorded greeting appear, in the order of
  the domain's MX records (preference, then name).

**PI-2 (untrusted text).** A received value is untrusted input. Before it
is recorded and again before it is published, the pipeline shall
(`product.clean`): decode the received bytes as UTF-8, replacing each
invalid sequence by U+FFFD (HTTP header bytes are recovered from their
ISO-8859-1 reading without loss); remove every character of the Unicode
general categories Cc, Cf, Cs, Co, Zl and Zp (control characters including
CR, LF and TAB, and format characters including the bidirectional controls
U+202A to U+202E and U+2066 to U+2069); replace every other separator
(Zs) by U+0020; collapse runs of U+0020 and remove leading and trailing
U+0020; and, where more than 120 code points remain, keep the first 119
followed by U+2026. A value that is empty after these steps is `null`. A
published `server`, `x_powered_by` or `greeting` is therefore a string of
1 to 120 code points without the removed categories, or `null`.
Conformity criterion: applying PI-2 to a published value returns it
unchanged.

**PI-3 (personal data).** A value that after PI-2 contains U+0040 (COMMERCIAL
AT), U+FF20 (FULLWIDTH COMMERCIAL AT) or U+FE6B (SMALL COMMERCIAL AT), or
the text `mailto:` in any letter case, shall be treated as containing an
e-mail address: it is neither recorded in the raw batch nor published; the
member is `null` and its name is listed in `withheld` (`product`: array,
in the order `server`, `x_powered_by`, `[]` when none) or `withheld` is
`true` (`mx[]`: boolean). The rule withholds the whole value, also where the
character is not part of an address (conservative rule; project rule «never
publish personal data»). MV-4 does not apply to these members. Names of
natural persons or other personal data without such a character are not
recognised by this rule; a value reported to contain personal data is
withheld through a correction of the producer (open item, issue #372).

**PI-4 (classification and consumer).** The members of PI-1 are R1
(section «Classification of published fields»); they do not change any
rating, score or knock-out. A consumer shall insert each value as text, not
as markup (in `app/`: through `esc()`), and shall not follow it as a link.
`null` with the member not listed in `withheld` means «field absent or empty
after PI-2»; `null` with the member listed means «withheld under PI-3». The files of the former map (`output/latest/resources/`, `map.json`, `hosts.json`, `search.json`) are outside this contract; they contain the same R1 measurements.

## Dependencies

`dependencies` in `entities/<level>-<id>.json` lists what the services of an
entity rest on, read from public DNS and HTTP (`src/tlsmap/stack.py`,
providers and patterns in `config/stack.toml`). Empty parts are left out.
Countries are ISO codes of the company that controls the provider; for a
login the entity runs itself, the country of the network that serves it
(empty when unknown).

| Part | Form | Meaning |
| --- | --- | --- |
| `mail` | `[[name, country, n_domains], …]` | mail platform or filter (MX, else network of the first MX) |
| `send` | `[[name, country], …]` | services allowed to send in the entity's name (SPF include, DKIM key) |
| `saas` | `[[name, country], …]` | SaaS in use (verification record in TXT, SPF, DKIM key, CNAME, redirect of the start page) |
| `idp` | `[[name, country], …]` | login provider (redirect of a start page to a known provider, a login path such as `/adfs/ls`, or sign-in on another host of the entity: «Eigener Login») |
| `cloud` | `[[name, country, n_hosts], …]` | cloud and hosting per host in use (CNAME, else network), at most 12 |
| `apps` | `{type: n_hosts}` | type of service from the host name |
| `via` | `[{"part", "provider", "name", "ev": [[kind, where, what], …]}, …]` | what each provider in `mail`, `send`, `saas`, `idp` was recognised by, at most two proofs each; and login hints (`idp_hint`) |

`via`: `part` (closed enumeration) is one of `mail`, `send`, `saas`, `idp`
or `idp_hint`; `provider` the key in
`config/stack.toml` (stable; the later provider directory uses it), `name` as
in the part. `idp_hint`: a login provider (`kind` `idp` in
`config/stack.toml`) named as a host in the Content-Security-Policy of a
start page of the entity (directives `form-action`, `frame-src`,
`child-src`, `connect-src`), other than a provider the host belongs to
itself; a hint of use, not a proof: it is not entered in `idp`, its `name`
need not occur in any part, and it is not counted as a dependency.
`kind` (closed enumeration) is one of `mx`, `spf`, `txt`, `dkim`, `cname`,
`redirect`, `path`, `csp` (`csp` only with `idp_hint`); `where` the domain, DNS name or host that showed it;
`what` the matched value (MX host, SPF include, CNAME or DKIM target,
redirect target, `host/path` of a login, the host named in the
Content-Security-Policy). For TXT records only the name of
the record (`atlassian-domain-verification`), never the token. Verifications
for web tools (search console, ad accounts) are not dependencies and do not
appear.

The pipeline keeps `via` out of `map.json` of the current map; it writes it
to `output/latest/resources/deps-<level>-<id>.json`, and `tlsmap public`
merges it into the entity file.

## Origin of country values

Since 2.9.0 (BL-078, issue #198). Project rule: what is not substantiated is
marked as an assessment or not published (decision 22.11.2026). A country
value has one of the following origins:

| Origin | Source of the value | Substantiated by |
| --- | --- | --- |
| curated | an entry of `config/stack.toml` (`[providers.*]` `country`), `config/ca_registry.toml` (`controller`, `control_country`, `country`) or `config/registrars.json` | the entry's `sources` (links to the exact register entry or document) and check date `checked`, without `assessment = true` |
| assessment | such an entry without sources, or with `assessment = true` | nothing beyond the entry; shown as an assessment |
| gleif | legal address of a legal entity in GLEIF (`data/gleif/providers.json`) | the record linked in `src` |
| asn | country of a network in the registration data of the regional Internet registry, read via Team Cymru (`asn`, `net_country` of the measurement) | the network's registration (AS number in the evidence) |
| ccadb | `Country` of the CA owner in the CCADB report `AllCertificateRecordsCSVFormatv4` | the CCADB record of the issuing or root CA |
| registrar RDAP | country (`cc` of the `adr` property, RFC 9083 section 5.1, RFC 6350 section 6.3.1) of the registrar entity in the RDAP response of the registry or of the registrar | the RDAP URL in `detail` |

**OC-1 (provider directory).** `providers.json` rows and `providers/<id>.json`
state the origin in `country_origin`: `curated` for a provider listed in
`config/stack.toml` whose entry is substantiated, or for a CA whose
`config/ca_registry.toml` entry records a controlling company elsewhere
(`controller`) or is not covered by the CCADB, when that entry is
substantiated; `assessment` for such an entry that is not substantiated;
`ccadb` for every other CA row (the country is that of the CA owner in the
CCADB; a curated `country` of a CCADB-covered entry repeats the CCADB value,
with the CCADB report as its source); `asn` for every other row with a
country (networks, name-server operators, logins the entity runs itself);
`null` where `country` is `""`. A curated entry *substantiated* means: at
least one source with an https link, a check date, and no `assessment =
true` (`tools/check_repo.py`, `curated_statement_problems`). An entry may
carry sources and `assessment = true` together where the sources establish
the seat of the operating company but not its controlling company (Swiss
commercial register entries, which do not record shareholders; GLEIF records
with the reporting exception `NON_CONSOLIDATING`, `NON_PUBLIC` or `NO_LEI`,
or with a lapsed registration); GLEIF establishes the controlling company
where it reports an ultimate parent, or the reporting exception
`NATURAL_PERSONS` or `NO_KNOWN_PERSON`. Since 2.16.0 (decision of Daniel
Saeuberli, 14.12.2026, pipeline issue #381 criterion 3, variant C, pipeline
docs/adr/ADR-041.md), an entry of `config/stack.toml` with
`substantiated_by = "group_sources"` is substantiated through its control
chain: a parent established by GLEIF, a commercial register, a federal
enactment, a UK register chain ending at the statement «no registrable
person or registrable relevant legal entity», or a parent or acquirer named
in an SEC filing or a company publication (primary sources with exact link);
its `country` is that of the uppermost company of the chain; `country_sources`
lists the entry's sources followed by the links of the chain (`group_sources`
other than `secondary`), and `country_checked` is the latest of their
retrieval dates. `operator.country`,
`operator.parent.country`, `parent_country` and `groups[].country` are
`gleif`, each with the link of its record. In `ca_group` (since 2.11.0),
`country`, `direct.parent.country` and `ultimate.parent.country` are
`gleif` (the record linked in `src` of the same object), and
`complements[].country` has the origin of its complement (the source
linked in its `url`, of type `source_type`).

**OC-2 (entity files).** A country in `dependencies` (`mail`, `send`,
`saas`, `idp`, `cloud`) and in `stack.dns` has the origin of the provider
row of the same provider in `providers.json` (identified by `via[].provider`
where present, else by name): the curated entry of a provider listed in
`config/stack.toml` with `country` (`curated` or `assessment` as in that
row), else `asn`. Since 2.16.0 the country of such a row is the `country`
of that entry at publication (`tlsmap public`), not the value recorded at
the measurement, so that it equals the provider row. A country in `stack.ca` has the origin of the CA row of
the same name (`ccadb`, or `curated`/`assessment` under OC-1). `stack.host` and the country of `ips` in `evidence` are `asn`.
The country in the values of `sov.dns` and `sov.hosting` is `asn`; in the
value of `sov.ca` (`owner (CC)`) and `stack.root` it is `ccadb`, except for a
root owner whose `config/ca_registry.toml` entry records a controlling
company elsewhere, where it is that entry's curated `control_country`.

**OC-3 (registrar).** The country in the value of `sov.registrar`
(`name (CC)`), in `evidence` and in `services[].cells.registrar.value`,
has its origin in the evidence `method` of that check on the host:
`rdap-address` (registrar RDAP: the registry's or the registrar's RDAP
response), `registrar-table` (curated: a mapping of `config/registrars.json`
that is substantiated), `registrar-table-assessment` (assessment: a mapping
without sources) or `unrecorded` (a value measured before the pipeline
recorded the origin, for which the stored registrar of the domain,
`data/rdap/registrars.json`, does not give it and a key of
`config/registrars.json` occurs in the registrar name; treated as an
assessment). The mapping applies when neither RDAP response gives a
country; its matching rule is proposed for docs/RATING.md under issue #45
(`src/tlsmap/rdap.py`, `match_table`).

Withholding: the producer withholds no country value; every value without
source is published with origin `assessment`, `registrar-table-assessment`
or `unrecorded`. Verification: `tests/test_country_origin.py`;
`tools/check_repo.py` (`check_curated`) checks the configuration and that
every published provider row with a country states its origin.

## Sovereign democratic control

Since 2.28.0 (issue #411; specification `docs/DEMOCRATIC_CONTROL.md` of the
pipeline repository, approved with its decisions by Daniel Saeuberli on
22.12.2026). Information only: no check status, weight, score, traffic
light, knock-out, benchmark or measure of a building block depends on the
members of this section (pipeline REQ-F-084). Source of the classifications:
the curated entries of `config/democratic_control.toml` of the pipeline
repository that carry `approved = true` (REQ-CON-022), with the UID register
entry of each entity read by `tlsmap control` (`data/control/uid.json`, not
published).

**DC-1 (provider directory).** A row of `providers.json` and the file
`providers/<id>.json` MUST carry the member `democratic_control`: `null`
where no approved curated entry names the provider, else `{"g", "criterion",
"reason", "entity", "bodies", "chain", "stake", "sources", "checked",
"due"}`. `g` (closed enumeration) is the classification by decision table
DT-G: `public_body` (the operator is a Swiss public body: the Confederation,
a canton, a district, a political municipality, an inter-municipal
association of them or a public-law institution or corporation established
by an enactment of one of them), `public_majority` (one Swiss public body
controls the operator through a control chain whose every link is
established: more than 50 % of the voting rights, the right to appoint the
majority of the board, or dominant influence by enactment or statutes),
`public_collective` (several Swiss public bodies hold more than 50 % of the
voting rights together), `public_minority` (an established public stake of
50 % or less), `foreign_public` (a foreign public body, Liechtenstein
included, controls the operator), `private` (a source establishes control by
persons other than public bodies), `not_established`. Governance control
holds for `public_body`, `public_majority` and `public_collective`.
`criterion` is the criterion of the classification, `G-1` (public body),
`G-2` (voting majority), `G-3` (board appointment) or `G-4` (dominant
influence by enactment, statutes or comparable instrument), `null` for
every other `g`. `reason` (closed enumeration) is `null` unless `g` is
`not_established`, then: `register` (the UID register records a change:
status not active, or name or legal form differing from the entry),
`recheck_due` (the entry was last checked more than 365 days ago),
`mapping` (no source establishes the legal entity that operates the
provider), `sources` (no source other than a secondary one), `chain` (a link
of the control chain is not established), `criterion` (no criterion is
established). `entity` is `{"name", "uid", "lei"}` of the legal entity
classified (`uid` in form ID-2 or `null`; `lei` or `null`; not both `null`).
`bodies` is a list of `{"name", "level", "uid", "share"}`, the Swiss public
bodies as the source names them, with `level` one of `federal`, `canton`,
`district`, `municipality`, `inter_municipal`, `public_institution`,
`foreign`, or `null` where the source states none, and `share` a number
(per cent) or `null`; `[]` for `not_established`. `chain` is a list of the
links from the operator upwards, `{"name", "uid", "lei", "holder", "share",
"basis", "gap", "sources"}`, `basis` one of `voting_majority`,
`board_appointment`, `statute`, `enactment`, `consolidation` (GLEIF Level 2
relationship `IS_DIRECTLY_CONSOLIDATED_BY` or `IS_ULTIMATELY_CONSOLIDATED_BY`),
`share` the voting share in per cent or `null` where the source states none,
`gap` `true` where the source names the holder as ultimate parent and the
links between are not established (e.g. GLEIF reporting exception `NO_LEI`
for the direct parent); `[]` for `public_body` and `not_established`.
`stake` is `null` or `{"value", "statement", "sources"}` with `value` the
public stake as a number (per cent) or `null` and `statement` the wording of
the source or `null`. `sources` is a list of at least one `{"title", "url",
"source_type"}` linking the exact location, `source_type` (closed
enumeration) one of `enactment` (federal or cantonal enactment),
`commercial_register` (Zefix entry or SHAB publication), `uid_register`
(entry of the UID register), `gleif` (LEI record or Level 2 relationship
record), `owner_publication` (publication of the holding body: list of
holdings, owner strategy, strategic goals), `company_publication` (annual
report or own page of the operator or of a company of its chain), `rir`
(record of an autonomous system at a regional Internet registry), `ccadb`
(CA owner record of the CCADB), `secondary` (never sole substantiation); it
holds the sources of the mapping of the provider to the legal entity
followed by those of the classification; a chain link and `stake` carry
their own. A classification whose sources are only `secondary` MUST be
`not_established`. `checked` is the date of the source check and `due` the
date 365 days later (section «Dates and times», kind L); after `due`, and
on a register change, `g` MUST be `not_established` until the entry is
checked again (pipeline REQ-CON-021).

**DC-2 (entity).** An entity file carries the member `democratic_control`:
`{block: {"v", "ops"}}` for every block key of `layers` whose measure `m`
is not `none`. `v` (closed enumeration) is the result of the block: `both`
(every operator is under governance control and its operation under
technical control), `governance_only`, `technical_only`, `neither`, `mixed`
(the operators differ), `not_established` (an operator is not established
and none is `neither`, or the block has no attributed operator). `ops` is a
list of `{"provider", "name", "g", "t", "scope", "v", "ev", "levers"}`, one
per operator the measurement attributes to the block, in the order of the
measurement: for `net.dns` the network operators of the name servers
(`stack.dns`), for `net.hosting` the networks of the host addresses
(`dependencies.cloud`), for `ext.mail` the mail platform or the network of
the first MX (`dependencies.mail`). Every other block has `ops` `[]` and `v`
`not_established`: its technical control rests on sourced lever statements
only, of which none is approved. `provider` is the provider id (ID-12) of
the operator, or `self` for the organisation's own network (its operator
name matches the organisation, as for «local»); `name` the operator name as
measured; `g` as in DC-1 for the provider (`not_established` where its
`democratic_control` is `null`), for `self` `public_body` where the entity
is of level `federal`, `office`, `canton` or `municipality` or its UID
register entry carries a legal form of a public administration or public
enterprise (0220 to 0224, 0230 to 0234), else `not_established`. `t`
(closed enumeration) is the technical classification by decision table
DT-T: `operates`, `operates_network`, `levers_held`, `levers_partial`,
`third_party`, `not_established`; it is `operates_network` where the
measured network or MX is the organisation's own or that of an operator
under governance control, and `not_established` otherwise. `operates_network`
states network operation for the scope named in `scope`, not operation of
the system, administration of the zone or holding of keys. `scope` is
`network` (`net.dns`, `net.hosting`), `mx` (`ext.mail`), `login_host`,
`system`, or `null` where `t` is not `operates_network` or `operates`. `v`
is the result of the operator: `both` where `g` is under governance control
and `t` is `operates`, `operates_network` or `levers_held`;
`not_established` where `g` or `t` is `not_established`; otherwise as in
section 5.1 of the pipeline's `docs/DEMOCRATIC_CONTROL.md`. `ev` is the measured attribution
`[[kind, where, what], …]`, `kind` one of `asn` (`where` the autonomous
system `AS<n>` of an endpoint of the entity, `""` where no endpoint names
it; `what` its name), `dns-ns-asn` (`where` the zone, `""` where not
recorded; `what` the network of a name server), `mx` (as in
`dependencies.via`). `levers` is a list of `{"lever", "holder", "sources",
"checked"}` (`lever` one of `keys`, `admin`, `location`, `exit`; `holder`
one of `organisation`, `operator`, `third_party`), `[]` while no lever
statement is approved.

**DC-3 (no effect on values).** The members of DC-1 and DC-2 MUST NOT change
any other member of any file: the files written with and without them are
identical apart from these members, `meta.json` and `manifest.json`.

**DC-4 (consumers).** A consumer MUST show `not_established` and a missing
member as not established, never as «no» or 0, and SHOULD show the
classification with its sources and check date on the same page.

Verification: `tests/test_control.py`; `tools/check_repo.py`
(`democratic_control_problems`) checks the curated file;
`tests/test_contract_values.py` checks the published values against
section «Closed enumerations».

## Measures per building block

The measure `m` of a block in `entities/*.json` (`layers`) takes the values
of section «Closed enumerations»; `config/model.toml` declares the measure per
block (`checks`, `mail`, `deps`, `none`), and `tlsmap public` emits a `deps`
block as `ch_share` (share of Swiss providers) or `count` (number of
applications, no value). Defined in `config/model.toml`: `checks` = share of the assessed check
results of the listed Trust & Sovereignty Posture checks that are met, over the
rated hosts of the entity: `v` = 100 × (pass + ½ × partial) / `n`, with one
decimal (section «Numbers»), `null` where `n` is `0`; an assessed check result
is a pair of a rated host and a listed check whose status is `pass`,
`partial` or `fail` (status `n/a` is not assessed); the counts include every
rated host, also hosts not counted under rating rules 0.2.0 (`posture.not_counted`),
whose certificate-based checks are `n/a`; `mail` = the mail value of
the entity as rated (docs/RATING.md, Mail: weighted checks per domain, mean of
the domains; decision 24.11.2026, before that the unweighted share of checks); `deps` = share of Swiss providers among the
dependencies found; `none` = not measured yet. Every block carries `v`,
`m` and `n`, with `n` the number of objects the value rests on (assessed
check results, that is pairs of host and check, for `checks`; mail domains
for `mail`; providers or hosts for `ch_share`; applications for `count`); for
`none`, `v` is `null` and `n` is `0`.

## Missing and unknown values

This section is normative (BL-031). «Shall» states a requirement on
`tlsmap public` (the producer); a consumer shall not depend on any
representation not stated here.

MV-4 (since 2.3.0, replacing the rule of 2.1.1): an e-mail address in a
published text value is published as observed in its public source (e.g.
DMARC `rua=mailto:dmarc@example.ch` from public DNS); decision of Daniel
Saeuberli, 09.12.2026 (`docs/adr/ADR-026.md`, amendment D-DISC-R1). Files
published under 2.1.1 with «…» in place of the local part remain conforming.

**MV-1 (presence).** Every field listed in section «Files» for a file shall
be present in every instance of that file, with the value `null` where this
section allows it. Fields described as optional («only when …», `served`,
`parent`, `office`) may be absent; absence then means «does not apply».

**MV-2 (representations).** The four kinds of missing value are represented
per field as follows. «–» means the kind cannot occur for the field.

| Field | Not applicable | Not measured | Unknown | Error |
| --- | --- | --- | --- | --- |
| Scores 0–100 (`posture.overall`, `posture.categories.*`, `hosts[].overall`, `mail.overall`, `layers.*.*.v`, `overview` `v`, benchmark values) | `null` | `null` | `null` | `null` |
| `no_data` | `null` (entity rated) | reason code | reason code | `ct_error` |
| Check status (evidence `chk[1]`, `mail.detail[].checks[].status`) | `n/a` | `n/a` | `n/a` | `n/a` |
| Check status per host in `hosts[].status` | `-` | `-` | `-` | `-` |
| Check status in `services[].cells.*.status` | cell `null` | cell `null` | `null` | `null` |
| Check value (evidence `chk[2]`, mail `value`, service cell `value`) | `""` (cell: `null`) | `""` (cell: `null`) | `""`, or the known part (MV-3) | text of the error as `value` or `detail` |
| `hosts[].knockout` | `null` | `null` | `null` | – |
| evidence `ips[i][1..3]` (ASN, AS name, country) | – | `""` | `""` | `""` |
| evidence `cert` | `null` (no certificate in CT and none served) | `null` | `cert.val` `"unknown"`; `cert.org` `""`; `cert.src`, `cert.id`, `cert.exp` `""` (no certificate in CT, the served one known) | – |
| `canton` | `null` (levels `federal`, `office`) | – | – | – |
| `uid`, `uid_name` | – | `null` | `null` | – |
| `sector`, `subsector`, `place` | `null` (levels other than `organisation` and `education`) | `null` | `null` | – |
| `carried_from` | `null` (entity measured in this snapshot) | – | – | – |
| `layers.*.*` with `m` `none` | – | `v` `null` | – | – |
| evidence `product` (since 2.7.0) | – | `null` | `null` | `null` (request failed) |
| `product.server`, `product.x_powered_by`, `mail.detail[].mx[].greeting` (since 2.7.0) | `null` (field absent; greeting empty) | – | – | – |
| `mail.detail[].mx` (since 2.7.0) | `[]` | `[]` | `[]` | `[]` (no greeting received) |
| evidence `pqc`, `mail.detail[].mx[].pq`, `batches.*.probe.pqc_caps` (since 2.25.0) | – | `null` (snapshot before 2.25.0, or not measured live) | – | – |
| post-quantum value objects (`pqc.endpoints[].groups.*`, `hrr`, `large_hello`; `mx[].pq`; since 2.25.0) | `v` `not_applicable` | `v` `untested` with `reason` | `v` `no_or_failed` or `undetermined` | `v` `failed` with `fail` (the class, not the text of the error) |
| evidence `pqc.ech_kem` (since 2.25.0) | `[]` (no `ech` parameter) | – | – | `null` (DNS query failed) |

The text values `canton`, `uid`, `uid_name`, `sector`, `subsector` and
`place` of `entities/*.json` and the corresponding cells of `index.json`
shall not be the empty string; a missing value is `null`.

A score of `0` is a measured value (no check met, or a knock-out); it shall
not represent a missing value. The check status `n/a` combines not
applicable, not measured, unknown and error; the reason is stated in the
check's `value` or `detail` where known. Separating these four in the status
enumeration is an open proposal (BL-031 evidence, issue #151) and would be a
change of the enumeration under docs/adr/ADR-008.md and CV-4.

**MV-3 (lists of operators and networks).** A check value that lists
networks or operators uses entries `name (CC)` separated by `, `, with `CC`
an ISO 3166-1 alpha-2 code. An entry whose name is unknown is written `(CC)`
without a leading blank; an entry with neither name nor country is left out;
an unknown country is left out with its parentheses. The strings ` (??)`,
` ()` and an entry starting with a blank followed by `(` shall not occur in
published values. Implemented by `clean_value` in `src/tlsmap/public.py`;
the rating is computed from the unpublished value before this step.

**MV-5 (failed lookups and requests).** Since 2.16.0 (rating rules 0.3.0,
pipeline docs/adr/ADR-041.md). The check status `fail` and the check values
`none` and `MTA-STS absent` shall state an observation: a DNS answer with the
response code NOERROR and no record of the queried type, or NXDOMAIN, or an
HTTP response 404 or 410 (or content that is not the requested file). A
lookup or request without such an answer (SERVFAIL, REFUSED, any other DNS
response code, a query no resolver answered, a network failure, a timeout,
a certificate error, HTTP 429 or any other HTTP status) shall be published
as the check status `n/a`; the reason shall be stated in the evidence
`chk[4]` of a host check and in the `value` of a mail check
(`mail.detail[].checks[].value`), as text beginning `not assessed: `
followed by the failed query or request (for example
`not assessed: DNS query failed (CAA www.example.ch: SERVFAIL)`). The text
after the prefix is informative; it is not an enumeration. Applies to the
host checks `own.caa`, `own.sectxt`, `prv.ech` and to the mail checks
`mail.spf`, `mail.dmarc`, `mail.tlsrpt`, `mail.transport` (and to all six
mail checks of a domain whose MX query failed). Values measured before
2.16.0 are not corrected: in batches measured earlier a `fail` of these
checks can stand for a failed lookup or request. `no_data` `dns_error`
(section «Closed enumerations») applies the same distinction to entities
without a host in use.

## Closed enumerations

Each enumeration is closed: `tlsmap public` shall emit no other value than
those of the contract version it states in `meta.json`. Adding a value is a
MINOR change; a consumer shall treat a value it does not know as unknown
(section «Versioning and consumers», CV-4). Machine values are kept as
emitted (they are identifiers, not text).

| Field | Values | Meaning |
| --- | --- | --- |
| `no_data` (entities) | `no_domain` | no domain known for the entity |
| | `shared` | only domains shared with the canton or other municipalities |
| | `ct_error` | the Certificate Transparency query failed for every domain |
| | `no_certs` | no current certificate in Certificate Transparency |
| | `not_resolving` | certificates exist, but no name resolves in DNS (every name answered NXDOMAIN, or NOERROR without address) |
| | `dns_error` | (since 2.16.0) certificates exist, no name is in use, and the address query of at least one name had no definitive answer (SERVFAIL, REFUSED, no resolver answered; MV-5) |
| | `no_served_host` | (since 2.18.0) names in use and rated, but no host in use served a certificate to the live probe: `posture.resources` is `0` and `posture.not_counted.ct_only` + `posture.not_counted.unreachable` + `posture.not_counted.not_probed` is greater than `0`, and `probe_unreachable` does not apply. Under rating rules 0.2.0 (docs/RATING.md, «Hosts that do not answer»; pipeline docs/adr/ADR-040.md) only hosts with evidence `deployment` `served` count, so the entity has no value. A consumer that shows the reason should name the date of the live measurement (latest evidence `observations[].at` of the entity's hosts) and the number of hosts known only from Certificate Transparency (`posture.not_counted.ct_only`) |
| | `probe_unreachable` | (since 2.19.0; pipeline docs/adr/ADR-043.md) as `no_served_host`, and every rated host has evidence `deployment` `unreachable`: the live probe could establish a TCP connection to none of their addresses after all attempts (`posture.not_counted.unreachable` greater than `0`, `posture.not_counted.ct_only` and `posture.not_counted.not_probed` `0`). The measurement establishes nothing about the hosts' TLS service; the cause (blocking of the measuring network, outage, filtering) is not determined. A consumer that shows the reason should name the date of the live measurement (latest evidence `observations[].at`) and that no connection could be made |
| | `shared_web` | (since 2.19.0; pipeline docs/adr/ADR-043.md, decision 3) the entity has no value and publishes its website under the canton's domain (`shared_web` not `null`); its own domains carry other services. Takes precedence over every other reason except `no_domain` |
| | `not_assessed` | names in use, but no check could be made (since 2.18.0: and `no_served_host` does not apply; since 2.19.0: nor `probe_unreachable` or `shared_web`) |
| | `null` | the entity has a value (`posture.overall` not `null`) |
| Check status (evidence `chk[1]`, mail detail `status`) | `pass`, `partial`, `fail`, `n/a` | docs/RATING.md |
| Check status letter (`hosts[].status`, one per check in `meta.json` `check_order`) | `p`, `h`, `f`, `-` | pass, partial, fail, n/a |
| Service cell `status` (`services[].cells.*`) | `pass`, `partial`, `fail`, `null` | `null`: the shown host has no assessable result |
| `m` in `overview.json` cells | `share`, `count`, `none` | `share`: object-weighted share 0–100; `count`: number of objects, `v` `null`; `none`: not measured, `v` `null` |
| `m` in `entities/*.json` `layers` | `checks`, `mail`, `ch_share`, `count`, `none` | `checks`: share of the assessed check results (host × check) of the block's checks that are met, pass 1, partial ½ (section «Measures per building block»); `mail`: mail value of the entity; `ch_share`: share of Swiss providers among the dependencies found; `count`: number of applications, `v` `null`; `none`: not measured, `v` `null`, `n` `0` |
| `part` in `dependencies.via` | `mail`, `send`, `saas`, `idp`, `idp_hint` | section «Dependencies» |
| `office.via.source`, `parts[].office.via.source` (since 2.24.0) | `staatskalender`; absent for a unit named by the page title | entry `entities` (`parts`) |
| `kind` of a proof in `dependencies.via[].ev` | `mx`, `spf`, `txt`, `dkim`, `cname`, `redirect`, `path`, `csp` | section «Dependencies» |
| evidence `cert.src` | `ctlogs` (since 2.13.0), `crtsh`, `certspotter`, `""` | `""`: no certificate of the host in Certificate Transparency |
| evidence `deployment`; `entities` `hosts[].deployment` (since 2.14.0) | `served`, `ct_only`, `unreachable` (since 2.19.0), `not_probed`; `hosts[].deployment` also `null` | entry `evidence`; `null`: no evidence entry for the host |
| evidence `observations[].error_class` (since 2.19.0; pipeline docs/adr/ADR-043.md R-PR-4) | `connect_timeout`, `refused`, `no_route`, `tcp_other`, `reset`, `tls_timeout`, `eof`, `tls_error`, `other`; also `null` | before the TCP connection was established: `connect_timeout` (no answer to the connection request within the timeout), `refused` (the connection request was refused), `no_route` (network or host unreachable, errno 101 or 113), `tcp_other` (any other error of the connection request); after it: `reset` (the connection was reset), `tls_timeout` (no TLS handshake within the timeout), `eof` (the connection was closed during the handshake), `tls_error` (a TLS protocol error); `other`: any other error, point of failure unknown |
| evidence `observations[].protocol` (since 2.14.0) | `tls` | TLS on port 443 (`src/tlsmap/probe.py`) |
| `mail.detail[].mx[].protocol` (since 2.14.0) | `smtp-starttls` | SMTP on port 25 with STARTTLS (`src/tlsmap/mail.py`) |
| `history` `points[].ct_source`, `source_change.from`, `source_change.to` (since 2.14.0) | `ctlogs`, `crtsh`, `certspotter`; `ct_source` also `null` | entry `history/<level>-<id>.json` |
| evidence `discovered` (since 2.10.0) | `ct`, `dns-standard`, `listed` | entry `evidence/<level>-<id>.json` |
| `items[].effort` of `requirements.json` (since 2.12.0) | `setting` (a setting the organisation or its provider changes), `provider` (configuration by the provider, possibly a new option), `switch` (a change of provider or product) | entry `requirements.json`; definitions of `config/practice.toml` |
| `usage.unit` (`infrastructure.json`) | `participants`, `entries`, `holders` | entry `infrastructure.json` |
| `items[].topic` of `procurement.json` (since 2.29.0) | `data_location`, `law_jurisdiction`, `foreign_access`, `exit_portability`, `open_standards`, `key_custody`, `subcontractors`, `certification`, `public_component` | entry `procurement.json`, PR-2 |
| `items[].class` of `procurement.json` (since 2.29.0) | `mandatory`, `award_criterion`, `mentioned_only` | PR-2 |
| `items[].direction` of `procurement.json` (since 2.29.0) | `require`, `prefer`, `exclude`, `none` | PR-2 |
| `items[].quote[].part`, `items[].quote[].blocks[].kind` of `procurement.json` (since 2.29.0) | `part`: `description`, `verification`, `field`; `kind`: `p`, `li` | PR-3 |
| `searches[].method`, `searches[].result` of `procurement.json` (since 2.29.0) | `method`: `api_search`, `full_text`; `result`: `found`, `not_mentioned` | PR-6 |
| `terms[].doc` of `providers.json` rows and `providers/<id>.json` (since 2.29.0) | `terms`, `service_terms`, `dpa`, `sla`, `index` | entry `providers.json`, `terms` |
| `terms[].clauses[].category` (since 2.29.0) | `parallel_licences`, `export_egress`, `notice_term`, `revalidation`, `reregistration`, `training` | docs/GLOSSARY.md «switch costs» |
| `terms[].check.result` (since 2.29.0) | `unchanged`, `changed`, `failed` | entry `providers.json`, `terms` |
| `laws[].kind` of `governance.json` (since 2.29.0) | `enactment`, `agreement`, `standard`, `recommendation`, `null` | entry `governance.json` |
| `laws[].binding[].effect` of `governance.json` (since 2.29.0) | `binding`, `recommendation`, `binding_if_declared` | entry `governance.json` |
| register service `kind` (`infrastructure.json`) | `certificates`, `remote_qscd`, `timestamp`, `delivery`, `vlei`, `swiyu` | entry `infrastructure.json` |
| `validity` of swiyu statements and trust lists; `list_validity` (since 2.21.0) | `valid`, `not_yet_valid`, `expired`, `malformed`, `revoked`, `suspended`, `status_unknown` | section «swiyu statement validity», SV-3 |
| swiyu statement `kind` (`swiyu/<id>.json` `statements[].kind`, keys of `src` and of register `statements`; since 2.21.0) | `identity`, `verification`, `issuance_auth`, `verification_auth` | SV-1 |
| `log.status` (`swiyu/<id>.json`, since 2.21.0) | `read`, `unknown`, `not_read` | SV-6 |
| `log.structure` (`swiyu/<id>.json`, since 2.21.0) | `spec`, `unverified`, `null` | SV-6 |
| `list` of `swiyu_list/<env>-<list>.json`, items of `lists` of `swiyu_dids.json` (since 2.22.0) | `identity`, `verification`, `issuance_auth`, `verification_auth`, `non_compliance`, `protected_issuance` | SX-1 |
| `abbr` of `swiyu_list/<env>-<list>.json` (since 2.22.0) | `idTS`, `vqPS`, `piaTS`, `pvaTS`, `ncTLS`, `piTLS` (in the order of `list`) | SX-1; Trust Protocol 2.0, «Statement types» |
| `time` of a row of `swiyu_list/<env>-<list>.json` (since 2.22.0) | `valid`, `not_yet_valid`, `expired`, `malformed` | SX-3 |
| `status` of a row of `swiyu_list/<env>-<list>.json` (since 2.22.0) | `valid`, `revoked`, `suspended`, `status_unknown`, `null` | SX-3 |
| `batches.*.probe.canary` (`meta.json`, since 2.6.0) | `pass`, `fail`, `unreachable`, `not_run`, `null` | entry `meta.json`; `null`: not recorded |
| evidence `pqc.endpoints[].groups.X25519MLKEM768.v` (since 2.25.0) | `accepted`, `no`, `no_or_failed`, `failed`, `not_applicable`, `untested` | section «Post-quantum information», PQ-2 |
| evidence `pqc.endpoints[].groups.*.v` of `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, `MLKEM768` (since 2.25.0) | `accepted`, `no`, `failed`, `not_applicable`, `untested` | PQ-2 |
| evidence `pqc.endpoints[].hrr.v` (since 2.25.0) | `hrr_pq`, `no_hrr`, `failed`, `not_applicable`, `untested` | PQ-2 |
| evidence `pqc.endpoints[].large_hello.v` (since 2.25.0) | `tolerated`, `intolerant`, `rejected`, `undetermined`, `not_applicable`, `untested` | PQ-2 |
| evidence `pqc.endpoints[].large_hello.tries[].hello` (since 2.25.0) | `large`, `small` | PQ-2 |
| `mail.detail[].mx[].pq.v` (since 2.25.0) | `preferred`, `enabled`, `enabled_unconfirmed`, `no`, `tls12_only`, `failed`, `not_applicable`, `untested` | PQ-3 |
| `fail` of a post-quantum value object, `tries[].fail` (since 2.25.0) | `connect_timeout`, `refused`, `unreachable`, `alert`, `handshake_timeout`, `reset`, `eof`, `local`, `smtp`, `other`, `null` | before the TCP connection: `connect_timeout` (no answer to the connection request within the timeout), `refused`, `unreachable` (any other error of the connection request); after it: `alert` (a TLS alert was received; `alert` names it), `handshake_timeout`, `reset`, `eof` (closed without alert), `local` (the client ended the handshake without a received alert, for example the server selected a group that was not offered), `smtp` (mail only: greeting not 220, `EHLO` refused, `STARTTLS` not offered or refused), `other`; `null`: no failure |
| `reason` of a post-quantum value object (since 2.25.0) | `not_probed`, `capability`, `not_scheduled`, `null` | PQ-5 |
| evidence `pqc.ech_kem[].class` (since 2.25.0) | `traditional`, `pq`, `pq_t_hybrid`, `pre_standard_hybrid`, `reserved`, `unregistered`, `unsupported_version`, `invalid` | PQ-2 |
| evidence `pqc.crypto[].src` (since 2.25.0) | `probe_chain`, `ct` | PQ-2 |
| evidence `pqc.crypto[].spki` (since 2.25.0) | `rsa`, `rsassa_pss`, `ec`, `eddsa`, `ml_dsa`, `slh_dsa`, `composite_ml_dsa`, `other` | public key algorithm by OID (pipeline `docs/PQC_SPECS.md` section 6.4): rsaEncryption; id-RSASSA-PSS; id-ecPublicKey; id-Ed25519, id-Ed448; id-ml-dsa-44 to -87; id-slh-dsa-*; composite ML-DSA (1.3.6.1.5.5.7.6.37 to .54); any other |
| evidence `pqc.crypto[].sig` (since 2.25.0) | `rsassa_pss`, `rsa_pkcs1`, `ecdsa`, `eddsa`, `ml_dsa`, `slh_dsa`, `composite_ml_dsa`, `other` | signature algorithm by OID: id-RSASSA-PSS; sha256/384/512WithRSAEncryption; ecdsa-with-SHA256/384/512; EdDSA; ML-DSA; SLH-DSA; composite ML-DSA; any other |
| evidence `product.method` (since 2.7.0) | `https-get` | section «Product identification», PI-1 |
| `mail.detail[].mx[].method` (since 2.7.0) | `smtp-greeting` | section «Product identification», PI-1 |
| evidence `product.withheld[]` (since 2.7.0) | `server`, `x_powered_by` | section «Product identification», PI-3 |
| `country_origin` of `providers.json` rows and `providers/<id>.json` (since 2.9.0) | `curated`, `assessment`, `asn`, `ccadb`, `null` | section «Origin of country values», OC-1; `null` exactly where `country` is `""` |
| `country_origin` of `providers.json` `groups` (since 2.9.0) | `gleif`, `null` | section «Origin of country values», OC-1 |
| `ca_group.complements[].level` of `providers.json` rows and `providers/<id>.json` (since 2.11.0) | `owner` (the legal entity of the CA owner), `direct` (direct parent), `intermediate` (a parent between direct and the top of the chain), `top_of_register_chain` (the last company of a register chain, with the register's statement on its controller), `group` (a parent, directly or indirectly; level not stated by the source) | entry `providers.json`, `ca_group` |
| `ca_group.complements[].source_type` (since 2.11.0) | `commercial_register_psc` (UK Companies House register of persons with significant control), `sec_filing` (US SEC EDGAR filing), `company_publication` (the company's own publication), `ca_cps` (the CA's certificate policy or practice statement), `enactment` (a legal enactment), `secondary` (secondary source; never sole substantiation) | entry `providers.json`, `ca_group` |
| `fallbacks[].source` (`meta.json`, since 2.26.0; `simap` and `staatskalender` since 2.27.0; `control` since 2.28.0) | `ccadb`, `control`, `ct_discovery`, `ct_history`, `exchange`, `gleif`, `mutations`, `registrar_lookups`, `registrar_store`, `registrars`, `rvov`, `simap`, `staatskalender`, `start_pages`, `swiyu`, `tsl`, `uid_lookups`, `uid_search`, `uiddetails` | section «Fallbacks», FB-1 |
| `fallbacks[].outcome` (`meta.json`, since 2.26.0) | `stale`, `not_assessed` | section «Fallbacks», FB-1 |
| `type` of `awards[]` of `awards/<level>-<id>.json` and `provider_awards/<id>.json` (since 2.27.0) | `award`, `direct_award` | AW-1 |
| `process` of `awards[]` (since 2.27.0) | `open`, `selective`, `invitation`, `direct`, `null` | AW-1; OpenAPI of simap.ch, schema `PubProcessType` |
| `authority.entities[].match` of `awards[]` (since 2.27.0) | `curated`, `name`, `institution` | AW-4 |
| `vendors[].provider_match` of `awards[]` (since 2.27.0) | `curated`, `uid`, `name`, `null` | AW-5 |
| `status` of award files and of `meta.json` `awards` (since 2.27.0) | `ok`, `not_assessed` | AW-6 |
| `algorithm` of `manifest.json` (since 2.17.0) | `sha-256` | SHA-256 of FIPS 180-4; section «Provenance manifest», MF-1 |
| `democratic_control.g` of `providers.json` rows and `providers/<id>.json`; `democratic_control.*.ops[].g` of `entities` (since 2.28.0) | `public_body`, `public_majority`, `public_collective`, `public_minority`, `foreign_public`, `private`, `not_established` | section «Sovereign democratic control», DC-1 |
| `democratic_control.criterion` (since 2.28.0) | `G-1`, `G-2`, `G-3`, `G-4`, `null` | DC-1 |
| `democratic_control.reason` (since 2.28.0) | `register`, `recheck_due`, `mapping`, `sources`, `chain`, `criterion`, `null` | DC-1; `null` unless `g` is `not_established` |
| `democratic_control.bodies[].level` (since 2.28.0) | `federal`, `canton`, `district`, `municipality`, `inter_municipal`, `public_institution`, `foreign`, `null` | DC-1 |
| `democratic_control.chain[].basis` (since 2.28.0) | `voting_majority`, `board_appointment`, `statute`, `enactment`, `consolidation` | DC-1 |
| `source_type` of `democratic_control.sources[]`, `.chain[].sources[]`, `.stake.sources[]` (since 2.28.0) | `enactment`, `commercial_register`, `uid_register`, `gleif`, `owner_publication`, `company_publication`, `rir`, `ccadb`, `secondary` | DC-1 |
| `democratic_control.*.v`, `.ops[].v` of `entities` (since 2.28.0) | `both`, `governance_only`, `technical_only`, `neither`, `mixed`, `not_established` | DC-2 |
| `democratic_control.*.ops[].t` of `entities` (since 2.28.0) | `operates`, `operates_network`, `levers_held`, `levers_partial`, `third_party`, `not_established` | DC-2 |
| `democratic_control.*.ops[].scope` of `entities` (since 2.28.0) | `network`, `mx`, `login_host`, `system`, `null` | DC-2 |
| kind of `democratic_control.*.ops[].ev[]` of `entities` (since 2.28.0) | `asn`, `dns-ns-asn`, `mx` | DC-2 |
| `democratic_control.*.ops[].levers[].lever`, `.holder` of `entities` (since 2.28.0) | `keys`, `admin`, `location`, `exit`; `organisation`, `operator`, `third_party` | DC-2 |
| evidence `chk[3]` (method) of `sov.registrar` (since 2.9.0) | `rdap-address`, `registrar-table`, `registrar-table-assessment`, `unrecorded` (country known); `rdap` (status `n/a`) | section «Origin of country values», OC-3 |

The two `m` enumerations are distinct: an overview cell aggregates entities
and states only whether `v` is a share, a count or absent.

Conformity: `tests/test_contract_values.py` checks the published output
against MV-3 and this table. The JSON Schemas in `docs/schema/` (one per file
type, draft 2020-12, identical in both repositories) are the machine-readable
form of this document; `tools/check_repo.py` (`check_schemas`) validates every
published file against them (BL-032). Where this document and a schema differ,
this document prevails and the schema is corrected. Since 2.23.0 the schemas
are published with the data (CV-5).

## Encoding, syntax and media types

This section is normative (BL-083 gap G-01, issue #340; evidence
`docs/research/RES-INTEROP.md`). «Shall» states a requirement on
`tlsmap public` (the producer) unless a consumer is named.

**SER-1 (JSON text).** Every file `*.json` of `output/public/v2/` shall be a
JSON text as defined by RFC 8259 (STD 90, December 2017), encoded in UTF-8
(RFC 3629, STD 63) without a byte order mark (RFC 8259 section 8.1). Member
names within an object are unique (RFC 8259 section 4). Formatting is not
part of this contract: files are written compact, indented or, for
`manifest.json`, with one entry of `files` per line (MF-5), without a
final line feed; non-ASCII characters are written unescaped, except in
`uids.json` and `places.json`, which escape them (RFC 8259 section 7). A
consumer shall accept every form RFC 8259 admits and shall not depend on the
order of the members of an object.

**SER-2 (numbers in JSON).** Every number shall be finite: `NaN`,
`Infinity` and `-Infinity` are not JSON numbers (RFC 8259 section 6) and
shall not occur. The producer serialises with `allow_nan=False`; a
non-finite value stops `tlsmap public` with an error, and the folder left by
that build is incomplete and not conforming. Every integer shall lie within
−(2^53 − 1) to 2^53 − 1, the range in which IEEE 754 binary64 represents every
integer exactly (RFC 8259 section 6). Type, unit, precision and rounding of
each number field: section «Numbers».

**SER-3 (JSON media type).** The site serves the JSON files with the media
type `application/json` (RFC 8259 section 11; IANA media types registry); the
hosting service adds the parameter `charset=utf-8` (observed 12.12.2026),
which has no effect on compliant recipients (RFC 8259 section 11). A
consumer shall decode the files as UTF-8 whatever the `charset` parameter.

**SER-4 (RSS document).** Every file `rss/<level>-<id>.xml` shall be an XML
document per XML 1.0 (Fifth Edition), W3C Recommendation of 26 November 2008,
encoded in UTF-8 without a byte order mark and beginning with the declaration
`<?xml version="1.0" encoding="UTF-8"?>`, and shall conform to RSS 2.0 as
published by the RSS Advisory Board («RSS 2.0 Specification», version 2.0.11
of 30 March 2009); the root element is `<rss version="2.0">`. The Atom
namespace `http://www.w3.org/2005/Atom` (RFC 4287) is declared and used only
for `atom:link` with `rel="self"` (RFC 4287 section 4.2.7). Every URL in a
feed is a URI (RFC 3986): the entity key in the fragment of `link` and the
file name in `atom:link href` are percent-encoded as UTF-8 octets (RFC 3986
section 2.1; issue #342).

**SER-5 (RSS media type).** The site serves the feeds with the media type
`application/xml` (RFC 7303) without a `charset` parameter (observed
12.12.2026); the encoding is then the one of the XML declaration (RFC 7303
sections 3.2 and 8.3). The value `application/rss+xml` in `atom:link type` is
not registered in the IANA media types registry (registry updated
2026-12-10); a consumer shall not depend on it.

**SER-6 (RSS elements).** A feed carries exactly the following elements, in
this order. `<site>` is `[public] site` of `config/settings.toml`, `<name>`
the entity's `name`, `<key>` its key.

| Element | Occurrence | Content |
| --- | --- | --- |
| channel `title` | 1 | `<name>: Trust & Sovereignty Posture Radar` |
| channel `link` | 1 | report page `<site>/v2/#/org/<key>/bericht`, `<key>` percent-encoded except `!*'():` and the unreserved characters |
| channel `atom:link` | 1 | `href` the URL of the feed, `<site>/v2/data/rss/<level>-<id>.xml`, the file name percent-encoded except the unreserved characters; `rel="self"`; `type="application/rss+xml"` |
| channel `description` | 1 | German text naming the entity |
| channel `language` | 1 | `de-CH` (BCP 47 language tag) |
| `item` | 0 to n | one per point of `history/<level>-<id>.json` (one per month), newest month first; none for an entity without a point |
| item `title` | 1 | `<name>: <overall> im <month> <YYYY>`, German month name |
| item `link` | 1 | the channel `link` followed by `?m=YYYY-MM` |
| item `guid` | 1 | `<key>/<YYYY-MM>`, attribute `isPermaLink="false"`; identifies entity and month: a later run in the same month changes content and `pubDate` of the item, not its `guid` |
| item `pubDate` | 1 | 00:00:00 UTC of the point's `run`, as RFC 822 section 5 date-time with a four-digit year and the zone `+0000` (RSS 2.0.11), e.g. `Thu, 03 Dec 2026 00:00:00 +0000`; not the time of publication |
| item `description` | 1 | German text: overall value; change to the previous month where both values are not `null`; the four category values; mail value; run date `YYYY-MM-DD` |

In `title` and `description` a number is written without a decimal point
when it is integral, else with one decimal and `.` as decimal separator;
`null` is written `–`. A consumer shall ignore elements and attributes it does
not know.

**SER-7 (transport).** The files are published under
`https://accelerate-gmbh.github.io/cert_landscape_CH/v2/data/` at the paths
of section «Files». The response headers `access-control-allow-origin: *` and
`cache-control: max-age=600` (observed 12.12.2026, RES-INTEROP section 4),
the media types of SER-3 and SER-5 and all other response headers are set by
the hosting service (GitHub Pages), not by the producer, and are not
guaranteed by this contract; a consumer shall not depend on a response
header, apart from decoding as SER-3 and SER-5 state.

## Provenance manifest

This section is normative (BL-045, issue #165; decision of Daniel
Saeuberli, 14.12.2026, option A; docs/adr/ADR-042.md). «Shall» states a
requirement on `tlsmap public` (the producer) unless a consumer is named.
*Folder*: `output/public/v2/` of a data commit, or a copy of it, such as
the data served under `/v2/data/` (SER-7). *SHA-256*: the hash function of
that name of FIPS 180-4 («Secure Hash Standard (SHS)», NIST, August 2015,
section 6.2), applied to the octets of a file; its value is written as 64
lowercase hexadecimal digits.

**MF-1 (manifest document).** The producer shall write the file
`manifest.json` into the folder as the last step of `tlsmap public`, after
the publication filter of section «Classification of published fields». It
is a JSON object with exactly the members `schema` (2); `algorithm`, the
hash function of `files[].sha256`, the closed value `sha-256` (section
«Closed enumerations»); `run_id` and `source_commit`, equal to
`producer.run_id` and `producer.source_commit` of `meta.json` of the same
build (ID-20; `null` where those are `null`); `versions`, equal to
`versions` of `meta.json`; `built`, equal to `built` of `meta.json` (DT-2
class I); and `files` (MF-2). `producer.run_attempt` and
`producer.workflow` are not repeated.

**MF-2 (file list).** `files` shall hold one object `{"path", "sha256",
"size"}` for each regular file of the folder at any depth, except the two
files of MF-3, and no other entry. `path` is the path of the file relative
to the folder: the names of its directories and of the file as written by
the producer (UTF-8), separated by `/`; it has no leading or trailing `/`,
no empty, `.` or `..` segment, no backslash and no control character
(U+0000 to U+001F, U+007F). `sha256` is the SHA-256 of the octets of the
file as written. `size` is the number of octets of the file (NUM-3 class
Count). The entries shall be ordered by `path` in ascending order of
Unicode code points, which equals the order of the UTF-8 octet sequences;
each `path` occurs once; `files` is not empty. Directories are not listed,
so an empty directory is not represented. The folder shall contain only
regular files and directories; the producer stops with an error at a
symbolic link or another file type.

**MF-3 (excluded files).** `manifest.json` and `meta.json` directly in the
folder shall not be listed. `manifest.json` cannot contain its own digest.
`meta.json` carries the digest of the manifest (MF-4); if it were listed,
the digest of the manifest would depend on the octets of `meta.json` and
those octets on the digest. The members of `meta.json` that identify the
build (`versions`, `built`, `producer.run_id`, `producer.source_commit`)
are repeated in the manifest and compared in MF-7 step 4. The other
members of `meta.json` (among them `cfg`, `model`, `counts`, `run`,
`batches` and `sources`) are not covered by the manifest
(docs/adr/ADR-042.md, section 10).

**MF-4 (reference in `meta.json`).** After writing `manifest.json`, the
producer shall add to `meta.json` the member `manifest` `{"path":
"manifest.json", "sha256": <SHA-256 of the octets of manifest.json>}` and
shall not change any file of the folder thereafter.

**MF-5 (serialisation and octets).** `manifest.json` is a JSON text under
SER-1 and SER-2: UTF-8 without a byte order mark, the members other than
`files` on the first line, then one entry of `files` per line, no final
line feed, non-ASCII characters of `path` unescaped. For a consumer that
parses the file the layout is not part of this contract (SER-1). The
digests of MF-2 and MF-4 are computed over octets: a consumer shall compute
them over the octets of the file as received after removal of any content
coding (RFC 9110, section 8.4.1), without decoding, re-serialising or
normalising the content.

**MF-6 (determinism).** For the same files and the same `versions`,
`built`, `run_id` and `source_commit`, the producer shall write the same
octets of `manifest.json`. No member other than `built` depends on the
time of the build. Informative: two builds from the snapshot of 14.12.2026
under different `PYTHONHASHSEED` values listed the same digest for every
file (observed 14.12.2026, after the member order of `counts_all` and of
group `counts` in `providers.json` and `providers/<id>.json` was fixed to
the order of the levels; member order is not part of this contract,
SER-1).

**MF-7 (verification by a consumer).** A consumer that verifies a folder,
or the files it uses from a folder, shall perform the following steps in
this order. If a step fails, the files are not the files of the build the
manifest describes, and the consumer shall not present them as such.

1. Read `manifest` of `meta.json`. Where it is absent, or `path` is not
   `manifest.json`, or `sha256` is not 64 lowercase hexadecimal digits,
   stop: the folder was written before 2.17.0 or does not conform. Where
   available, also obtain the expected digest of the manifest from a
   source outside the folder (the annotation of the publication tag,
   docs/adr/ADR-042.md, D3).
2. Retrieve `manifest.json` and compute the SHA-256 of its octets (MF-5).
   It shall equal `manifest.sha256` of `meta.json` and the value obtained
   outside the folder, where one was obtained.
3. Parse the manifest. `algorithm` shall be `sha-256`; a consumer that
   does not implement the value shall stop. Each entry shall meet MF-2
   (members, path syntax, digest syntax, `size` an integer ≥ 0), each
   `path` shall occur once and the entries shall be in the order of MF-2.
   A path that does not meet MF-2 shall not be resolved against the folder
   (it could address a file outside it).
4. `versions`, `built`, `run_id` and `source_commit` of the manifest shall
   equal `versions`, `built`, `producer.run_id` and
   `producer.source_commit` of `meta.json`.
5. For each listed file (each file used, where the consumer verifies only
   those): the file shall exist at `path` (on the site: the base URL of
   SER-7 followed by `path`, each segment percent-encoded as UTF-8 octets
   except the unreserved characters, RFC 3986 section 2.1); its number of
   octets shall equal `size` and its SHA-256 shall equal `sha256`. A listed
   file that does not exist is *missing*; a size or digest that differs is
   a *mismatch*.
6. For a complete copy of the folder: every regular file other than
   `manifest.json` and `meta.json` shall be listed. A file not listed is
   *extra*.

`tools/verify_manifest.py <folder> [--expect-sha256 <hex>]` of the
pipeline repository performs steps 1 to 6 on a local copy (exit status 0:
every step passed; 1: a step failed, each failure listed; 2: usage error).
`tools/check_repo.py` runs it on `output/public/v2/`; `tools/check_site.mjs`
of the public repository performs steps 1 to 6 on the data folder of the
site build.

Limitations (informative). The manifest establishes that files are equal
to the files listed in a manifest whose digest the consumer trusts. A
manifest and a `meta.json` retrieved from the same origin as the files can
be replaced consistently by a party able to change the deployed files; the
manifest then detects corruption, incomplete deployment and files of
different builds served together (for example from caches during a
deployment; a consumer should retry once the site serves one build), not
an unauthorised change. Detection of an unauthorised change requires the
digest from outside the folder (step 1) or a signature; no signature is
produced (docs/adr/ADR-042.md; an own signing key is reconsidered together
with the signed widget, docs/PRODUCT.md PD-049 to PD-052). `run_id` and
`source_commit` identify a run and a commit of a non-public repository
(entry `meta.json`, `producer`); the public cannot resolve them.

## Numbers

This section is normative (BL-054, issue #174). It applies to every number
of the JSON files; numbers in RSS text: SER-6. Missing values: MV-2.

**NUM-1 (arithmetic and rounding).** The producer computes derived values in
IEEE 754 binary64 arithmetic (Python `float`) and rounds them with the
Python built-in `round(x, d)` (Python 3.13 or later, `pyproject.toml`) to
the precision `d` of NUM-3. `round(x, d)` returns the multiple of 10^−d
nearest to the exact binary64 value of `x`; where that value lies exactly
midway between two multiples, the result is the multiple whose last digit is
even (round half to even). A value computed from other values is computed
from their rounded values.

Consequences (informative):

* An exact midpoint occurs only where the binary64 value is one: at
  precision 0 every value with fraction .5 (`12.5` → `12`, `13.5` → `14`); at
  precision 1 only the fractions .25 and .75 (`0.25` → `0.2`, `0.75` → `0.8`;
  e.g. 100 × 1 / 400 = 0.25 → `0.2`).
* A decimal value x.x5 with another fraction is not representable in
  binary64 and is rounded in the direction of its binary64 value: `0.35` →
  `0.3`, `0.45` → `0.5`, `1.05` → `1.1`, `57.65` → `57.6` (e.g. 100 × 7 / 2000
  = 0.35 → `0.3`).
* The rule is not round half up (e.g. JavaScript `Math.round(12.5)` is 13). A
  consumer shall display the published value and shall not recompute it.

**NUM-2 (serialisation).** An integer is written as decimal digits; a
binary64 value as the shortest decimal numeral that converts back to the
same value (Python `json`), so a value of precision 1 has at most one digit
after the decimal point. The same number can be written `88` or `88.0`
(`scores.json` holds both); a consumer shall treat both as the same number
and shall accept every number syntax of RFC 8259 section 6. The producer
writes no exponent for values of the classes of NUM-3 other than «Fraction»
and «Configuration».

**NUM-3 (number fields).** Every number field belongs to exactly one class.
«Precision» is the largest number of decimal places; a value with fewer is
conforming (`57`, `57.0`, `57.6` all have precision 1). Ranges are closed.

| Class | Fields | Type | Unit and range | Precision, derivation |
| --- | --- | --- | --- | --- |
| Score, rated | `entities`: `posture.overall`, `posture.categories.*`, `hosts[].overall`, `hosts[].cats[]`, `mail.overall`, `mail.detail[].overall`, `layers.*.*.v` where `m` is `mail`, `plan.base`, `plan.proposed_value`, `plan.items[].value`; `index.json`: overall (fourth cell of a row); `uid/<digits>.json`: `roles[].value`; `infrastructure.json`: `service_hosts[].overall` | integer | score, 0–100 | 0; computed by the rating (docs/RATING.md; `src/tlsmap/posture.py` `score`, `aggregate`; `src/tlsmap/mail.py`; `src/tlsmap/plan.py`); every step rounded: category of a host, overall of a host from its rounded categories, value of an entity from the rounded host values, mail value of a domain, mail value of an entity from the rounded domain values |
| Score difference | `entities`: `plan.items[].gain` | integer | score points, 1–100 | 0; difference of two rated scores, not rounded |
| Score, mean | `entities`: `parts[].overall`, `uses[].service_posture`; `infrastructure.json`: implementation `overall`, `categories.*`; `overview.json`: level `overall` | number | score, 0–100 | 1; unweighted mean of rated scores of hosts or entities |
| Score, series | `history`: `points[].overall`, `points[].categories.*`, `points[].mail`, the same in `predecessors[].points[]` | number | score, 0–100 | 1; the rated score of the run (`output/YYYY-MM-DD/entities.csv`) rounded to one decimal; integral values are written with `.0` |
| Share | `entities`: `layers.*.*.v` where `m` is `checks` or `ch_share`; `history`: `points[].checks.*` | number | per cent of objects, 0–100 | 1; `checks`: 100 × (pass + ½ partial) / assessed; `ch_share`: 100 × Swiss providers / all providers, weighted by hosts for `cloud` |
| Overview cell | `overview.json`: `cells.*.v` | number | unit of `v` of the block in the entity files, 0–100 | 1; mean of the published entity values `v` weighted by `n` |
| Ranking | `scores.json`: every value of `rows` | number | unit of the series, 0–100 | 1; the published entity value of the series (`posture` or `layers`), rounded to one decimal, which leaves it unchanged |
| Benchmark | `benchmarks.json`: `value`, `mean`; `entities`: `plan.target` | number | unit of the series, 0–100 | `value`: an entity value of the series, precision of the series (0 for `overall`, `cat:*`, `mail`, `blk:` of `m` `mail`; 1 for `chk:*`, which is the share of `posture.checks`, and the other `blk:*`); `mean`: 1, mean of the group's values; `plan.target`: `mean` in mode `top`, else `value` of `overall` |
| Fraction | `meta.json`: `model.benchmark.top_share`; `benchmarks.json`: `share` | number | fraction, 0–1 | as in `config/model.toml`, not rounded |
| Configuration | `meta.json`: `cfg` (all members), `mail_weights.*`, `model.benchmark.min_group` | number | as defined in docs/RATING.md | as in `config/settings.toml` or `config/model.toml`, not rounded |
| Constant, identifier | `schema` where present (2); `infrastructure.json`: register `sequence` (sequence number of the Trusted List); `evidence`: `cert.log.entry` (index of the entry in the log, as the source states it; since 2.14.0), `observations[].port` (443; since 2.14.0); `entities`: `mail.detail[].mx[].port` (25; since 2.14.0) | integer | none | as stated, or as published by the register |
| Count | every other number field (below) | integer | number of the objects the field's entry names, ≥ 0 | exact |

Count fields: `entities`: `posture.checks.*.*`, `posture.resources`,
`posture.knockouts`, `posture.distribution.*`, `mail.checks.*.*`,
`mail.domains`, `layers.*.*.n`, the counts in `dependencies` (`mail`,
`cloud`, `apps`) and `stack` (`host`, `ca`, `root`), `services[].hosts`,
`services[].cells.*.count.*`, `uses[].service_hosts`, `uses[].counts.*`,
`uses[].evidence[].n`, `parts[].hosts`, `parts[].knockouts`,
`plan.items[].hosts`, `posture.not_counted.*` (since 2.14.0); `evidence`: the `value` of `own.ct` (number of SCTs),
`ct_truncated[].pages`, `ct_truncated[].rows` (since 2.13.0; `null` where not recorded), `observations[].attempts` (since 2.19.0; ≥ 1, `null` where not recorded);
`history`: `hosts`, `knockouts`; `overview.json`: `entities`, `rated`,
`objects`, `lights.*`; `benchmarks.json`: `group`, `n`; `meta.json`:
`counts.*`, `fallbacks[].count` (since 2.26.0; ≥ 1, `null` for a whole store); `manifest.json`: `files[].size` (number of octets of the file;
since 2.17.0); `providers.json` and `providers/<id>.json`: `counts.*.*`,
`hosts.*.*`, `counts_all.*`, `groups[].counts.*.*`,
`groups[].counts_all.*`; `infrastructure.json`: `hosts`, `host_roles.*`, `checks.*.*`,
`rests_on.*[].hosts`, `users.*`, `alternatives[].users.*`, in `usage`
`summary.*`, `tiles[].n` and the numbers of `tiles[].detail` (`cantons.*`,
`message_types`, `counts.*`, `publishers[].n`, `domains[][1]`, `oor`),
`envs.*.participants`, `envs.*.unnamed`, `verifiers[].statements`, register
`providers[].withdrawn`, register `history[].envs.*.*` (since 2.20.0);
since 2.21.0 register `envs.*.statements.*.*`, `envs.*.dids`,
`envs.*.other[].statements`; `swiyu/<id>.json`: `envs.*.counts.*`,
`envs.*.log.versions` (`null` where no log was read); since 2.22.0
`swiyu_dids.json`: `dids.*.log.*.versions` (`null` where no log was read).
The numbers inside `header` and `payload` of `swiyu_list/<env>-<list>.json`
are values as received and belong to no class (SX-2).

Since 2.21.0 also of class «Constant, identifier»: `swiyu/<id>.json`
`envs.*.log.http` (the HTTP status code of the response, RFC 9110 section 15;
`null` without a response).

Since 2.29.0 also of class «Constant, identifier»: `procurement.json`
`items[].criterion.weighting` (the weighting of an award criterion in per
cent as published by simap.ch, `null` where none is published) and
`items[].source.lot.number` (the lot number as published); of class
«Count»: `searches[].projects`.

A number field not listed in this section is a contract violation; a new
number field shall be added here with its class.

## Dates and times

This section is normative (BL-054, issue #174; RES-INTEROP gap G-06).

**DT-1 (formats).** A date or time is a string in one of three formats; no
other format occurs in the JSON files (RSS `pubDate`: SER-6).

| Format | Pattern | Definition |
| --- | --- | --- |
| Instant | `YYYY-MM-DDTHH:MM:SSZ` | RFC 3339 section 5.6 `date-time` with offset `Z` (UTC) and without fractional seconds |
| Date | `YYYY-MM-DD` | RFC 3339 section 5.6 `full-date` (ISO 8601 calendar date, extended format) |
| Month | `YYYY-MM` | ISO 8601 calendar month (reduced precision); RFC 3339 defines no such form |

**DT-2 (reference time zone).** Each date field belongs to one of the
classes below. A date of class C or L shall not be read as an instant.

| Class | Meaning | Fields |
| --- | --- | --- |
| I (instant, UTC) | a point in time in UTC | since 2.29.0 `procurement.json`: `items[].retrieved` (time of the retrieval of the publication from the simap.ch API, recorded in Europe/Zurich and converted to UTC); `entities`: `mail.detail[].mx[].at` (time of the SMTP request, section «Origin of reported values»; listed 14.12.2026, previously missing from this table); `meta.json`: `built` (time of the build), `data_generated` (`generated` of the snapshot: start of the latest merged run); `manifest.json`: `built` (since 2.17.0; equal to `built` of `meta.json`, MF-1); `evidence`: `at` (first live measurement), `product.at` (time of the HTTPS request, since 2.7.0), `cert.nb` (since 2.13.0; `notBefore`, `""` without a certificate in Certificate Transparency, `null` where not recorded), `cert.exp`, `served[].exp` (`notAfter` of the certificate, which X.509 encodes in UTC, RFC 5280 section 4.1.2.5; as reported by the Certificate Transparency source or read from the served certificate), `cert.logged` (earliest SCT timestamp, converted to UTC; since 2.14.0), `cert.fetched` (time the discovery query was answered; since 2.14.0), `observations[].at` (time of the TLS connection; since 2.14.0); `entities`: `mail.detail[].mx[].at` (time of the SMTP connection attempt, since 2.7.0); since 2.21.0 (section «swiyu statement validity»): `infrastructure.json` register `fetched_at`, `non_compliance` and `protected_issuance` `issued_at`, `valid_from`, `expires_at` (`iat`, `nbf`, `exp`, seconds since 1970-01-01T00:00:00Z, RFC 7519 section 2, converted to UTC) and `actors[].flagged_at` (RFC 3339 value of the registry converted to UTC, fractional seconds truncated); `swiyu_dids.json` and `swiyu/<id>.json` `fetched_at`; `swiyu/<id>.json` `statements[].issued_at`, `valid_from`, `expires_at`, `log.created`, `log.updated` (`versionTime` asserted by the DID controller, converted to UTC); since 2.22.0 `swiyu_list/<env>-<list>.json` `fetched_at`, `statements[].issued_at`, `valid_from`, `expires_at` (as in `swiyu/<id>.json`) and `entries[].flagged_at` (as `actors[].flagged_at`); strings inside `statements[].header` and `statements[].payload` are values as received and are not date fields (SX-2) |
| U (UTC date of the producer's clock) | the calendar date in UTC on which the producer recorded it | `history`: `points[].run` (start date of the run, name of its folder `output/YYYY-MM-DD/`), `points[].month` (month of `run`); `meta.json`: `months[]`, the dates of `run.override.carried_from`; `entities`: `carried_from`, `identity.fetched`, `identity.vlei.fetched`, `uses[].fetched`, `office.via.checked`, `parts[].office.via.checked`; `uid/<digits>.json`: `checked`; `providers.json`, `providers/<id>.json`: `operator.fetched`, `ca_group.fetched` (since 2.11.0); `infrastructure.json`: `usage.fetched`, register `checked` of kinds `vlei` and `swiyu`, register `history[].date` of kind `swiyu` (the UTC date of the read; since 2.20.0), service `since` of kind `swiyu` (the statement's `iat`, seconds since 1970-01-01T00:00:00Z, RFC 7519 section 2, converted to the UTC date), since 2.21.0 provider `expires` (`exp`, likewise), `envs.*.other[].issued` and `.expires` (likewise); `swiyu_dids.json` and `swiyu/<id>.json`: `checked` (UTC date of `fetched_at`); `cthistory/<level>-<id>.json`: `fetched` (since 2.13.0); since 2.26.0 (section «Fallbacks»): `meta.json` `fallbacks[].data_as_of`, the `stale` members of FB-2 (`identity.stale`, `office.via.stale`, `parts[].office.via.stale`, `operator.stale`, `ca_group.stale`, register and `usage` `stale`, `uid/<digits>.json` `stale`, the values of evidence `stale`); award files and `meta.json` `awards`: `fetched` (UTC date of the read of simap.ch, since 2.27.0); since 2.29.0 `providers.json` and `providers/<id>.json`: `terms[].retrieved`, `terms[].check.date` |
| C (date part copied from a source) | the first ten characters of a date-time published by the source, not converted to UTC; the date is the one in the source's offset | `entities`: `identity.next_renewal` (GLEIF `nextRenewalDate`), `identity.vlei.issued`, `identity.vlei.oor[].since` (vLEI index `issuedAt`); `providers.json`, `providers/<id>.json`: `ca_group.direct.since`, `ca_group.ultimate.since` (GLEIF `RELATIONSHIP_PERIOD` `startDate`, since 2.11.0); `infrastructure.json`: holder `since` and `oor[].since` of `usage` kind `vlei` (`issuedAt`), service `since` of register kind `vlei` (GLEIF `qualificationDate`), register `issued`, `next_update` and service `since` of kind `zertes` (Trusted List `ListIssueDateTime`, `NextUpdate`, `StatusStartingTime`); `evidence`: `first_seen.logged`, `first_seen.not_before` (since 2.13.0); `cthistory/<level>-<id>.json`: the dates of `hosts[]` (`first_seen`, `first_not_before`, `last_not_after` of ctlogs.dev, which states them in UTC, since 2.13.0); `awards/<level>-<id>.json` and `provider_awards/<id>.json`: `awards[].date` and `awards[].decided` (`publicationDate` and `awardDecisionDate` of simap.ch, dates in Europe/Zurich, the time zone of all time fields of its API; since 2.27.0); `procurement.json`: `items[].source.date` (`base.publicationDate` of simap.ch, a date in Europe/Zurich; since 2.29.0) |
| L (civil date without time zone) | a date recorded by a person or by a legal source; a calendar day, not an instant | `entities`: `shared_web.checked` (since 2.19.0); `meta.json`: `sources.checked`; `governance.json`: `checked`; `requirements.json`: `checked`, `items[].checked` (since 2.12.0); `infrastructure.json`: implementation `checked` and `classified`, `control[].checked`, register `checked`, `issued` and service `since` of kind `delivery`; `providers.json`: `functions.*.checked`, `rows[].country_checked` (since 2.9.0; also in `providers/<id>.json`), `rows[].ca_group.lei_checked` and `rows[].ca_group.complements[].checked` (since 2.11.0; also in `providers/<id>.json`), `rows[].democratic_control.checked` and `.due` (since 2.28.0; also in `providers/<id>.json`); `entities`: `office.version`, `parts[].office.version` (date of applicability of the consolidated RVOV version, Fedlex); `history`: `predecessors[].merged` (date of the mutation in the BFS register of municipalities); since 2.29.0 `procurement.json`: `checked`, `items[].checked`, `components[].checked`, `searches[].period.from`, `searches[].period.to`, `searches[].retrieved`; `providers.json` and `providers/<id>.json`: `terms[].checked` |

`uid/<digits>.json` `roles[].services[].since` has the class of the
register it is taken from (C for `zertes`, L for `delivery`). Where a field
of class C is copied from a source that states UTC, its date is a UTC date;
the offsets the sources use are not verified by the producer.
A date field not listed in DT-2 is a contract violation; a new date field
shall be added here with its format and class.

Conformity: `tests/test_numbers_dates.py` checks the rounding rule at
boundary values and checks every file of `output/public/v2/` against SER-1,
SER-2, SER-4, SER-6, NUM-3 and DT-1.

## Identifiers

This section is normative (issue #344; RES-INTEROP gap G-04, evidence
`docs/research/RES-INTEROP.md` section 5). «Shall» states a requirement on
`tlsmap public` (the producer) unless a consumer is named. Sources were
retrieved on 12.12.2026 unless another date is stated.

**ID-1 (general).** An identifier is a JSON string, except the register
`sequence` (an integer, NUM-3). Two identifiers are equal when their UTF-8
encodings are equal octet by octet: comparison is case-sensitive, and no
consumer shall apply case folding or Unicode normalisation before comparing.
Identifiers are machine values: they are not translated (docs/adr/ADR-017.md)
and are kept as emitted (section «Closed enumerations»). Each identifier below
is either *normalised* (the producer converts every accepted representation
received from its source to the published form) or *published as received*
(the producer copies the value of the source unchanged, and its syntax is
guaranteed only as far as stated). A missing identifier is `null` (MV-2)
unless the entry of its file states `""`.

**ID-2 (UID).** Fields: `uid` in `entities/*.json`, the fifth cell of an
`index.json` row, `uid` in `uid/<digits>.json`, register `providers[].uid` in
`infrastructure.json`. Published form: `CHE-ddd.ddd.ddd`, pattern
`^CHE-[0-9]{3}\.[0-9]{3}\.[0-9]{3}$` (`common.schema.json` `uid`).
Authoritative source: Art. 5 UIDV (Verordnung über die
Unternehmens-Identifikationsnummer, SR 431.031, version applicable from
15.07.2026), «Die UID besteht aus: a. dem Präfix «CHE»; b. einer nach dem
Zufallsprinzip zugeteilten achtstelligen Zahl; c. einer Prüfziffer.»
(https://www.fedlex.admin.ch/eli/cc/2011/81/de#art_5); legal basis Art. 3
Abs. 1 Bst. a UIDG (SR 431.03, version applicable from 01.09.2023), «UID:
nichtsprechende und unveränderliche Nummer, die eine UID-Einheit eindeutig
identifiziert» (https://www.fedlex.admin.ch/eli/cc/2010/705/de#art_3). The
separators of the published form are not defined by UIDV or UIDG; they are
the notation of the register operator: «Die UID besteht aus dem Länderkürzel
«CHE» und neun Ziffern (zum Beispiel CHE-123.456.789).» (BFS, «Unternehmens-
Identifikationsnummer UID», https://www.bfs.admin.ch/de/unternehmensidentifikation-uid).
The ESTV lists other representations of the same number, among them
`CHE123456789` («Beispiele anderer Darstellungen»,
https://www.estv.admin.ch/de/unternehmens-identifikationsnummer-uid).
Normalised: the producer shall publish a received value that matches
`CHE[- ]?[0-9]{3}[. ]?[0-9]{3}[. ]?[0-9]{3}` after removal of leading and
trailing white space in the published form (`src/tlsmap/uidreg.py`,
`canonical_uid`). In a register of `infrastructure.json`, a received value
that differs from the published `uid` is also published in `uid_received`
(entry `infrastructure.json`); a received value that does not match is
published as `uid` `null` with the value in `uid_received`. In the other
fields such a value is `null`. The producer does not verify the check digit
(its algorithm is not stated in UIDV; not identified). Stability: unchanged
across runs (Art. 3 Abs. 1 Bst. a UIDG); a UID can be deleted and its deletion
reversed (Art. 7 UIDV).

**ID-3 (UID, digits).** Fields: the members of `uids.json` and the file names
`uid/<digits>.json`. Published form: the nine digits of the UID of ID-2,
without prefix and separators, pattern `^[0-9]{9}$`. Derived from ID-2 by
removing every character that is not a digit (`src/tlsmap/uiddetails.py`,
`digits`). The UID-derived entity id of level `organisation` is ID-10.

**ID-4 (LEI).** Fields: `identity.lei` and `identity.vlei.qvi` (the LEI of
the issuer) in `entities/*.json`; `lei` in `uid/<digits>.json`;
`operator.lei` and `operator.parent.lei` in `providers.json` and
`providers/<id>.json`; `ca_group.lei`, `ca_group.direct.parent.lei`,
`ca_group.ultimate.parent.lei` and `ca_group.complements[].lei` in
`providers.json` and `providers/<id>.json` (since 2.11.0); register `providers[].lei` and `usage` holder `lei` in
`infrastructure.json`. Published form: 20 characters, pattern
`^[A-Z0-9]{18}[0-9]{2}$` (`common.schema.json` `lei`). Authoritative source:
Art. 8a UIDV, «Die einheitliche internationale Identifikationsnummer (Legal
Entity Identifyer, LEI) besteht aus 20 Zeichen und setzt sich wie folgt
zusammen: a. dem vierstelligen Präfix, das jeder LEI-Vergabestelle einheitlich
zugewiesen wird; b. zwei Reservezeichen; c. dem alphanumerischen 12-stelligen
Teil, […]; d. zwei Kontrollziffern.»
(https://www.fedlex.admin.ch/eli/cc/2011/81/de#art_8_a); international
standard ISO 17442. The LEI Regulatory Oversight Committee names «ISO
17442:2012, Financial Services - Legal Entity Identifier (LEI)» and states
characters 5 and 6 as «Two reserved characters set to zero» and the check
digits as ISO/IEC 7064 (MOD 97-10) (https://www.leiroc.org/lei.htm); the
edition of ISO 17442 now in force was not verified (iso.org not accessible).
Published as received from GLEIF (https://api.gleif.org/api/v1/lei-records)
or from the UID register; the producer does not verify the check digits and
does not require characters 5 and 6 to be `00`. The `qvi` of a `usage` holder
in `infrastructure.json` is the name of the issuer, not an LEI. Record of an
LEI: `https://search.gleif.org/#/record/<lei>`.

**ID-5 (commercial register number).** Field: `hr` in `uid/<digits>.json`.
Published as received from the UID register (`data/uid/details.json`, Public
Services `GetByUID`). Observed on 12.12.2026: 271 values, each `CH` followed
by eleven digits. The clause that defines this form was not identified
(open item); no pattern beyond a non-empty string is guaranteed.

**ID-6 (BFS municipality number).** Fields: the id of level `municipality`
(ID-10), `bfs` in `uid/<digits>.json`, register `providers[].seat.bfs` in
`infrastructure.json`, the values of `places.json`. Published form: a string
of decimal digits without leading zero, pattern `^[1-9][0-9]*$`
(`common.schema.json` `bfsMunicipality`). Authoritative source: the BFS
register of municipalities («Amtliches Gemeindeverzeichnis der Schweiz»),
`BfsCode` of the entries of level 3 in the snapshot service
(https://www.agvchapp.bfs.admin.ch/api/communes/snapshot?date=12-12-2026);
on 12.12.2026 each of the 2 110 municipality ids of `index.json` was a
`BfsCode` of level 3 there. The radar's list `data/municipalities_ch.json` is
derived from mxmap-ch (secondary source). Published as received. Stability:
a municipality that merges into another ceases; the successor's number is
taken from the mutations of the register (`history`, `predecessors`).

**ID-7 (BFS canton number).** Field: the id of level `canton` (ID-10).
Published form: `1` to `26`, pattern `^([1-9]|1[0-9]|2[0-6])$`. Authoritative
source: `BfsCode` of the entries of level 1 of the snapshot service of ID-6
(1 `ZH` to 26 `JU`; on 12.12.2026 the number and code of each of the 26 canton
entities matched). Set in `config/entities.toml`.

**ID-8 (canton code).** Fields: `canton` of entities, `index.json`,
`uid/<digits>.json`, `governance.json`, register `seat`. Published form: one
of the 26 values of the closed enumeration `canton` of `common.schema.json`.
Authoritative source: `ShortName` of the entries of level 1 of the snapshot
service of ID-6. Set in `config/entities.toml` and taken from the UID
register.

**ID-9 (country code).** Fields: `country`, `parent_country` and the country
of MV-3 values, `dependencies` and `stack`. Published form: ISO 3166-1
alpha-2, pattern `^[A-Z]{2}$`, or `""` where the entry of the file admits an
unknown country. The origin of every country value is specified in section
«Origin of country values» (since 2.9.0). Published as received from GLEIF, from the network
registries (via Team Cymru) and from `config/`; the producer does not check
that a code is assigned. The edition of ISO 3166-1 was not verified (iso.org
not accessible).

**ID-10 (entity key and id).** Fields: `key` and `id` of every per-entity
file, the first cell of an `index.json` row, `parent`, `parts[].key`, the
members of `scores.json` `rows`, of `places.json`, of `providers/<id>.json`
`entities`, of `benchmarks.json` `examples`, `map_keys`, `users_list[].key`,
`service_hosts[].key`, `roles[].key`. The key is `<level>:<id>` with the
levels of entry `index.json`; the id is defined per level:

| Level | Id | Pattern | Source |
| --- | --- | --- | --- |
| `federal` | abbreviation of the department or of the Federal Chancellery | `[A-Z]+` | `config/entities.toml` |
| `office` | `<department id>-<abbreviation of the unit>`; the abbreviation as published in Annex 1 of the RVOV (`data/federal/units.json`), which can contain a space and non-ASCII letters (e.g. `BK-EDÖB`, `EDI-Pro Helvetia`) | `[A-Z]+-` followed by one or more characters other than `/`, `:` and the control characters U+0000 to U+001F and U+007F | entry `index.json`; RVOV Annex 1 (`src/tlsmap/rvov.py`) |
| `canton` | BFS canton number (ID-7) | `([1-9]\|1[0-9]\|2[0-6])` | ID-7 |
| `municipality` | BFS municipality number (ID-6) | `[1-9][0-9]*` | ID-6 |
| `organisation` | the UID of the host list (`data/hosts_ch.csv`, column `uid`) or, without one, the organisation name, lower-cased, with ä, ö, ü, é, è, à, ç replaced by ae, oe, ue, e, e, a, c, every other run of characters outside `a-z0-9` replaced by `-`, leading and trailing `-` removed, cut to 60 characters (`src/tlsmap/config.py`, `_slug`); a UID gives `che-ddd-ddd-ddd` | `[a-z0-9]+(-[a-z0-9]+)*` | radar convention |
| `education` | column `id` of `data/education/institutions.csv` | `[a-z0-9]+(-[a-z0-9]+)*` | radar convention |

The pattern of `common.schema.json` `key` combines these rows. Stability
(inference from the derivations above): keys of levels `federal`, `canton`
and `education` change only by an edit of the configuration; a municipality
key ceases at a merger (ID-6); an `office` key changes when Annex 1 of the
RVOV changes the abbreviation; an `organisation` key derived from a name
changes when the name changes or a UID is added to the host list. A changed
key starts a new time series; the producer does not link it to the old one,
apart from municipality mergers.

**ID-11 (key, file name and URL).** The stem of the per-entity files
`entities/`, `evidence/`, `history/` and `rss/` is the key with its first `:`
replaced by `-` (`office:BK-EDÖB` → `entities/office-BK-EDÖB.json`;
`src/tlsmap/public.py`, `file_stem`). An id shall be in Unicode normalisation
form NFC (Unicode Standard Annex #15) and shall contain neither `/`, `:` nor a
control character; the producer stops with an error on a key that violates
this or ID-10's level list, and the folder left is incomplete and not
conforming. File names are the UTF-8 encoding of the NFC string. A consumer
that forms the URL of such a file shall percent-encode every octet of the
UTF-8 encoding of the file name that is not an unreserved character (RFC 3986
sections 2.1 and 2.3), e.g. `entities/office-BK-ED%C3%96B.json` and
`entities/office-EDI-Pro%20Helvetia.json`; the form `office-BK-EDO%CC%88B`
(NFD) does not name a published file (RES-INTEROP section 4). Links in RSS
feeds: SER-4 and SER-6. `uid/<digits>.json`: ID-3. `providers/<id>.json`:
ID-12. Entity ids are not restricted to a character set that needs no
encoding; such a restriction would remove ids now published (MAJOR,
docs/adr/ADR-008.md) and requires a decision (issue #344, precondition).

**ID-12 (provider id).** Fields: `id` of `providers.json` rows and
`providers/<id>.json`, `dependencies.via[].provider`, `providers` of an
implementation, `alternatives[].id`, provider `roles[].id` in
`uid/<digits>.json`; file name `providers/<id>.json`. Published form: the key
of the provider in `config/stack.toml` (pattern `[a-z0-9_]+`) or, for a
provider not listed there, `x-` followed by the slug of its name (CAs: of
`ca ` and the name): lower-cased, ä, ö, ü replaced by ae, oe, ue, every run of
characters outside `a-z0-9` replaced by `-`, leading and trailing `-` removed,
cut to 60 characters, `unknown` where empty (`src/tlsmap/public.py`,
`_slug`); pattern `^([a-z0-9_]+|x-[a-z0-9-]{1,60})$` (`common.schema.json`
`providerId`). A radar convention; an `x-` id changes when the name of the
network, CA or DNS operator changes at its source.

**ID-13 (DID).** Fields: `did` in `entities/*.json` (`swiyu`),
`uid/<digits>.json` (`roles`) and `infrastructure.json` (register `providers`,
`verifiers`), `where` of evidence kind `registry`. Published form: a DID per
«Decentralized Identifiers (DIDs) v1.0», W3C Recommendation 19 July 2022,
section 3.1, ABNF rule `did` (https://www.w3.org/TR/did-core/#did-syntax);
pattern in `common.schema.json` `did`. Published as received from the swiyu
Trust Registry; observed methods `webvh` and `tdw`. Until 2.19.0 the method
specifications were not read and the producer did not resolve DIDs. Since
2.21.0 the producer derives the URL of the DID log of a `did:webvh` or
`did:tdw` DID on the swiyu Base Registry (SV-6, «The DID to HTTPS
Transformation» of did:webvh 1.0 and did:tdw 0.3) and reads the log; it does
not resolve DID documents and does not verify logs. The pattern of
`common.schema.json` `did` is unchanged; a DID that the registry publishes
and that does not match it fails validation (contract violation by the
producer, not corrected by it).

**ID-23 (swiyu DID detail file).** Field: `dids.*.path` of `swiyu_dids.json`
(since 2.21.0), the published path of `swiyu/<id>.json`: `swiyu/` followed by
the first 32 lowercase hexadecimal digits of the SHA-256 (FIPS 180-4) of the
octets of the DID in UTF-8, and `.json`; pattern
`^swiyu/[0-9a-f]{32}\.json$`. Computed by the producer
(`src/tlsmap/swiyu.py`, `did_file`). Stability: the path depends only on the
DID; a DID named in both environments has one file with both environments.
The keys of `dids` are DIDs (ID-13).

**ID-24 (swiyu list file).** Path of `swiyu_list/<env>-<list>.json` (since
2.22.0): `swiyu_list/`, the environment (`production`, `sandbox`), `-`, the
list name of SX-1 and `.json`; pattern
`^swiyu_list/(production|sandbox)-(identity|verification|issuance_auth|verification_auth|non_compliance|protected_issuance)\.json$`.
Computed by the producer (`src/tlsmap/swiyu.py`, `list_file`). A row is
identified within its file by `jti` (Trust Protocol 2.0, «JWT Format»);
`jti` is published as received, its uniqueness within a list is not checked
by the producer, and a consumer that addresses a row by `jti` shall treat a
`jti` that occurs more than once as addressing the first such row.

**ID-25 (simap.ch notice and project numbers; award file paths).** Fields:
`awards[].ref` and `awards[].project` of `awards/<level>-<id>.json` and
`provider_awards/<id>.json` (since 2.27.0): the `publicationNumber` (pattern
`^[0-9]+-[0-9]+$`, project number, `-`, sequence of the publication) and
`projectNumber` (pattern `^[0-9]+$`) of simap.ch, published as received;
issued by simap.ch and stable as long as the notice exists there. Paths:
`awards/` with the file stem of the entity key (ID-10) and `.json`;
`provider_awards/` with the provider id (ID-12) and `.json`. The same notice
can occur in several files (one per entity and per linked provider).

**ID-26 (procurement entry and component id).** Fields: `items[].id`,
`items[].component`, `components[].id`, `searches[].id` and, where it names
a component, `searches[].target` of `procurement.json` (since 2.29.0): the
`id` of the entry in `config/procurement.toml` (`[[observed]]`,
`[[component]]`, `[[search]]`), pattern `^[a-z][a-z0-9_]*$`, unique within
its table (`tools/check_repo.py`, `check_procurement`); published as
received. Stability: unchanged as long as the entry exists.

**ID-14 (vLEI SAID).** Field: `identity.vlei.said` in `entities/*.json`.
Published as received from GLEIF's vLEI index (https://vlei.gleif.org/api/v1);
the specification that defines the form was not read (open item); no pattern
beyond a non-empty string is guaranteed.

**ID-15 (sedex ID).** Field: `where` of evidence kind `sedex_id`. Published as
received from the sedex participant directory; the assignment scheme is not
documented by its operator (entry `entities`, `uses`, `assessment`).

**ID-16 (certificate id).** Field: evidence `cert.id`. The identifier of the
certificate at the Certificate Transparency source named by `cert.src`
(crt.sh: the certificate id of `https://crt.sh/?id=<id>`; ctlogs.dev, since
2.13.0: the `id` of its search results, the path segment of
`https://ctlogs.dev/cert/<id>`, observed as 40 to 44 lowercase hexadecimal
digits on 14.12.2026, not specified by the source beyond a string; Cert
Spotter: the issuance id), published as received, `""` where `cert.src` is `""`.

**ID-17 (check id, aggregation rule id, building-block key).** Check ids
`<category>.<check>` (pattern `^[a-z]+\.[a-z0-9_]+$`, `common.schema.json`
`checkId`) are defined by docs/RATING.md section 2 and listed in `meta.json`
`check_order`; aggregation rule ids `agg:<rule>` and check references
`chk:<check>` of `provisional` by `[review]` of `config/settings.toml`
(pattern `^(chk|agg):[A-Za-z0-9_.:-]+$`); building-block keys
`<layer>.<block>` (`common.schema.json` `blockKey`) by `config/model.toml`, as
published in `meta.json` `model`. Implementation ids (`^[a-z0-9-]+$`) are
`id` in `config/model.toml` or the name lower-cased with every run of other
characters replaced by `-` (entry `infrastructure.json`).

**ID-18 (language tags).** The members of `i18n` and the keys of texts per
language are ISO 639-1 two-letter codes `de`, `fr`, `it`, `en` and, in swiyu
purposes and `governance.json` `languages`, `rm` as received; each is a
two-character primary language subtag of a BCP 47 language tag, assigned
according to ISO 639-1 (RFC 5646 section 2.2.1, rule 1).
RSS `language` is the BCP 47 tag `de-CH` (SER-6).

**ID-19 (other identifiers from sources).** Published as received, without a
syntax guarantee beyond the type stated in the schema: `ref` of
`governance.json` (SR, BBl or cantonal systematic number, from
`config/governance.toml`), register `sequence` (Trusted List sequence
number), sedex domain names and message types, I14Y publisher identifiers in
`src` URLs, the GLEIF reporting exception `parent_reason`.

**ID-20 (producer run and commit).** Fields: `producer.run_id`,
`producer.run_attempt` and `producer.source_commit` of `meta.json` (since
2.8.0); `run_id` and `source_commit` of `manifest.json` (since 2.17.0;
copies of the former, MF-1). `run_id` and `run_attempt`: 1 to 20 decimal digits, pattern
`^[0-9]{1,20}$`; issued by GitHub Actions (source in entry `meta.json`); a
run identifier is unique within the repository and unchanged on a re-run;
it is a string under ID-1, not a number. `source_commit`: 40 lowercase
hexadecimal digits, pattern `^[0-9a-f]{40}$`, the object name of a Git
commit («The unique identifier of an object. The object name is usually
represented by a 40 character hexadecimal string.», Git documentation,
gitglossary, entry «object name», https://git-scm.com/docs/gitglossary,
retrieved 12.12.2026); stable as long as the
commit exists in the history of the pipeline repository. All three are
published as received and not normalised; a received value that does not
match is published as `null`.

**ID-21 (good-practice entry id).** Fields: `items[].id` and
`blocks[].items[]` of `requirements.json` (since 2.12.0). The `id` of the
entry in `config/practice.toml`, pattern `^[a-z][a-z0-9_]*$`, unique within
the file (`tools/check_repo.py`, `check_practice`); published as received.
Stability: unchanged as long as the entry exists; the same id is also
`plan.items[].practice` of `entities/*.json`.

**ID-22 (content digests and manifest paths).** Fields: `manifest.sha256`
of `meta.json` and `files[].sha256` of `manifest.json` (since 2.17.0): 64
lowercase hexadecimal digits, pattern `^[0-9a-f]{64}$`, the SHA-256 of the
octets of a file (MF-2, MF-4); computed by the producer, not received.
Since 2.29.0 also `terms[].sha256` of `providers.json` rows and
`providers/<id>.json`: the SHA-256 of the retrieved text of a provider
document (TM-2), computed by `tlsmap terms`, not received.
`files[].path` of `manifest.json`: the path syntax of MF-2;
`manifest.path` of `meta.json`: the constant `manifest.json`. Stability: a
digest identifies content, not a file; it changes with every change of the
file's octets, and files of equal content have equal digests.

Conformity: the JSON Schemas carry the patterns of ID-2 to ID-13, ID-20 to ID-23, ID-25 and ID-26 wherever the
field occurs; `tools/check_repo.py` (`check_schemas`) validates the output;
`tests/test_identifiers.py` checks ID-2 normalisation and marking, ID-10 and
ID-11 on the output and `file_stem`.

## Versioning and consumers

This section is normative (issue #345; pipeline
`docs/research/RES-INTEROP.md`, gap G-05; decision of Daniel Saeuberli,
21.12.2026, option A; pipeline docs/adr/ADR-024.md, amendment 1). It applies
to every file type of section «Files», JSON and RSS. «Shall» states a
requirement on a consumer unless the producer (`tlsmap public`) is named.
*Consumer*: a program that reads files of the folder served under
`/v2/data/` (SER-7) or of a copy of it.

**CV-1 (intended consumers).** The interface is intended primarily for the
frontend of the radar (`app/`, served under `/v2`). Third parties may read
the published files with this document as reference. This document makes no
commitment on availability or on advance notice of changes; the transport
properties are those of SER-7. Bulk exports (host lists, raw results, CSV
and Excel files) are not published; they are provided on request (pipeline
docs/adr/ADR-032.md, ADR-032.7).

**CV-2 (version and build).** The contract version and the build are stated
in `meta.json` (`schema`, `versions`, `built`, `producer`) and repeated in
`manifest.json` (MF-1). The other files carry no version or build member,
and none is added; the integer `schema` of the files that carry it is
unchanged. A consumer shall read `meta.json` first and apply the rules of
its entry (supported MAJOR; unknown MINOR or PATCH). A consumer that reads
further files shall verify them against `manifest.json` (MF-7, steps 1 to 5,
for the files it uses). A file whose size or SHA-256 differs from its entry
belongs to another build or is corrupted (MF-7) and shall not be presented
together with the files of the build that `meta.json` describes. This
applies to the RSS feeds, which the manifest lists like every other file.
Informative: the site serves the files with `cache-control: max-age=600`
(SER-7); during a deployment a consumer can receive files of two builds and
can retry after that period. A consumer that does not verify cannot detect
files of different builds.

**CV-3 (unknown members).** The JSON Schemas are closed (section
«Classification of published fields»): they state the conformity of the
producer's output for the version that publishes them, and adding a member
is a MINOR change (pipeline docs/adr/ADR-024.md, item 1). A consumer shall
ignore members it does not know and shall not reject a file of a later MINOR
or PATCH of a supported MAJOR because of a member that the schemas of its own
version do not declare. A consumer that validates a file against the schemas
of an earlier version shall not treat an error caused only by an undeclared
member (`additionalProperties`, `unevaluatedProperties`) as a reason to
reject the file; it can validate against the schemas of the version that
`meta.json` states (CV-5). For the RSS feeds the rule of SER-6 applies
(elements and attributes not known are ignored).

**CV-4 (unknown values of closed enumerations).** Adding a value to a closed
enumeration (section «Closed enumerations») is a MINOR change; removing or
redefining a value is a MAJOR change (pipeline docs/adr/ADR-024.md, item 1:
an artefact that conformed before no longer conforms). A consumer that
receives, in a file of a supported MAJOR, a value of a closed enumeration
that it does not know shall treat the value as unknown: it shall not stop or
reject the file, shall not map the value to a known value (for example a
status to `fail` or a reason to `null`), and shall show «unknown» where it
shows the value (`app/`: the text for «unknown» of the active language).

**CV-5 (published schemas).** The producer shall copy every schema of
`docs/schema/` to `schema/<version>/<name>.schema.json` of the folder, with
`<version>` the value of `versions.contract` of the build. The copy differs
from its source only in `$id`, which is the absolute URL of the copy:
`[public] site` of `config/settings.toml` followed by `/v2/data/` and the
path, e.g.
`https://accelerate-gmbh.github.io/cert_landscape_CH/v2/data/schema/2.23.0/meta.schema.json`.
The relative `$ref` values (`common.schema.json#/$defs/…`) resolve against
this `$id` to `common.schema.json` of the same version (RFC 3986 section 5;
JSON Schema 2020-12, Core, section 8.2.1). The copies are files of the
folder: they are listed in `manifest.json` (MF-2), served with the media
type of SER-3 and contain no measured data (outside section «Classification
of published fields»). Only the schemas of the version of the build are
published: the site serves the files of one build, and every build writes
the folder anew (MF-6). The URL of an earlier version is not resolvable
once a later build is deployed; the schemas of an earlier version are those
of `docs/schema/` in a commit of the public repository whose
`docs/DATA_CONTRACT.md` states that version on its first line. The producer
shall not change a schema without a row in the change record and a new
version (PATCH where a schema is corrected to this document), so that a URL
designates the schemas of one version only. Conformity: `tools/check_repo.py`
(`check_published_schemas`: one folder, named by `versions.contract` of
`meta.json`, holding exactly the copies of `docs/schema/`);
`tests/test_schemas.py` (`$id`, resolution of `$ref` against the published
`$id`).

## Change record

| Date | Section | Change | Kind | Version |
| --- | --- | --- | --- | --- |
| 2026-12-08 | «Measures per building block», «Closed enumerations» | Every block carries `n`; for `none` `n` is `0` (the producer omitted `n`) | normative | 2.1.0 |
| 2026-12-08 | `entities`, `services` | Every service carries all five functions; `resolve` and `registrar` of `mail` are `null` (the producer omitted them) | normative | 2.1.0 |
| 2026-12-08 | MV-2; `entities`, `index.json` | A missing `canton`, `uid`, `uid_name`, `sector`, `subsector`, `place` is `null`, never `""` (the producer emitted `""`) | normative | 2.1.0 |
| 2026-12-08 | MV-2 | `sector`, `subsector`, `place` apply to `organisation` and `education` (contradiction with the entry `index.json` resolved) | clarification | 2.1.0 |
| 2026-12-08 | `evidence` | `cert` is `null` without any certificate data (the producer emitted an object of empty values); `cert.src` `""` defined; `iss`, `org`, `val` from the served certificate where one was served; `at` and `served[].src` `null`; types of the check `value` | normative (`cert` `null`), clarification (rest) | 2.1.0 |
| 2026-12-08 | «Dependencies», «Closed enumerations» | `via` part `idp_hint` and proof kind `csp` | clarification | 2.1.0 |
| 2026-12-08 | `meta.json` | Translations: languages `de`, `fr`, `it`, `en` and where each occurs (source texts English since 27.11.2026); members of `cfg` and `model` | clarification | 2.1.0 |
| 2026-12-08 | `infrastructure.json` | `usage.unit` `holders`; sedex and I14Y `summary` and tile `detail`; register service kinds `delivery`, `vlei`, `swiyu`; missing register `uid` is `null` (the producer emitted `""` for swiyu); `src` of evidence `null` for observed kinds | clarification; normative for `uid` | 2.1.0 |
| 2026-12-08 | `entities` | `schema`; `posture.lights`, `posture.distribution`; `mail.detail[].domain`, `.overall`; `stack` (members; unknown country `""`, the producer's `??` no longer published); `hosts[].cats`; `uses[].evidence` | clarification; normative for `stack` country | 2.1.0 |
| 2026-12-08 | `meta.json` | `versions` (contract, rating rules, pipeline) and the consumer behaviour of docs/adr/ADR-024.md; version stated in the first line | normative (additive) | 2.1.0 |
| 2026-12-08 | `uid/<digits>.json`, `places.json`, `providers.json`, `governance.json`, `benchmarks.json` | `null` for `town`, `canton`, `bfs`, `lei`, `hr`; BFS numbers are strings; `operator` `null`; `canton` `null` for federal law; `n` in benchmarks | clarification | 2.1.0 |
| 2026-12-08 | «Missing and unknown values» | In every published text value the local part of an e-mail address is replaced by «…» (e.g. DMARC `rua=mailto:…@example.ch`); the domain stays (project rule «never publish personal data»; THR-003 of the threat model) | clarification | 2.1.1 |
| 2026-12-08 | `benchmarks.json` | Mode `best`: `examples` lists every entity reaching the highest value (at most 5, by key) instead of one; `meta.json` `model.benchmark.tie_rule` (optional) (tie rule, docs/adr/ADR-027.md P-05, provisional) | normative (relaxation; addition) | 2.2.0 |
| 2026-12-08 | «Classification of published fields» (new) | Every published member classified R1 or R2 through `x-origin` in the JSON Schemas; R2 members are not published; no member is R2 (docs/adr/ADR-026.md, BL-014) | clarification | 2.2.1 |
| 2026-12-09 | «Missing and unknown values», MV-4 | E-mail addresses in published values are published as observed; the replacement of the local part (2.1.1) is withdrawn (decision 09.12.2026, ADR-026 amendment D-DISC-R1) | normative (relaxation) | 2.3.0 |
| 2026-12-09 | `meta.json` | `provisional`: rating rules in use before their review (decision 09.12.2026, ADR-030 item G; BL-006 criterion 2) | normative (addition) | 2.4.0 |
| 2026-12-12 | `infrastructure.json`, register `swiyu` | Authenticity of swiyu trust statements: signatures are not verified; published values rest on the TLS connection to the registry (BL-056) | clarification | 2.4.1 |
| 2026-12-12 | «Encoding, syntax and media types» (new); `rss` | JSON files: RFC 8259, UTF-8 without byte order mark, `application/json`; no `NaN` or `Infinity`, integers within ±(2^53 − 1) (the producer now serialises with `allow_nan=False`); RSS files: XML 1.0, RSS 2.0.11, Atom `atom:link` only, served as `application/xml`, element set, `guid` and `pubDate` semantics; transport headers not guaranteed (BL-083 G-01, #340) | normative (addition) | 2.5.0 |
| 2026-12-12 | «Numbers», «Dates and times» (new) | Class, type, unit, precision and rounding (round half to even on the binary64 value) of every number field; format and reference time zone of every date field (BL-054, #174) | normative (addition) | 2.5.0 |
| 2026-12-12 | `infrastructure.json` | Implementation `categories` with one decimal, as `overall` (the producer rounded to integers) | normative | 2.5.0 |
| 2026-12-12 | «Dates and times» | `fetched` of sedex and I14Y usage, `checked` of `uid/<digits>.json` and of `office.via` are UTC dates (the producer used the local date of the build machine) | normative | 2.5.0 |
| 2026-12-12 | `contributions.json` (new entry) | Specified in docs/PRODUCT.md section 15, not implemented: not written by `tlsmap public`, not in `output/public/v2/`; a consumer shall not expect it; content, source, contact address and review notes never published (BL-060, finding ARC-10, #180) | clarification | 2.5.0 |
| 2026-12-12 | `rss` | The key in `link` and the file name in `atom:link href` are percent-encoded (RFC 3986 section 2.1); the producer emitted a space and non-ASCII characters unencoded (#342) | normative | 2.5.0 |
| 2026-12-12 | «Identifiers» (new); JSON Schemas | Syntax, authoritative source with clause, normalisation and stability of every identifier namespace; key → file name → URL mapping; patterns for UID, LEI, BFS municipality number, entity key and id, provider id and DID in every schema where the field occurs (#344, BL-083 G-04) | normative (addition) | 2.6.0 |
| 2026-12-12 | «Identifiers» ID-2; `infrastructure.json` | A UID received in another representation is published as `CHE-ddd.ddd.ddd` and the received value in the new optional member `uid_received` of register providers (the producer published the swiyu sandbox value `CHE274893645` unchanged); matching by UID (entities, UID register, UID pages) uses the published form; in the snapshot of 3.12.2026 this gives the swiyu sandbox participant `CHE-274.893.645` a `uid/274893645.json` page and a `seat` | normative | 2.6.0 |
| 2026-12-12 | `meta.json` | `batches`: Python and OpenSSL versions of the measuring job and probe status (probe run, canary result) per raw batch, `null` where `run.json` records neither; closed enumeration `canary` (#350, ADR-013 R-RT-2; #175 criterion 2) | normative (addition) | 2.6.0 |
| 2026-12-12 | `providers.json`, `providers/<id>.json` | Row member `counts_all` (distinct entities per level over all functions) and `groups` per controlling company (distinct entities per level and function, and over all functions); `counts` unchanged (#353) | normative (addition) | 2.6.0 |
| 2026-12-12 | `meta.json` | `batches.*.probe.canary`: the guard is the pinned SPKI canary check (docs/REQUIREMENTS.md REQ-SEC-030), classified from the raw batch member `probe_integrity` (REQ-SEC-032); batches written before it are classified from the note of the former issuer-name guard; the 2.6.0 text described only the issuer-name comparison; enumeration unchanged (#175 criterion 1) | clarification | 2.6.1 |
| 2026-12-12 | «Product identification» (new); `evidence`; `entities` `mail.detail`; «Classification of published fields»; MV-2; «Closed enumerations»; DT-2 | Product identification published with its source: evidence member `product` (HTTP `Server` and `X-Powered-By` of the HTTPS probe) and `mail.detail[].mx` (first line of the SMTP greeting); length limit 120 code points, removal of control and format characters, values that may contain an e-mail address withheld (PI-1 to PI-4); product identification is R1 (ADR-036 D1, issue #372) | normative (addition) | 2.7.0 |
| 2026-12-12 | `meta.json`; «Identifiers» ID-20 (new) | `producer`: run identifier, run attempt and workflow name of the GitHub Actions run that wrote the public data, and the commit it ran from (`null` outside a workflow run); the publication commit is identified outside the published data by tag `publication-YYYYMMDDTHHMMSSZ` (BL-050 criterion 2, issue #170). The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.8.0 |
| 2026-12-12 | «Origin of country values» (new); `providers.json`, `providers/<id>.json`; `evidence` `chk` method of `sov.registrar`; «Closed enumerations»; ID-9 | Every published country value states its origin (OC-1 to OC-3): row members `country_origin`, `country_sources`, `country_checked`; group member `country_origin`; the method of `sov.registrar` names the origin of the registrar country (the producer wrote `rdap` for every origin, including the table `config/registrars.json`); curated values without sources are published as `assessment` (BL-078, issue #198) | normative (addition) | 2.9.0 |
| 2026-12-12 | `evidence`; «Closed enumerations» | Evidence member `discovered` per host (`ct`, `dns-standard`, `listed`): the discovery source of the host; `cert` of a `dns-standard` host from a covering wildcard certificate in Certificate Transparency or with `src` `""`; hosts measured before 2.10.0 are `listed` (organisations) or `ct`. The second discovery source (standard names through DNS, pipeline `docs/ARCHITECTURE.md` section 4.7.5) is disabled until decided (issue #321, review #45) | normative (addition) | 2.10.0 |
| 2026-12-12 | `providers.json`, `providers/<id>.json`; «Origin of country values» OC-1; «Closed enumerations»; «Dates and times»; ID-4 | Row member `ca_group`: group parents of a certification authority of `config/ca_registry.toml` (LEI of the CA owner, direct and ultimate parent or reporting exception from GLEIF Level 2 data, retrieval and search dates, complementary primary sources with source type); `null` for every other row; informative, `sov.ca` unchanged (issue #312). The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.11.0 |
| 2026-12-13 | `requirements.json` (new entry); «Closed enumerations»; «Dates and times»; ID-21 (new) | New file `requirements.json`: the approved good-practice entries of `config/practice.toml` as a requirements list for specifications (requirement, next step, effort, sources with links to the exact location, conformity checks, rating rule, check date) per building block; entries with `approved = false` are never exported; empty list while no entry is approved (issue #307). The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.12.0 |
| 2026-12-14 | `evidence`; `cthistory/<level>-<id>.json` (new entry, HH-1 to HH-6); `entities`; «Closed enumerations»; «Numbers»; DT-2; ID-16 | Certificate Transparency source ctlogs.dev (decision of Daniel Saeuberli, 14.12.2026, ADR-039): `cert.src` value `ctlogs`; `cert` members `nb` (validity start), `key` (key type and size) and `url` (page of the certificate at its source); evidence host member `first_seen` and evidence member `ct_truncated` (queries cut by the page cap); new per-entity hostname history file with entity member `ct_history` («History should be shown», 14.12.2026); attribution «Certificate data: ctlogs.dev» with a visible link required of a consumer that shows these values. The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.13.0 |
| 2026-12-14 | `evidence`; `entities` (`posture.not_counted`, `hosts[].deployment`, `mail.detail[].mx[].port`, `.protocol`); `history` (`ct_source`, `source_change`); `rss`; «Closed enumerations»; «Numbers»; «Dates and times» | Explicit deployment status per certificate observation (issue #403): evidence host members `deployment` (`served`, `ct_only`, `not_probed`) and `observations` (per probed address: port 443, protocol `tls`, time, certificate presented, SHA-256); `cert` members `sha256`, `served`, `logged` (earliest SCT timestamp), `log` (log ID, entry index, log URL) and `fetched` (retrieval time); port 25 and protocol `smtp-starttls` of the SMTP greetings. Rating rules 0.2.0 (decision of Daniel Saeuberli, 14.12.2026; pipeline docs/adr/ADR-040.md): `posture.not_counted`. Change of the Certificate Transparency source marked per history point (`ct_source`, `source_change`; decision of Daniel Saeuberli, 14.12.2026) and in the RSS item. The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.14.0 |
| 2026-12-14 | `evidence` (`cert.sha256`, `cert.served`, `cert.logged`, `cert.log`) | Certificate records of ctlogs.dev only for certificates of hosts without a served certificate (decision of Daniel Saeuberli, 14.12.2026; pipeline docs/adr/ADR-039.md amendment 1, CTL-8, CTL-8a): for a served host with `src` `ctlogs` without certificate record, `sha256` is the SHA-256 of the presented certificate equal to the Certificate Transparency certificate by issuer organisation, serial number and validity (else `null`), `served` `false` also where `sha256` is `null` and every presented certificate differs, `logged` and `log` `null`; where the record holds only the precertificate, `sha256` from the equal presented certificate. Hosts with `deployment` `ct_only` or `not_probed` unchanged. Nullability of the members unchanged | normative | 2.15.0 |
| 2026-12-14 | «Measures per building block»; «Closed enumerations» (`m` in `entities/*.json` `layers`) | For `checks`, `n` is the number of assessed check results (pairs of rated host and listed check with status `pass`, `partial` or `fail`), not the number of hosts, and `v` = 100 × (pass + ½ × partial) / `n`, as `tlsmap public` (`public.block_value`, `public._share`) computes it; the text described a share of hosts (decision of Daniel Saeuberli, 14.12.2026: «fix inconsistencies») | clarification | 2.15.0 |
| 2026-12-14 | «Missing and unknown values» MV-5 (new); «Closed enumerations» (`no_data`) | A failed lookup or request is published as check status `n/a` with the reason in evidence `chk[4]` or mail `value`, prefix `not assessed: `; `fail`, `none` and `MTA-STS absent` state observations only (rating rules 0.3.0, decision of Daniel Saeuberli, 14.12.2026, pipeline docs/adr/ADR-041.md; issue #163, EXTERNAL_SERVICES DF-06, DF-07, DF-09, DF-11). `no_data` value `dns_error`; `not_resolving` restricted to names whose absence is established | normative (addition to a closed enumeration; semantics of `fail`) | 2.16.0 |
| 2026-12-14 | «Origin of country values» OC-1, OC-2 | Provider countries substantiated through the control chain (`substantiated_by = "group_sources"` in `config/stack.toml`; decision of Daniel Saeuberli, 14.12.2026, pipeline issue #381 criterion 3, variant C, pipeline docs/adr/ADR-041.md): `country_origin` `curated`, `country_sources` extended by the chain links, `country_checked` the latest retrieval date; dependency countries of listed providers are the curated country at publication | normative (semantics of `curated`; no schema change) | 2.16.0 |
| 2026-12-14 | «Files» (`manifest.json` new; `meta.json` `manifest`); «Provenance manifest» (new, MF-1 to MF-7); SER-1; «Numbers» NUM-3; DT-2; «Identifiers» ID-20, ID-22 (new); «Closed enumerations» | Provenance manifest (decision of Daniel Saeuberli, 14.12.2026, option A; BL-045, issue #165; pipeline docs/adr/ADR-042.md): `manifest.json` lists path, SHA-256 and size of every published file except itself and `meta.json`, with run identifier, source commit, versions and build time; `meta.json` member `manifest` `{"path", "sha256"}`; closed value `algorithm` `sha-256`; verification procedure of a consumer (MF-7). Informative: member order of `counts_all` and group `counts` in `providers.json` and `providers/<id>.json` fixed to the order of the levels (MF-6). The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.17.0 |
| 2026-12-15 | «Closed enumerations» (`no_data`) | New value `no_served_host` for an entity whose hosts are in use and rated but of which none served a certificate to the live probe (`posture.resources` `0`, `posture.not_counted` greater than `0`; rating rules 0.2.0, pipeline docs/adr/ADR-040.md). Such entities carried `not_assessed` from 2.14.0 to 2.17.0, which states that no check could be made; DNS, registry and network checks were made (decision of Daniel Saeuberli, 15.12.2026; pipeline docs/research/RES-NO-SERVED-HOST.md). `not_assessed` keeps its meaning for the remaining cases. A consumer that accepts only the values up to 2.17.0 sees a value outside the enumeration (contract violation, section «Closed enumerations»); the frontend of the public repository is updated together with this version | normative (addition to a closed enumeration) | 2.18.0 |
| 2026-12-15 | `evidence` (`deployment`, `observations`, `cert.served`); `entities` (`posture.not_counted`, `hosts[].deployment`, `shared_web`); «Closed enumerations» (`no_data`, `deployment`, `observations[].error_class`); «Numbers»; «Dates and times» | Decisions of Daniel Saeuberli, 15.12.2026 (pipeline docs/adr/ADR-043.md; docs/research/RES-NO-SERVED-HOST.md O-3, O-5, O-6): deployment status `unreachable` (no TCP connection to any address after all attempts) split from `ct_only`, whose definition («connected») the producer did not implement (it set `ct_only` after every failed attempt); `posture.not_counted.unreachable`; `no_data` values `probe_unreachable` (every rated host `unreachable`) and `shared_web` (website under the canton's domain); entity member `shared_web` with source and check date; observation members `connected`, `attempts`, `error_class`; `observations` described as one entry per attempted address, as produced since 2.14.0. Rating values are unchanged: `unreachable` hosts are left out like `ct_only` hosts (rating rules 0.3.0 unchanged). A consumer that accepts only the values up to 2.18.0 sees values outside the enumerations (contract violation); the frontend of the public repository is updated together with this version | normative (addition to closed enumerations; new members; clarification of `observations`) | 2.19.0 |
| 2026-12-17 | `infrastructure.json`, register `swiyu`; «Numbers» NUM-3; «Dates and times» DT-2 | Register member `history`: count history of the swiyu Trust Registry per environment (statements per kind that the registry returns as active, entries of the Non-Compliance and Protected Issuance Trust Lists, participants, verifiers, issuers), one point per date on which the counts changed, counts only (decision of Daniel Saeuberli, 17.12.2026). Register `checked` of kind `swiyu` stated as the date of the read whose data are published, since a daily read publishes only a changed content (pipeline workflow «swiyu Trust Registry daily»). A consumer that accepts only the members up to 2.19.0 ignores `history` (unknown members are ignored, pipeline docs/adr/ADR-024.md) | normative (addition); clarification of `checked` | 2.20.0 |
| 2026-12-17 | «Files» (`infrastructure.json` register `swiyu`; `swiyu_dids.json` and `swiyu/<id>.json` new); «swiyu statement validity» (new, SV-1 to SV-6); «Closed enumerations»; «Dates and times» DT-2; «Identifiers» ID-13, ID-23 (new) | swiyu Trust Registry extended (decision of Daniel Saeuberli, 17.12.2026, «implement all five»; pipeline issue #408): statements read with `filterActive=false`; validity per statement at the time of fetching from `nbf`, `exp` and the status list (Token Status List draft-20 as profiled by Swiss Profile VC 1.0); register `participants`, `unnamed`, `providers` and `verifiers` count only valid statements (before: every statement the registry returned by default; on 17.12.2026 production 16 participants instead of 8 in the data of 14.12.2026, because the registry content changed); new register members `fetched_at`, `envs.*.statements`, `other`, `non_compliance`, `protected_issuance`, `dids`, provider `flags` and `expires`; localised texts also in `it`; non-compliance and protected issuance trust lists; DID logs of the swiyu Base Registry for known DIDs (status `unknown` on any failure, never a deactivation); one detail file per DID with every statement and the DID log summary, and their index. Count history (2.20.0): the four statement counts are the valid statements (before: those returned with `filterActive=true`), and a daily reissue of a trust list with unchanged content is no change of the registry data. Signatures remain unverified (BL-056). The version number may need renumbering when merged together with another contract change of the same version | normative (addition; semantics of `participants`, `unnamed`, `providers`, `verifiers` and of the statement counts of `history` of register `swiyu`) | 2.21.0 |
| 2026-12-17 | «Files» (`swiyu_dids.json`; `swiyu_list/<env>-<list>.json` new); «swiyu list files» (new, SX-1 to SX-5); «Classification of published fields»; «Closed enumerations»; «Numbers»; «Dates and times» DT-2; «Identifiers» ID-24 (new) | swiyu views after the presentation of the open-source «Swiyu Trust Registry Explorer» (decision of Daniel Saeuberli, 17.12.2026): one file per environment and list (four statement kinds, two trust lists) with every statement as received (JWS Compact Serialization), the time window class and the status class apart (status evaluated also outside the time window), and the combined class of SV-3; JWS and name claims of identity trust statements that are not valid withheld (R-OOR-3); index `swiyu_dids.json` with name, lists and DID log summary per environment. The producer's stored registry data (`data/swiyu/trust_registry.json`) keep every statement as received; the daily reissue of a trust list (new JWS) is no change of the registry data. Register `swiyu` of `infrastructure.json` unchanged. Signatures remain unverified (BL-056). The version number may need renumbering when merged together with another contract change of the same version | normative (addition) | 2.22.0 |
| 2026-12-21 | «Versioning and consumers» (new, CV-1 to CV-5); «Files» (`schema/<version>/<name>.schema.json` new); `meta.json`; «Classification of published fields»; MV-2; «Closed enumerations» | Versioning and forward compatibility for every consumer and every file type (decision of Daniel Saeuberli, 21.12.2026, option A; issue #345, RES-INTEROP gap G-05): intended consumers (`app/` primarily, third parties with this document as reference, bulk exports on request); consumers read `meta.json` first and verify further files against `manifest.json`, no version member is added to the other files; the schemas are closed for the conformity of the producer, consumers ignore unknown members and do not reject a later MINOR or PATCH for them; adding a value to a closed enumeration is MINOR and a consumer treats an unknown value as unknown (before: «a contract violation», consumer behaviour not stated); the JSON Schemas are published under `/v2/data/schema/<version>/` with absolute `$id` (before: relative `$id`, not served) | normative (addition) | 2.23.0 |
| 2026-12-21 | `entities` (`parts[].office.via`, `office.via` of level `office`); «Closed enumerations» | Office named by its website domain in the Staatskalender der Schweizerischen Eidgenossenschaft (decision of Daniel Saeuberli, 14.12.2026, pipeline issue #314): new form of `via` `{"source": "staatskalender", "url", "checked", "stale"}` with attribution; department domains can include office website domains supplied only by the Staatskalender. Annex 1 RVOV stays the source of the office names. Concurrent contract changes on other branches may take the same number; renumber at merge | normative (addition) | 2.24.0 |
| 2026-12-21 | «Files» (`evidence`, `entities` `mail.detail[].mx[]`, `meta.json` `batches.*.probe`); «Post-quantum information» (new, PQ-1 to PQ-7); «Missing and unknown values» MV-2; «Closed enumerations» | Post-quantum measurements of pipeline `docs/PQC_SPECS.md`, proposals (1) to (5), published as information without effect on any value (decisions of Daniel Saeuberli of 14.12.2026 and 21.12.2026; issues #207 to #215): evidence host member `pqc` (acceptance of four hybrid and post-quantum groups per address, HelloRetryRequest, large ClientHello, HPKE identifiers of the Encrypted Client Hello configurations including `kdf_id` and `aead_id`, certificate cryptography inventory by OID); mail server member `pq`; batch member `pqc_caps`. Text of `docs/PQC_SPECS.md` section 9 (DC-1 to DC-5, DC-7) with these differences: each value object carries `alert` and `reason` (why a value is `untested`, among them `not_scheduled` for the quarterly test of three groups, OP-PQC-07); `large_hello` carries `tries`; `ech_kem` entries carry `suites` (OP-PQC-10); `quic` and `h3` (DC-6, HTTP/3, issue #217) are not added. Every snapshot before the first measured with this version has `pqc` and `pq` `null`. A consumer that accepts only the members up to 2.24.0 ignores them (unknown members are ignored, pipeline docs/adr/ADR-024.md). Written as 2.23.0 and renumbered at the merge after 2.24.0 | normative (addition) | 2.25.0 |
| 2026-12-21 | «Files» (`meta.json` `fallbacks`); «Fallbacks» (new, FB-1 to FB-4); `entities` (`identity.stale`, `office.via.stale`, `parts[].office.via.stale`); `providers.json`, `providers/<id>.json` (`operator.stale`, `ca_group.stale`); `infrastructure.json` (register `stale`, `usage.stale`); `uid/<digits>.json` (`stale`); `cthistory/<level>-<id>.json` (`queries[].stale`); `evidence` (host `stale`); «Closed enumerations»; «Numbers» NUM-3; «Dates and times» DT-2; JSON Schemas | Failure fallbacks disclosed and marked (decision of Daniel Saeuberli on pipeline issue #163, 14.12.2026, rules R1 to R4; pipeline docs/EXTERNAL_SERVICES.md section 9, DF-01 to DF-05, DF-08, DF-10, DF-12 to DF-16): `meta.json` lists every fallback of the snapshot with source, outcome, number of items and date of the data (the producer disclosed fallbacks in its private run record only, and that record was written after the public data); values taken from stored data after a failed request carry the date of those data; a value already taken from stored data in the preceding snapshot is not used again (the producer reused stored lists, registrar entries and Certificate Transparency results of any age). Values of the snapshot of 14.12.2026 unchanged; every new member `null`, `false` or absent there except `meta.json` `fallbacks` (two Certificate Transparency queries from the last snapshot). FB-3 states exception PX-11 (decision of Daniel Saeuberli, 22.12.2026: without a CCADB index the CA attribution continues from the curated registry). Written as 2.23.0 and renumbered at the merge after 2.24.0 and 2.25.0 | normative (addition) | 2.26.0 |
| 2026-12-21 | «Files» (`awards/<level>-<id>.json` and `provider_awards/<id>.json` new; `entities` member `awards`; `providers/<id>.json` member `awards`; `meta.json` member `awards`); «Award notices of simap.ch» (new, AW-1 to AW-7); «Closed enumerations»; «Dates and times» DT-2; «Identifiers» ID-25 (new) | Award notices of simap.ch (decision of Daniel Saeuberli, 14.12.2026, option B; pipeline issue #316): per entity the award notices of its procurement offices with an ICT main CPV code, per provider of the directory the notices naming it as winning vendor; organisation-level members only (awarding authority, winning vendor with UID, CPV code, dates, notice reference); notice of the API terms Ziff. 5 to be shown with every display; disclosure from 08:00 of the publication day; coverage limited to notices published under BöB Art. 48; no effect on ratings. A consumer that accepts only the members up to 2.26.0 ignores the new members (unknown members are ignored, pipeline docs/adr/ADR-024.md). «Closed enumerations»: `fallbacks[].source` gains `simap` and `staatskalender`, whose fallbacks the producer recorded but did not publish (sources added by 2.24.0 and by this version after the list of 2.26.0 was fixed). Written as 2.23.0 and renumbered at the merge after 2.24.0 to 2.26.0 | normative (addition) | 2.27.0 |
| 2026-12-22 | `providers.json`, `providers/<id>.json` (`democratic_control`), `entities` (`democratic_control`); «Sovereign democratic control» (new, DC-1 to DC-4); «Fallbacks» FB-1; «Closed enumerations»; «Dates and times» kind L | Sovereign democratic control per building block, information only (decisions of Daniel Saeuberli, 14.12.2026 and 22.12.2026, pipeline issue #411; specification `docs/DEMOCRATIC_CONTROL.md`): governance classification of the operator per provider (decision table DT-G) with control chain, public stake, sources, check date and re-check date; result per measured building block of an entity with the operators, their classification, the technical classification by measured network operation for `net.dns`, `net.hosting` and the MX of `ext.mail` with its scope, and the measured attribution; no other member changes (DC-3). «Fallbacks» FB-1 and «Closed enumerations»: `fallbacks[].source` gains `control`, the register entries of the curated operators read by the merge job with a time budget. Written as 2.25.0 and renumbered at the merge after 2.25.0 to 2.27.0 | normative (addition) | 2.28.0 |
| 2026-12-22 | «Files» (`procurement.json` new, PR-1 to PR-7; `providers.json` and `providers/<id>.json` `terms`, TM-1, TM-2; `governance.json` `kind`, `binding`, `status` `issued`); «Closed enumerations»; «Numbers» NUM-3; «Dates and times» DT-2; «Identifiers» ID-22, ID-26 (new) | Decisions of Daniel Saeuberli, 22.12.2026 (pipeline issues #407 and #412): observed requirements of public buyers quoted from notices of simap.ch, published only after approval, as complete fields, from 08:00 of the publication day and with the notice of the simap.ch API terms on every view (`procurement.json`); references to the published standard terms of providers with URL, SHA-256 of the retrieved text, retrieval date and clause reference per switch-cost category, marked as standard terms that the organisation's contract can deviate from (`terms`); type and «binding for whom» of each item of the governance list where a source is recorded, with three items added (framework agreement Digitale Verwaltung Schweiz, eCH standards, IKT-Minimalstandard). Written as 2.25.0 and renumbered at the merge after 2.25.0 to 2.28.0 | normative (addition) | 2.29.0 |
