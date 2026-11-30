# Actual A → B research handoff validation

30 November 2026. Software validation record for OpenMath Research Agent 0.1.0.

**Result:** the preserved artifacts demonstrate a source-bound continuation:
B recovered A's exact argument, retained its sources and checkpoint, and added
a new conditional argument that explicitly cites A's artifact. Both bundles
pass the runtime's integrity and reference checks. The six embedded source
objects also match the Atlas's frozen research starter release byte for byte.
No mathematical acceptance or solution of ED-PACKING is recorded here.

## What was actually done

The authors used the current ChatGPT client to conduct two bounded research
units on **ED-PACKING**, within the Bedford–Taylor programme, edition **v1.0.1**.
The notes are actual model-assisted arguments, rather than deterministic test
fixtures. According to B's recorded execution account, B started with an absent
workspace, received only A's portable bundle, read A's full argument through
the runtime, and continued the named mathematical obligation without A's
conversation. This repository record preserves the resulting evidence; its
replay script does not inspect or reconstruct hidden client execution history.

A's 10,387-byte note derives an exact balanced-tree energy identity and a
conditional sufficient criterion for sublinear roots of common minorants.
The scope is one fixed allowed background, the specified completed negative
cone, and remaining degree **q = 1**, in arbitrary ambient dimension. The
additional hypothesis requires cumulative energy-weighted savings to diverge
uniformly over the relevant dyadic subsets. A then extends the resulting bounds
to arbitrary finite cardinalities by summing negative block minorants. A leaves
the geometric savings construction and its interface with the actual
subsequence packing theorem open.

B's 16,053-byte continuation addresses A's precise next obligation. It isolates
the completed literal pairing interface **(P)**: positive completed source
measures, insensitivity to the relative null ideal, finite pairings with every
completed Borel weight, and equality with the extended mixed energy. Conditional
on (P), B gives the order argument for energy antitonicity, obtains the aggregate
saving bound **0 ≤ δ ≤ 3/4**, and compares cumulative saving with a tree-independent
logarithmic defect. With a positive lower leaf-energy bound, this yields a
necessary-and-sufficient savings criterion for uniform sublinear dyadic roots.
These are the deductions presented in the notes, not independently accepted
project theorems or verified novelty claims.

The continuation is observable in the saved records: B's checkpoint has A's
checkpoint as its parent; its first step is A's unchanged step; and B's new
`used_artifact_sha256` explicitly names A's full argument. B has a different
local run and branch identity. Those UUIDs identify runs, not people.

## Exact bindings

The programme is `bedford-taylor-research`, with source-support digest
`9fb1f5871de8d823ca66cb0241956a5e44dff8b4b6b42e778a6cf2f5a2e02ad3`.
Its six source objects contain 257,416 bytes. Their immutable URLs, individual
hashes and omissions are retained in both bundles.

| Object | SHA-256 |
|---|---|
| A argument | `cda56e43ee57d2c90d576b47506d45b8869ad9aab9a1194d3f2b615f09045867` |
| B argument | `adf7b6a71bacc6dea0a710f356487f6ffbb230f112be300b6af0383764802399` |
| A checkpoint | `83bf45d3c4dc50823b6d32f8d04efd741257f65c25c2a784af3b559c6824f2b6` |
| B checkpoint | `c7205135cc56d402b428bf28ea0dfb6368169874dfdda928ba73146d4340d79e` |
| A canonical bundle payload | `1a8c81b4f746bc5ff0a92d038d2baea85daa36e7074c9a4752ce23f99a6b2ef7` |
| B canonical bundle payload | `ab83b1accbc7d07385fa5c4dc55fa8de3e30d671bd828b0256077bc9530e688c` |

`verification.json` also records ordinary file-byte hashes. These are distinct
from the bundle's canonical payload digest, which excludes its own digest field
and uses the runtime's canonical JSON serialization.

## Reproduce the software checks

From the repository root, with Node.js 20 or later:

