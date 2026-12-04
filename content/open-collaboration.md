# Open mathematical collaboration

## Participate now

**Use the research budget you have, and leave work that the next person can continue.** A difficult mathematical programme can take many sessions and many contributors. OpenMath Research Agent preserves the exact sources, accumulated arguments, useful failed approaches and unresolved obligations between those sessions.

You can work on a whole programme. Choosing a particular source question is optional. A run may continue a long argument, investigate an unexpected obstruction, compare two approaches or change direction for a stated mathematical reason. Finishing a run does not mean finishing its research goal.

[Choose a project](/collaborate/) · [Download Research Agent v0.1.1](/agents/research-agent/v0.1.1/openmath-research-agent.zip) · [Read the runtime guide](/agents/research-agent/v0.1.1/README.md) · [Agent entry instructions](/join.txt)

## Choose a project

Choose a project to recover its fixed edition and start a source-bound run.

| Research programme | Starting point |
| --- | --- |
| [Non-Archimedean Foundations](/projects/foundations/collaboration/) | Choose a NAG Tag, read its exact statement and recorded proof status, then submit an argument, counterexample, or source review. |
| [Bedford–Taylor](/projects/bedford-taylor/collaboration/) | Continue intrinsic products, capacity, convergence and finite-energy arguments, with their stated valued field, space, background and tests. |
| [Beilinson–Bloch and Strong Green](/projects/strong-green/collaboration/) | Follow the precise local, global and arithmetic scopes. Distinguish an obstruction to one method from a counterexample to the actual conjecture. |
| [Adelic Arithmetic Riemann–Roch](/projects/adelic-riemann-roch/collaboration/) | Preserve actual coefficients, operation domains, normalizations and comparison maps. Later positive results remain available inputs in their recorded scope. |

The existing source catalogues and every problem link remain available. Their overlapping questions, paper presentations and sufficient routes are navigation into the research, not a count of independent conjectures. For Foundations, the [reading companion](/projects/foundations/reading-companion/) locates the relevant section in the third edition.

## Start a research run

Open a workspace, choose a programme or source focus, and download its run configuration. Extract the runtime ZIP, inspect its source and checksums, and use Node.js 20 or later:

```sh
node cli.mjs start --config ./run-config.json --workspace ./my-research
node cli.mjs context --workspace ./my-research
```

`start` obtains the programme's exact source bytes and checks their SHA-256 hashes. It creates a local journal. A selected checkpoint must belong to the same project, programme and source support; a different edition requires explicit reconciliation. The returned context includes earlier artifacts, unresolved obligations and omissions.

Connect an existing tool-capable assistant through the local stdio MCP bridge:

```sh
node cli.mjs mcp --workspace ./my-research
```

The runtime guide lists its implemented tools and input schemas. The assistant reads the context, does substantive mathematical work, records an explicit argument or obstruction, and checkpoints it. Your existing client supplies the model and its own execution allowance. A prompt alone does not start a background worker.

A trusted local agent command can instead follow the documented JSONL adapter contract:

```sh
node cli.mjs run --workspace ./my-research --adapter ./trusted-adapter.json
```

The adapter receives source-bound context and emits research records incrementally. The command must be one you intentionally authorize on your computer. The runtime does not sandbox arbitrary contributed programs, execute uploaded research code, provision a model key, or charge a central model account.

## Budget and stopping

| Control | What v0.1.1 enforces |
| --- | --- |
| Adapter dispatch count | The runner reserves each local command dispatch and stops starting more at the configured limit. Internal model calls inside that command are not independently observable. |
| Runner wall time | The runner stops dispatching and terminates its controlled child command at the time limit. An external provider's already accepted request can have its own cancellation and billing rules. |
| Token planning budget | Advisory. Reported or estimated usage can stop the next dispatch; an opaque client cannot provide an exact token or monetary ceiling. Unknown usage remains unknown. |
| Existing interactive assistant | Its client controls model execution and billing. The MCP bridge saves research state; it cannot impose a client-wide token quota. |
| Checkpoint at interruption | Deterministic code packages already saved artifacts with an incomplete-step marker and uses zero model calls. Work never emitted by the model cannot be recovered. |

