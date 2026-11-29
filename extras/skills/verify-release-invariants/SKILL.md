---
name: verify-release-invariants
description: Exhaustively check the bounded SPK release file graph and version-update model, retain real violations, and reproduce a controlled counterexample offline.
---

# Verify release invariants

Run from the repository root. This optional local verifier is outside the default
workflow roster. It grants no product repair, Git write or network access. The
host's `.agents/` directory was read-only when this skill was created.

Prerequisites: installed lockfile dependencies and Node 20+. Reviewed tools were
Node v24.22.1, npm 11.21.1, AJV 8.20.0 and Jest 30.5.2. No solver or new dependency
is required. Preserve existing gates, scanners and coverage thresholds.

Rerun:

```bash
npm run verify:invariants
```

For full evidence, including per-file SHA-256 fingerprints, run
`node scripts/verify-invariants.cjs --json`. Exit 0 means every evaluated property
passed; exit 1 means a counterexample or incomplete capture; exit 2 means invalid CLI
arguments. `complete=true` means finite evaluation finished, including when its
verdict is FAIL. `complete=false` never establishes the requested property.

Read [the model and source mapping](checks/model.md) and [the measured receipt](checks/receipt.md).
The executable model is `scripts/verify-invariants.cjs`; regression and mutation
checks are `tests/verify-invariants.test.js`. Run them with
`npm test -- --runInBand tests/verify-invariants.test.js`.

To reproduce the failure control without changing product files:

1. Capture the live baseline JSON and exit status. Retain genuine violations.
2. Allocate a disposable directory inside the approved workspace. Copy only the
   checker's exported `ROOTS` into it, preserving relative paths. Do not copy
   `node_modules`, Git metadata, secrets, or `ai_context`.
3. In that copy, change only `package.json`'s top-level version to `0.0.0`.
   Import `verifyInvariants` from the original checker and call it with the copy's
   root. Require a VERSION witness at `package.json#/version`; compare against the
   baseline's existing witnesses. This changes an actual release artifact,
   rather than an assertion in a separate model.
4. Save the report outside the disposable directory. Remove only that directory.
   Rerun the original checker and require identical input fingerprints and witnesses
   to the baseline. A baseline failure must remain a failure.

Before claiming release readiness, run `npm test` and every configured release step.
Honor explicit offline instructions by omitting only `verify:security`/`npm audit`
and reporting it NOT_RUN. Run later local steps individually when a preceding step
fails; do not rewrite the release command to skip that failure.

Review the mapping again whenever a covered function, schema, source path, generator
copy rule, invocation default, version format, upstream pin or release command
changes. Compare input fingerprints with the reviewed receipt. Concurrent edits
invalidate a capture; repeat against an unchanged checkout.
