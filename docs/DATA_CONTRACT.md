# Public data for the web app (schema 2, version 2.5.0)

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
  `versions` (docs/adr/ADR-024.md) shall carry `contract`, `rating` and
  `pipeline`, each a string MAJOR.MINOR.PATCH (Semantic Versioning 2.0.0):
  the version of this contract (first line of this file), of the rating
  rules (`rating_version` of `config/settings.toml`) and of the pipeline
  (`pyproject.toml`). `schema` shall equal the MAJOR of `contract`. A consumer
  shall not render data of a contract MAJOR it does not support, shall take the
  MAJOR from `schema` where `versions.contract` is absent or malformed, and
  shall render an unknown MINOR or PATCH of a supported MAJOR and ignore
  members it does not know.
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

`uids.json`
: `{"schema": 2, "uids": ["105956490", …]}`: the UIDs (digits only) that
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
  A point: `{"month": "YYYY-MM", "run": "YYYY-MM-DD", "overall", "categories": {ownership, sovereignty, security, privacy}, "light", "knockouts", "mail", "hosts", "checks"}`,
  `hosts` the number of rated hosts, `checks` `{check: 0–100}` the share per
  check (pass 1, partial ½, over the assessed hosts; missing where no host
  was assessed); both from the run's `results.json.gz`, `null`/`{}` where it
  is missing,
  values 0–100 with one decimal or `null`. Read from the dated run folders of
  the pipeline (`output/YYYY-MM-DD/entities.csv`); within a month the latest
  run that contains the entity counts. `predecessors`: municipalities merged
  into this one (BFS register of municipalities, `data/municipalities/mutations.json`
  in the pipeline repository), each with its own series up to the merge;
  `merged` is the date of the merge. Every entity of `index.json` has a file,
  also with no point yet.

`providers.json`
: the provider directory for the view «Abhängigkeiten»:
  `{"schema": 2, "functions": {function: {"model", "swap"}}, "rows": [row, …]}`.
  `function` is one of `mail`, `send`, `saas`, `idp`, `cloud`, `ca`, `dns`.
  A row: `{"id", "name", "country", "operator", "parent", "parent_country", "parent_source", "kind",
  "counts": {level: {function: n_entities}}, "hosts": {level: {function: n_hosts}}}`.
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
  from GLEIF with the link to its record, else `null`. `hosts` only for `cloud` and `ca`. Rows sorted by the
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

`providers/<id>.json`
: one provider: the row above plus `"entities": {function: [key, …]}`, the
  entities of all levels that depend on it for that function.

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
  "src"}]` with names and descriptions per language `de`, `fr`, `rm`, `en`),
  `{"kind", "source", "rules",
  "issued", "sequence", "next_update", "providers": [{"name", "uid",
  "trade_names", "services": [{"name", "kind", "for", "since"}], "withdrawn"}]}`;
  `uid` is `null` where the register gives none;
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

`evidence/<level>-<id>.json`
: the evidence behind the values of one entity, loaded only when a host is
  opened: `{"schema": 2, "key", "hosts": {host: {"at", "ips", "cert",
  "chk"}}}`, only for hosts listed in its entity file. `at` the time of the
  first live measurement (UTC), `null` where no address of the host was
  measured live, `ips` `[[ip, asn, as_name, country], …]`,
  `cert` `{"src", "id", "iss", "org", "val", "exp"}` or `null`,
  `chk` `[[check, status, value, method, detail], …]` with `method` how the
  value was obtained (e.g. `dns-ns-asn`, `rdap`, `tls`) and `detail` the zone,
  register entry or URL it refers to. `value` is a string, except for
  `own.ct` after a live measurement (an integer: the smallest number of SCTs
  over the addresses that served a certificate) and `own.dnssec` (a boolean:
  whether the host's zone is DNSSEC-signed); it is not `null`.
  `cert`: `src` (closed enumeration) is the Certificate Transparency source of
  the certificate, `crtsh` or `certspotter`, with `id` its identifier there and
  `exp` its expiry; `src` is `""` where no certificate of the host was found in
  Certificate Transparency (a host from the host list of critical services,
  `data/hosts_ch.csv`), and then `id` and `exp` are `""`. `iss`, `org` and
  `val` are those of the certificate served at the live measurement where an
  address served one, else those of the certificate found in Certificate
  Transparency; `val` is `unknown` where neither gives the validation level.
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

`rss/<level>-<id>.xml`
: RSS 2.0 feed of one entity, one item per month (newest first): value,
  change to the previous month, categories, mail; link to the report page
  `#/org/<key>/bericht?m=YYYY-MM` under `[public] site` of
  `config/settings.toml`. German only. The key in the links and the file
  name in `atom:link href` are percent-encoded (RFC 3986 section 2.1).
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
  pass/partial/fail/assessed, `resources`, `knockouts`, `distribution`);
  `lights` `{"overall", "ownership", "sovereignty", "security", "privacy"}`
  the traffic-light colour of each value (`green` from `cfg.green`, `yellow`
  from `cfg.yellow`, else `red`; `none` for a `null` value), `{}` without
  rated resources; `distribution` `{"green", "yellow", "red", "none"}` the
  number of rated resources per colour of their `overall`, `{}` without
  rated resources;
  `mail` (`overall`, `checks`, `domains`, `detail` per domain
  `{"domain", "overall", "checks"}` with `overall` the mail value of the
  domain (0–100 or `null`); each detail
  check `{"check", "status", "value", "src"}`, `value` a string, `src` the DNS query the value
  was read from, `null` for `mail.starttls`);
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
  `ct_stale` (true when Certificate Transparency failed for at least one
  domain and its hosts and certificates come from the previous snapshot;
  DNS, network and live checks are current);
  `carried_from` (`YYYY-MM-DD` or `null`: set only when the snapshot was
  merged with the override of docs/adr/ADR-020.md and this entity's batch
  was missing; all values of the entity are those of the snapshot of that
  date, not of this snapshot);
  `hosts` (`host`, `overall`, `cats`, `status`, `critical`, `knockout`,
  `unreachable`); `cats` the four category values of the host in the order
  ownership, sovereignty, security, privacy (0–100 or `null`).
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
  `{"title", "url", "checked"}`; else `null`; a host counts for the longest matching domain;
  `overall` is the mean of its rated hosts, `null` without one; `key` the
  key of the office entity (`office:<department>-<abbr>`) where there is one.
  Office entities (level `office`) carry `parent` (key of the department)
  and `office` (the unit as in `parts`); `canton` is null.