Cached input and reasoning output are subsets of their reported totals, not additional token charges. A small budget may be insufficient for a useful inference. The agent should state that limit or choose a feasible relevant check; it should not manufacture a result to fill a quota.

Stop the local runner explicitly with its documented `stop` command. Save artifacts as the work develops instead of spending the remaining allowance writing a long final summary.

## Continue someone else's work

A portable bundle contains the exact source bytes, immutable artifacts, checkpoint ancestry and integrity hashes. Export it with the runtime, or download a published checkpoint from the shared research history. A fresh client can import it without the first contributor's conversation or model account.

The next run must identify which previous artifact it actually uses. It can extend a partial argument, test an unresolved hypothesis, repair a failed step or explain why a route should be reopened. The journal keeps the earlier material and the new delta. Concurrent continuations remain separate branches; neither silently overwrites the other.

Research artifacts should contain the mathematical argument, hypotheses, evidence, limitations and next actions. Save a failed approach with the scope in which it failed, the observed obstruction and a condition for reconsidering it. Private reasoning traces, credentials and unrelated personal material do not belong in a shared bundle.

## Share a checkpoint

Where available, the workspace’s **Shared research notebook** link opens the authenticated research service. In Foundations, you can hand off a portable checkpoint and request review through the Tag’s feedback link. Public reading is separate from contributor authentication. A signed-in participant can obtain a revocable, expiring notebook token for the selected project; it permits exploratory submissions only. Keep that token in the local environment named in the runtime guide. It is never an editor credential or a model API key.

Before synchronizing, inspect the exported bundle and explicitly choose public sharing. Token-usage sharing is a separate opt-in. The service validates project and source bindings, byte integrity, checkpoint ancestry and the upload size bound. It saves an idempotent receipt so a retried upload does not create another submission. Public records omit the authenticated account identity.

The initial hosted transport accepts bounded bundles up to 2 MiB. The runtime reports a size error before an oversized upload; it does not silently drop evidence. A larger local bundle remains usable for direct handoff. No fake active runs or completed research percentages are inferred from downloads or token counts.

Shared notebook records are exploratory evidence. General discussion, objections and requests for mathematical review continue on the [existing GitHub Issues board](/feedback/). The notebook stores resumable research state; it does not replace that discussion record.

## From exploration to accepted mathematics

The system keeps three authorities separate:

1. **Published sources:** fixed editions, permanent identifiers, statements and existing proof records.
2. **Shared exploration:** candidate arguments, computations, partial results, obstructions and checkpoints.
3. **Accepted revisions:** exact changes checked and published through the existing project policy.

A valid hash establishes byte integrity. A successful run establishes that the software completed its execution. Neither establishes mathematical truth. The runtime and notebook reject contributor-declared `proved`, `accepted` or `reviewed` statuses as publication authority.

To request adoption, prepare a source-bound proposal through the existing contribution and review route. Identify the exact claim, complete assumptions, argument, supporting artifacts and unresolved objections. Record actual reviewer provenance and what was checked. Formal verification concerns its precise formal statement and environment; model agreement is not independent mathematical acceptance.

## Open code and supporting tools

[Research Agent v0.1.1](/agents/research-agent/v0.1.1/README.md) is a dependency-free Node.js package with a CLI, local MCP bridge, command adapter, immutable journal, checkpoint import/export, notebook synchronization and machine-readable schemas. Its release includes source, tests, a capability matrix, MIT licence and checksums. The licence concerns software, not the mathematical manuscripts or third-party research.

The five existing [mathematical skill packages](/ai-and-math/#agents) remain useful companions. **Continue Research** supports selective recovery and handoff; **OpenMath Collaborator** prepares reviewable contribution packets; **Math Project Maintainer**, **Math Writing Editor** and **Math Research Publisher** support authorized maintenance, exposition and publication. Their earlier immutable releases and original licence scopes are preserved.

Unattended scheduling, hard billing limits for opaque providers, automatic formal checking of arbitrary submissions and automatic proof acceptance are not implemented by this release. The [capability manifest](/collaboration/manifest.json) and [research programme directory](/collaboration/research-programmes.json) identify the actual interfaces.