```sh
node docs/validation/research-agent-2026-11-30/verify.mjs
```

The script is read-only. It validates both bundles, compares their precise
ancestry and sources with the frozen Atlas files, checks the separate full notes
against their embedded artifact hashes, verifies B's predecessor reference,
checks the recorded authority and usage fields, and repeats the documented
privacy screen. It makes no network requests, model calls or publication writes.
Its JSON output is the saved `verification.json` record.

For an actual fresh local recovery, choose an unused workspace directory:

```sh
node packages/research-agent/cli.mjs resume --bundle docs/validation/research-agent-2026-11-30/a/handoff-a.json --workspace ./handoff-replay-a
node packages/research-agent/cli.mjs context --workspace ./handoff-replay-a
node packages/research-agent/cli.mjs read-artifact --workspace ./handoff-replay-a --hash cda56e43ee57d2c90d576b47506d45b8869ad9aab9a1194d3f2b615f09045867
node packages/research-agent/cli.mjs resume --bundle docs/validation/research-agent-2026-11-30/b/handoff-b.json --workspace ./handoff-replay-b
node packages/research-agent/cli.mjs history --workspace ./handoff-replay-b
node packages/research-agent/cli.mjs read-artifact --workspace ./handoff-replay-b --hash adf7b6a71bacc6dea0a710f356487f6ffbb230f112be300b6af0383764802399
```

These commands recover saved evidence. They do not rerun the reasoning or
establish its mathematical correctness. A new client can use the recovered
argument, obligations and exact sources to perform another bounded research run.

## Limits that remain material

- **Missing foundations:** the full general R11/R12 proof of (P) and the full
  Rchain/Rooftop packing reduction are absent from the starter bundle. The notes
  identify those exact gaps. Recovery of all declared bundle bytes does not mean
  recovery of every cited prerequisite.
- **Remaining research:** neither note constructs divergent savings for actual
  fixed-background strong rows with the requisite subsequence quantifiers.
  Neither establishes general literal strong L1 continuity, solves ED-PACKING or
  changes NABT-000152. Scalar recurrence examples diagnose invalid shortcuts;
  they are not asserted counterexamples to actual Bedford–Taylor rooftops.
- **Model provenance:** this used the existing ChatGPT client; B records the
  session model label GPT-6 Astra Pro. No different-provider or model-diversity
  validation is claimed. A separate continuation is not an independent proof
  review of B's own new deductions.
- **Budget evidence:** A records advisory settings of one adapter dispatch,
  600 seconds and 8,000 tokens. B's resumed workspace records the default advisory
  settings of three dispatches, 600 seconds and a null token limit. These were
  manual existing-client research runs, so the runtime did not enforce those
  client token/time ceilings. Actual model usage and billing are unavailable;
  all token counters are null. The runtime made no model API request, and each
  mechanical checkpoint records zero checkpoint model calls.
- **Authority:** both steps remain `candidate`, and every checkpoint has
  `mathematical_authority: exploration_only`. This directory is a software
  validation record in Git, not an accepted mathematical edition. No public
  notebook submission or authenticated sharing operation is verified by this
  record.

## Contents, privacy and terms

`a/` and `b/` contain the original portable bundles and their full argument notes.
B's existing validation receipt and client declaration are retained as provenance;
`verify.mjs` and `verification.json` provide separately recomputed software checks.
The complete directory stays below one megabyte.

The selected files and every decoded bundle object were inspected and screened
for common credential forms, email addresses and absolute private filesystem
paths, with no matches. A's source-side receipt contained an absolute local path
and was deliberately excluded; the new portable verification record replaces it.
This is a bounded privacy screen, not a claim that arbitrary secret detection is
complete. No model keys, account credentials or private conversation transcripts
are included.

Embedded mathematical sources retain their original terms and attribution.
Including their immutable bytes for validation does not relicense them under the
agent runtime's MIT license. The two notes remain exploratory research artifacts;
their inclusion does not grant mathematical acceptance or change any frozen
edition.
