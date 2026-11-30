# Research continuation runtime and notebook

This is software infrastructure for bounded contributions to an accumulating
research programme. It does not change mathematical statements, fixed editions,
permanent IDs, proof judgments, source rights or project-manager permissions.

## Components

- `packages/research-agent/`: provider-neutral Node.js CLI, stdio MCP bridge,
  explicit trusted-command JSONL adapter, byte-addressed local journal, budget
  ledger, portable bundle and opt-in notebook synchronization.
- `public/agents/research-agent/<version>/`: immutable code, ZIP, licence and
  SHA-256 manifest. `scripts/package-research-agent.py` prepares a new version
  and refuses to replace a published directory. The public tests verify parity
  with the reviewed source. Runtime code is separate from personal skill installs.
- `public/collaboration/releases/<release>/`: immutable source-context snapshots
  and byte-identical copies of selected published TeX. Contexts preserve known
  cases, precise source scope and full-source retrieval pointers. The software
  licence does not relicense these mathematical sources.
- `content/research-programmes.json`: exact programme manifest hashes and current
  shared-service availability. The normal build validates the current source
  projection and emits per-project discovery aliases and a global directory.
- The existing public Atlas Site hosts `/api/research/v1/` and
  `/research-notebook`. Its additive D1 notebook tables and routes are isolated
  from editorial tables and existing publication authority. Sites continues to
  supply authentication; contributor grants are notebook-only.

## Research and source identity

No task ID is required. A stable programme may have many source focuses and
continuation branches. Original permanent IDs remain source identities; a
research run is not a new theorem. Every context pins project, programme,
edition, exact source byte hashes and an aggregate source-support digest.

For a new mathematical source or presentation revision, run the ordinary build
up to the reported stale-context gate, inspect its source inventories, then run:

```
node scripts/freeze-research-programmes.mjs YYYY-MM-DD-research-context-rN
```

Review the changed contexts, omissions and copied source bytes. This creates a
new immutable context directory and registry pointer. Do not edit old packs or
silently transfer old review evidence. Additional source obligations remain
visible when the starter pack omits a required proof dependency.

## Write and review authority

Public reads need no notebook credential. A signed-in contributor can mint a
project-scoped, expiring and revocable notebook token; it never grants editor or
management rights. Store only its hash server-side. A public write requires
explicit artifact-sharing consent; usage sharing is separately optional.

The service validates supported schema, bounded size, full evidence bytes,
source support, parent ancestry and idempotency. Upload acceptance means the
record was stored. `mathematical_authority` remains `exploration_only`. Review
requests and discussion use the existing GitHub Issues board; publication uses
the existing exact-revision project process.

Concurrent same-parent continuations remain branches. A retried request returns
its original durable receipt. Local shared-state pointers move only after that
receipt validates. Source mismatch, missing evidence or conflicting idempotency
keys are errors, not occasions to rewrite an earlier record.

## Budget boundaries

The local command runner controls its dispatches and wall time. It does not know
all model calls or charges hidden inside an external client. Token totals are
provider-reported, estimated or unavailable; cached input and reasoning output
are subsets. Interactive MCP clients retain control of their own model budget.
No advertised monetary ceiling is supplied by v0.1.1.

Artifacts are saved incrementally. Both regular and emergency checkpoints use
zero model calls. Emergency state states what was last completed and what was
interrupted. It cannot recover bytes that the model never emitted.

## Release and verification

Run focused runtime, notebook and page tests, then the existing build, content,
frozen-release and append-only-history gates. Preserve the actual main head and
reconcile concurrent mathematics before the normal GitHub publication. The
hosted notebook is separately built, tested and published using its existing
Sites identity and unchanged audience. Never copy private hosting bindings or
credentials into the public agent package.

Meaningful checks include fresh-client continuation of earlier artifact bytes,
corrupt/stale-source rejection, stop and time ceilings, emergency checkpoint,
unknown token accounting, idempotent retry, simultaneous siblings, revoked or
wrong-project credentials, consent omission and refusal of self-accepted proofs.
Deterministic fixtures test software behavior, not the mathematics or a second
model provider. Record a real research handoff separately with its exact sources,
actual model provenance and substantive limitations. Never populate production
with synthetic runs or fabricated progress.

## Runtime 0.1.1 continuation correction

The current runtime derives each notebook append expectation from the validated
exported checkpoint parent. This also handles usage redaction, which can rehash
the exported ancestry, and a fresh participant who has no local sync receipt.
An explicit mismatched parent is rejected before any upload. Retrying identical
bytes preserves the idempotency key and recovers the same durable receipt.

The 0.1.0 archive remains immutable. New entry points use 0.1.1; existing local
workspaces and portable bundles retain their v1 wire format and exact evidence.
The notebook integration gate covers sequential uploads, a fresh resumed client,
a lost response after server commit, and the preserved actual Bedford–Taylor
A/B bundles through the real SQL core. These software checks confer no
mathematical acceptance.
