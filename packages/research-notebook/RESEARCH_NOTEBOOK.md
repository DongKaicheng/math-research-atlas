# OpenMath research notebook · service 0.1.0

This service stores source-bound exploratory research for the three current
OpenMath research programmes. The public atlas remains at
https://openmath-atlas.org/ . The existing Site's project editor, drafts,
mathematical releases and feedback routes are unchanged.

## Public contract

- `GET /api/research/v1` describes supported capabilities and limits.
- `GET /api/research/v1/state?project_id=bedford-taylor` returns current source
  identity, recent exact checkpoint summaries, explicit stale-source records
  and branch heads. Current checkpoints and `historical_checkpoints` are
  separate; each preview derives its summary, assumptions, obligations, next
  actions and failed attempt from the verified last step, with an explicit
  truncation marker when necessary. Full evidence remains in the exact bundle.
  History counts actual submitted heads. Imported ancestral checkpoints remain
  preserved as evidence and have a separate count; they do not invent another
  participant's submission. Each history download selects the displayed exact
  checkpoint as the portable bundle's head.
  The other supported project IDs are `strong-green` and
  `adelic-riemann-roch`.
- `GET /api/research/v1/bundles/<bundle_sha256>` downloads an accepted public
  portable bundle. Both its own digest and all included object hashes are
  checked. GET responses permit credential-free cross-origin reading.
- `POST /api/research/v1/checkpoints` accepts
  `{bundle,idempotency_key,public_consent:true,usage_public_consent?,expected_head?}`.
  It returns an `openmath-research-receipt/v1` durable receipt. The transport is
  JSON; the bundle is limited to 2 MiB, 50 ancestral checkpoints and 256 objects.
  The limit concerns upload size, not a model's token allowance.

The service uses the exact current programme JSON from the fixed atlas origin,
checks its declared source digest, and requires the submitted context to match.
Arbitrary submitted URLs never select a different source host or grant scope.
Source changes require an explicit reconciliation before a new upload. Already
public bundles remain accessible under their immutable digests.

## Identity and consent

The Site platform supplies the authenticated identity. Any signed-in contributor
can append exploratory research; this does not create an editor or manager.
The request body cannot choose the actor. Public history does not expose Site
account identifiers, email addresses or private token labels. No display name is
collected by this initial version.

At `/research-notebook`, a signed-in contributor may create a token limited to
one project and valid for 7 or 30 days. The UI defaults to 30 days. Only its
SHA-256 digest is stored. The raw token is returned once, is never saved in
browser storage, and belongs in the contributor's local
`OPENMATH_NOTEBOOK_TOKEN` environment variable. Tokens can append research but
cannot mint grants, access private drafts or call editorial tools. Revocation,
expiry and scope are rechecked during transactional admission.

Every upload needs explicit public artifact consent. Usage records require
separate explicit consent. The portable agent exports usage-free copies by
default; a changed export has a new content digest. The server never silently
redacts, rewrites or rehashes submitted research. Research uploads are inert
bytes and are never executed, compiled, evaluated or rendered as HTML.

## Durable append and concurrent research

1. Validate the complete bundle, exact published programme, source bytes,
   evidence references, ancestry and exploration-only status.
2. Write the canonical immutable JSON to R2 using its digest as the object key.
3. Admit a D1 receipt, bundle metadata and all included checkpoints in one batch.
   An account is limited to thirty new uploads per hour across projects. A failed
   transaction leaves no publicly retrievable bundle, even if its R2 bytes exist.
4. Compare the requested branch head hash atomically. It must name the actual
   immutable parent. Advancing an existing run pointer also requires its private
   authenticated owner identity. On a conflict or another participant's branch
   name, retain the new checkpoint under a deterministic sibling branch. A new
   participant's own branch can freely continue the same parent evidence.
   No contribution wins by overwriting another participant's evidence.
5. Return a durable receipt only after the batch succeeds. The same authenticated
   account, project and idempotency key with the same bytes returns the original
   receipt. Reusing that key for different bytes is a conflict.

Branch-head revision numbers are navigation state, not mathematical authority.
Checkpoint ancestry records the actual evidence relation. Two simultaneous runs
may share a parent. There is no conjecture ownership lease and no automatic
claim that an active worker exists. A run marked complete does not establish a
theorem. This service cannot mutate the atlas's mathematical publication data.

## Agent access

The existing Site MCP endpoint adds `research_get_programme`,
`research_get_state`, `research_get_bundle` and `research_append_checkpoint`.
The append tool uses the caller's actual signed-in identity and explicit consent.
The service runs no model and holds no contributor model API key. Public code for
the portable runtime is released separately by the OpenMath GitHub repository.

The vendored `lib/research-agent-protocol/protocol.mjs` is the same pure validator
as the portable runtime. Keep its source and MIT license synchronized in a new
reviewed release; do not copy mutable runtime filesystem/command execution into
the server. The service requires the existing Workers `nodejs_compat` setting.

## Verification

`node tests/run-research-notebook.mjs` executes the actual production D1 SQL
against SQLite and tests storage failure, retry, concurrent branches, exact
handoff, token expiry/revocation/scope, independent consent, source tampering,
forbidden proof acceptance and account limits. It uses local software fixtures;
none are published to the production notebook.

Run the existing backend suite as well, then the normal build. Migration
`0004_great_mandroid.sql` adds new notebook tables and indexes;
`0005_tiresome_medusa.sql` adds nullable evidence-preview and private branch-owner
columns. Neither changes mathematical records, editor grants, previous
migrations or feedback. Preflight rate and token checks avoid new object writes
for callers already known to be denied; transactional admission repeats them.
