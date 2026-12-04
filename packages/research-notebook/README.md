# OpenMath Research Notebook 0.1.0

Open, reusable source for the deployed research continuation service. It stores
source-bound exploratory evidence and durable checkpoints. It never executes a
model or uploaded code and has no operation for mathematical proof acceptance.

The tested core is `lib/research-notebook.ts`. Construct it with a D1-compatible
`db`, an R2-compatible `bucket`, an exact-source `loadProgramme(project)` and an
optional clock. Its public operations cover programme/state reads, bounded
immutable bundle reads, idempotent append and scoped token management. The
`lib/research-agent-protocol/` validator is byte-identical to the released agent
protocol and shares its MIT licence.

## Reuse

The `app/api/research/v1/` and `app/research-notebook/` directories are the actual
Vinext/Next route and interface sources used in the existing Atlas Site. They
expect the host's ChatGPT authentication helper, Cloudflare `DB` and `BUCKET`
bindings, React and the usual `@/` source alias. They are integration sources,
not a second independently configured website or a portable authentication stack.
`lib/research-notebook-server.ts` is the thin hosted adapter; replace it when
using a different authenticated host. Do not trust identity headers unless your
trusted gateway authenticates, supplies and protects them.

The two SQL files in `drizzle/` are additive notebook migrations from the deployed
service. Register these new tables and nullable columns using your host's normal
migration journal. Existing applied migrations must remain immutable. The core
uses transactions for receipts, admission, rate limits and branch-head changes.
It stores inert bundle bytes in object storage before committing public records.

Set the canonical atlas and notebook origins in the core when reusing the service.
The explicit project allowlist and `<project>-research` programme identity are
intentional source scopes. A submitted manifest cannot choose another source
host or grant authority. Preserve or deliberately review these contracts when
adding a project. Keep the host's editorial and administration tables separate.

## Authentication and public consent

Public programme state and consented bundles are readable without a token.
Authenticated participants may append exploration or mint a revocable 7- or
30-day project token. Only token hashes persist. Token creation/revocation uses
an authenticated same-origin session; bearer tokens never gain editor rights.
Branch-head advancement checks the actual authenticated owner and the exact
parent; another contributor's continuation is retained as its own branch.

Append needs `public_consent:true`. Usage publication requires the separate
`usage_public_consent:true` when numerical usage is present. No contributor name
or authenticated account identifier is inferred for public records. The initial
limits are 2 MiB per bundle, 50 checkpoints and 256 objects per upload, and thirty
new uploads per account per hour. The service returns old receipts for exact
retries and rejects conflicting idempotency keys.

`GET /api/research/v1` publishes actual capability limits. Other routes are:

- `GET /api/research/v1/state?project_id=...`
- `GET /api/research/v1/bundles/<bundle_sha256>`
- `POST /api/research/v1/checkpoints`
- Authenticated `GET` / `POST /api/research/v1/tokens`

The existing hosted MCP server maps four additional tools to this core:
programme, state, bundle and consented append. Its original editor tools and
permissions are preserved; source files containing unrelated management code
are deliberately outside this distribution. See `RESEARCH_NOTEBOOK.md` for
actual integration and authority details.

## Verify

From the Atlas repository, Node.js 24 and the repository's `esbuild` dependency
run the exact SQL against an in-memory SQLite database:

```sh
node packages/research-notebook/tests/run-research-notebook.mjs
```

The test adapter supplies D1 result envelopes and transactional batches; it does
not mock authorization outcomes or database constraints. Object storage is an
in-memory byte map. Fixtures are clearly fictional and are never uploaded to
the production notebook. Tests cover fresh state, persistence, corrupt sources,
consent, revocation, exact idempotency, simultaneous siblings, scope isolation,
branch takeover, rate limits and separate historical-source checkpoints.

The code and tests are MIT-licensed. Mathematical texts and contributor artifacts
retain their original terms. The software licence grants no production identity,
hosting access, account permissions or mathematical endorsement.