`contributions.json` (specified, not implemented)
: status and integration of community contributions as specified in
  docs/PRODUCT.md section 15: per contribution `id`, `kind`, `entity`,
  `status`, `history`, `reason`, `run` and `effect`. `tlsmap public` does not
  write the file, and `output/public/v2/` does not contain it; a consumer
  shall not expect it. Content, source, contact address and review notes of a
  contribution are never published.

## Classification of published fields

Basis: `docs/adr/ADR-005.md` (R1 to R3) and `docs/adr/ADR-026.md`, section 4.

* **R1** (data from public sources and observations every conforming client receives in a standard connection to a service the organisation offers to the public, ADR-026 section 3 item 1) is published.
* **R2** (results beyond public-source data: probes of administration or remote-access protocols such as SSH on port 22 or IKE on UDP 500 or 4500, and any recorded observation that names the vendor, product or version of software or of an appliance, ADR-026 section 3 items 2 and 3) shall not be published, apart from the critical actions of ADR-026 section 3 item 4.

The classification of each member is recorded in the JSON Schema of its file type (`docs/schema/`): a property whose schema carries `"x-origin": "R2"` is R2; every other property is R1. Every object schema is closed (`additionalProperties`, `patternProperties` or `unevaluatedProperties`), so a member without a classification fails validation. On 08.12.2026 no property is R2: every field published on 07.12.2026 is R1 (ADR-026 section 3 items 1 and 7). The measurements of BL-101 (SSH) and BL-102 (IKEv2) shall be classified R2 when they are added.

`tlsmap public` removes every R2 member from the files of `output/public/v2/` after writing them (`src/tlsmap/disclosure.py`); `tests/test_disclosure.py` fails if an R2 member appears in `output/public/v2/` or if an object schema is open. The error texts of the STARTTLS probe, which can contain reply text of the mail server, are not published: `mail.starttls` carries only the TLS versions (verified 08.12.2026, BL-014). The files of the former map (`output/latest/resources/`, `map.json`, `hosts.json`, `search.json`) are outside this contract; they contain the same R1 measurements.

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

## Measures per building block

The measure `m` of a block in `entities/*.json` (`layers`) takes the values
of section «Closed enumerations»; `config/model.toml` declares the measure per
block (`checks`, `mail`, `deps`, `none`), and `tlsmap public` emits a `deps`
block as `ch_share` (share of Swiss providers) or `count` (number of
applications, no value). Defined in `config/model.toml`: `checks` = share of hosts meeting the listed
Trust & Sovereignty Posture checks (pass 1, partial ½); `mail` = the mail value of
the entity as rated (docs/RATING.md, Mail: weighted checks per domain, mean of
the domains; decision 24.11.2026, before that the unweighted share of checks); `deps` = share of Swiss providers among the
dependencies found; `none` = not measured yet. Every block carries `v`,
`m` and `n`, with `n` the number of objects the value rests on (hosts for
`checks`, mail domains for `mail`, providers or hosts for `ch_share`,
applications for `count`); for `none`, `v` is `null` and `n` is `0`.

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

