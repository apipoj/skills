# Finite model and implementation mapping

The consequential promise is that a release accepted by metadata gates exposes one
coherent roster, version and invocation policy across source and payload surfaces.
A violation can ship an unreachable workflow, unintended activation policy,
missing helper or metadata from another release.

`checkSnapshot` evaluates universal relations directly over the captured checkout.
Its `sourceMap` maps each property ID to JSON pointers, implementation functions
and repository requirements; failures identify the offending source and a structural
witness. Diagnostics omit input text. `fingerprints` identifies every captured
UTF-8 input, including checker, schemas, generator and lockfile in a dirty worktree.

| Property group | Concrete domain and source mapping |
| --- | --- |
| INPUT, SCHEMA | `loadSnapshot`, `validateManifest`, `validateContract`; closed manifest schema, contract references and capture bounds |
| ROSTER, OWNERSHIP | Manifest commands, contract workflows, both locales and payloads; identities and source owners, all workflow pairs, missing/orphan entry points and empty skill directories |
| ALIAS, TARGET, AGENT | Compatibility aliases target core workflows; commands have exactly one valid target; agent files and frontmatter match the manifest |
| VERSION, RELEASE_DATE, EMBEDDED_MANIFEST | Ten independently editable version slots, all guide claims, changelog heading/date, complete embedded manifests |
| SKILL_IDENTITY, MIRROR | Names/descriptions match locale contracts; English source equals Claude source with CRLF normalization |
| ACTIVATION | Claude/native manual-only frontmatter; generated and optional English OpenAI metadata agree with the contract |
| RESPONSE, AUTONOMY | Runtime, English mirror and Codex prompts carry canonical response/autonomy text; reviewed budgets and continuation/checkpoint clauses match |
| DEPENDENCY, GENERATED | English helpers match both payloads; no stale Claude helpers; generator render functions map skills/policies/marketplace; runtime copies and Codex inventory match |
| ISOLATION | No Codex metadata in Claude skills, no legacy Codex plugin registration, the stop check as the only Claude hook, no Codex hook and provider-neutral runtime skills |
| NAMESPACE | Fixed public `spk` identity and isolated Claude marketplace target |
| ROUTER | Boundary-delimited router mentions, except the existing explicit exclusions `start`, `bala`, `sunzi`; a textual coverage floor |
| UPSTREAM_PIN, UPSTREAM_HASH | Reviewed base/selective pins, origin edges, promoted roster, excluded buckets, reference-index coverage and normalized SHA-256 hashes |
| CORPUS, GATE | SkillLab validator and workflow/provider/locale/kind coverage; new gate wired exactly once and release step names resolve |

Capture bounds: 20,000 entries, 64 MiB total, 4 MiB per file, path depth 24 and 128
workflows. Paths are canonical relative paths. Symlinks, including ancestors, and
non-regular files fail closed. Every entry under the explicit `ROOTS` is visited;
there is no random sampling or exploration cutoff success. Invalid JSON and
exceeded limits fail. Capture is read-only and assumes an unchanged checkout.
The root instruction fingerprint covers `CLAUDE.md`, the regular file targeted by
this checkout's `AGENTS.md` alias; the alias itself is outside the captured roots.

The policy reader accepts repository block YAML: top-level `policy:`, then exactly
two spaces and `allow_implicit_invocation: true` or `false`. An absent setting has
effective value true, matching the implicit-invocation default. Unsupported forms
of that key, duplicate settings and keys outside the policy block fail. This is a
declared syntax bound, not a general YAML parser or proof of every host's parser.

`versionAgreement` is the exact predicate used by the file checker and
`exploreVersionUpdates`. After the manifest selects its new version, each of ten
slots is either equal to that version or different. Any slot may be updated once,
in any order. Exploration visits all 2^10 = 1,024 states and counts all
10 × 2^9 = 5,120 one-slot update edges. Exactly one state may release: all slots
equal the manifest. Unequal strings share one equivalence class because the
implementation predicate only tests equality. This is safety, not progress;
scheduler fairness is unnecessary.

This abstraction proves the equality predicate rejects every partial-update state
at that bound. Tests mutate each actual artifact slot independently to check its
extraction mapping. It does not prove publication atomicity: concurrent edits and
deployment transactions are outside this model.

Tests enumerate deletion of every workflow's four entry points, inversion of
every workflow policy on three metadata surfaces and corruption of every copied
helper. They also check representative malformed, orphaned, unsafe and stale
inputs. Exhaustiveness applies only to those declared finite mutation families.
The coherent test fixture explicitly re-renders optional English metadata in
memory; it never repairs or exempts the live checkout's counterexample.

This does not enumerate all possible implicit invariants. It excludes runtime skill
behavior, semantic router reachability, host installation/dispatch, temporal
approval behavior, vulnerabilities, upstream authenticity and concurrent writes.
Existing reference-banner, secret, description, agent and other release gates
remain required. Their implementation correctness is not proved here. Schema and
generator render functions are trusted local dependencies; review changed hashes.