The text values `canton`, `uid`, `uid_name`, `sector`, `subsector` and
`place` of `entities/*.json` and the corresponding cells of `index.json`
shall not be the empty string; a missing value is `null`.

A score of `0` is a measured value (no check met, or a knock-out); it shall
not represent a missing value. The check status `n/a` combines not
applicable, not measured, unknown and error; the reason is stated in the
check's `value` or `detail` where known. Separating these four in the status
enumeration is an open proposal (BL-031 evidence, issue #151) and would be a
change of the enumeration under docs/adr/ADR-008.md.

**MV-3 (lists of operators and networks).** A check value that lists
networks or operators uses entries `name (CC)` separated by `, `, with `CC`
an ISO 3166-1 alpha-2 code. An entry whose name is unknown is written `(CC)`
without a leading blank; an entry with neither name nor country is left out;
an unknown country is left out with its parentheses. The strings ` (??)`,
` ()` and an entry starting with a blank followed by `(` shall not occur in
published values. Implemented by `clean_value` in `src/tlsmap/public.py`;
the rating is computed from the unpublished value before this step.

## Closed enumerations

Each enumeration is closed: `tlsmap public` shall emit no other value, and a
value outside it in a consumer's input is a contract violation. Machine
values are kept as emitted (they are identifiers, not text).

| Field | Values | Meaning |
| --- | --- | --- |
| `no_data` (entities) | `no_domain` | no domain known for the entity |
| | `shared` | only domains shared with the canton or other municipalities |
| | `ct_error` | the Certificate Transparency query failed for every domain |
| | `no_certs` | no current certificate in Certificate Transparency |
| | `not_resolving` | certificates exist, but no name resolves in DNS |
| | `not_assessed` | names in use, but no check could be made |
| | `null` | the entity has a value (`posture.overall` not `null`) |
| Check status (evidence `chk[1]`, mail detail `status`) | `pass`, `partial`, `fail`, `n/a` | docs/RATING.md |
| Check status letter (`hosts[].status`, one per check in `meta.json` `check_order`) | `p`, `h`, `f`, `-` | pass, partial, fail, n/a |
| Service cell `status` (`services[].cells.*`) | `pass`, `partial`, `fail`, `null` | `null`: the shown host has no assessable result |
| `m` in `overview.json` cells | `share`, `count`, `none` | `share`: object-weighted share 0–100; `count`: number of objects, `v` `null`; `none`: not measured, `v` `null` |
| `m` in `entities/*.json` `layers` | `checks`, `mail`, `ch_share`, `count`, `none` | `checks`: share of hosts meeting the block's checks; `mail`: mail value of the entity; `ch_share`: share of Swiss providers among the dependencies found; `count`: number of applications, `v` `null`; `none`: not measured, `v` `null`, `n` `0` |
| `part` in `dependencies.via` | `mail`, `send`, `saas`, `idp`, `idp_hint` | section «Dependencies» |
| `kind` of a proof in `dependencies.via[].ev` | `mx`, `spf`, `txt`, `dkim`, `cname`, `redirect`, `path`, `csp` | section «Dependencies» |
| evidence `cert.src` | `crtsh`, `certspotter`, `""` | `""`: no certificate of the host in Certificate Transparency |
| `usage.unit` (`infrastructure.json`) | `participants`, `entries`, `holders` | entry `infrastructure.json` |
| register service `kind` (`infrastructure.json`) | `certificates`, `remote_qscd`, `timestamp`, `delivery`, `vlei`, `swiyu` | entry `infrastructure.json` |

The two `m` enumerations are distinct: an overview cell aggregates entities
and states only whether `v` is a share, a count or absent.

Conformity: `tests/test_contract_values.py` checks the published output
against MV-3 and this table. The JSON Schemas in `docs/schema/` (one per file
type, draft 2020-12, identical in both repositories) are the machine-readable
form of this document; `tools/check_repo.py` (`check_schemas`) validates every
published file against them (BL-032). Where this document and a schema differ,
this document prevails and the schema is corrected.

## Encoding, syntax and media types

This section is normative (BL-083 gap G-01, issue #340; evidence
`docs/research/RES-INTEROP.md`). «Shall» states a requirement on
`tlsmap public` (the producer) unless a consumer is named.

**SER-1 (JSON text).** Every file `*.json` of `output/public/v2/` shall be a
JSON text as defined by RFC 8259 (STD 90, December 2017), encoded in UTF-8
(RFC 3629, STD 63) without a byte order mark (RFC 8259 section 8.1). Member
names within an object are unique (RFC 8259 section 4). Formatting is not
part of this contract: files are written compact or indented, without a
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
| Constant, identifier | `schema` where present (2); `infrastructure.json`: register `sequence` (sequence number of the Trusted List) | integer | none | as stated, or as published by the register |
| Count | every other number field (below) | integer | number of the objects the field's entry names, ≥ 0 | exact |

Count fields: `entities`: `posture.checks.*.*`, `posture.resources`,
`posture.knockouts`, `posture.distribution.*`, `mail.checks.*.*`,
`mail.domains`, `layers.*.*.n`, the counts in `dependencies` (`mail`,
`cloud`, `apps`) and `stack` (`host`, `ca`, `root`), `services[].hosts`,
`services[].cells.*.count.*`, `uses[].service_hosts`, `uses[].counts.*`,
`uses[].evidence[].n`, `parts[].hosts`, `parts[].knockouts`,
`plan.items[].hosts`; `evidence`: the `value` of `own.ct` (number of SCTs);
`history`: `hosts`, `knockouts`; `overview.json`: `entities`, `rated`,
`objects`, `lights.*`; `benchmarks.json`: `group`, `n`; `meta.json`:
`counts.*`; `providers.json` and `providers/<id>.json`: `counts.*.*`,
`hosts.*.*`; `infrastructure.json`: `hosts`, `host_roles.*`, `checks.*.*`,
`rests_on.*[].hosts`, `users.*`, `alternatives[].users.*`, in `usage`
`summary.*`, `tiles[].n` and the numbers of `tiles[].detail` (`cantons.*`,
`message_types`, `counts.*`, `publishers[].n`, `domains[][1]`, `oor`),
`envs.*.participants`, `envs.*.unnamed`, `verifiers[].statements`, register
`providers[].withdrawn`.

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
| I (instant, UTC) | a point in time in UTC | `meta.json`: `built` (time of the build), `data_generated` (`generated` of the snapshot: start of the latest merged run); `evidence`: `at` (first live measurement), `cert.exp`, `served[].exp` (`notAfter` of the certificate, which X.509 encodes in UTC, RFC 5280 section 4.1.2.5; as reported by the Certificate Transparency source or read from the served certificate) |
| U (UTC date of the producer's clock) | the calendar date in UTC on which the producer recorded it | `history`: `points[].run` (start date of the run, name of its folder `output/YYYY-MM-DD/`), `points[].month` (month of `run`); `meta.json`: `months[]`, the dates of `run.override.carried_from`; `entities`: `carried_from`, `identity.fetched`, `identity.vlei.fetched`, `uses[].fetched`, `office.via.checked`, `parts[].office.via.checked`; `uid/<digits>.json`: `checked`; `providers.json`, `providers/<id>.json`: `operator.fetched`; `infrastructure.json`: `usage.fetched`, register `checked` of kinds `vlei` and `swiyu`, service `since` of kind `swiyu` (the statement's `iat`, seconds since 1970-01-01T00:00:00Z, RFC 7519 section 2, converted to the UTC date) |
| C (date part copied from a source) | the first ten characters of a date-time published by the source, not converted to UTC; the date is the one in the source's offset | `entities`: `identity.next_renewal` (GLEIF `nextRenewalDate`), `identity.vlei.issued`, `identity.vlei.oor[].since` (vLEI index `issuedAt`); `infrastructure.json`: holder `since` and `oor[].since` of `usage` kind `vlei` (`issuedAt`), service `since` of register kind `vlei` (GLEIF `qualificationDate`), register `issued`, `next_update` and service `since` of kind `zertes` (Trusted List `ListIssueDateTime`, `NextUpdate`, `StatusStartingTime`) |
| L (civil date without time zone) | a date recorded by a person or by a legal source; a calendar day, not an instant | `meta.json`: `sources.checked`; `governance.json`: `checked`; `infrastructure.json`: implementation `checked` and `classified`, `control[].checked`, register `checked`, `issued` and service `since` of kind `delivery`; `providers.json`: `functions.*.checked`; `entities`: `office.version`, `parts[].office.version` (date of applicability of the consolidated RVOV version, Fedlex); `history`: `predecessors[].merged` (date of the mutation in the BFS register of municipalities) |

`uid/<digits>.json` `roles[].services[].since` has the class of the
register it is taken from (C for `zertes`, L for `delivery`). Where a field
of class C is copied from a source that states UTC, its date is a UTC date;
the offsets the sources use are not verified by the producer.
A date field not listed in DT-2 is a contract violation; a new date field
shall be added here with its format and class.

Conformity: `tests/test_numbers_dates.py` checks the rounding rule at
boundary values and checks every file of `output/public/v2/` against SER-1,
SER-2, SER-4, SER-6, NUM-3 and DT-1.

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
