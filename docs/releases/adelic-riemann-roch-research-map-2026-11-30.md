# AVB research-map reading revision — 30 November 2026

Status: integrated publication candidate. Production build, source/release,
domain, history and local visual checks passed. The exact GitHub candidate must
pass the configured legacy and production CI gates before main is advanced.
Deployment and actual-public browser evidence are recorded separately in the
publication Pull Request and continuation record.

## Purpose

The current mathematical edition contains precise results, but its reading map
does not yet give each construction a sufficiently clear mathematical purpose
and route through its proof. This presentation follows the Bedford–Taylor
research map's distinction between an overall view, focused arguments and the
complete source register. The six guides explain a question, its established
starting points, the mechanism of the cited argument and the exact interface
that remains open.

## Source and presentation changes

- New presentation: `content/adelic-riemann-roch/presentation/2026-11-30.1.json`.
- Existing source presentation: `2026-11-29.2`, SHA-256
  `d1c43b0a8316eb15b9ff82cf08f0e0c0e6d5279cd6ad2d5a8bb2416dd6b19391`.
- The new data changes the presentation revision, adds `researchMap`, and adds
  the exact frozen `map/index.html` source binding for the guide-page shell.
- The frozen map source is 9,364 bytes, SHA-256
  `e6cb0899dbfd08c5aa69e11ebfebceec55e7c97b38364c0088039647d9def983`;
  its actual bytes were checked against the original public manifest.
- The existing mathematical fields, thirteen formal result records, target,
  programme, comparison, interaction groups and all previous source bindings
  are preserved. The 51 logical nodes, 30 relations, sources and alternative
  proof group are copied without changes.

The current presentation pointer selects this new reading revision; Atlas
project revision 3 preserves its exact previous bundle in history/v2.json.
The current renderer adds six guide routes, a principal/complete map, local
argument disclosures, compact numbered gates and explicit Research map
navigation. Existing frozen files remain unchanged. The integrated baseline
includes concurrent collaboration publication 110a5bedf25e89dba7d2f214cb9802e9180dc745;
its project links, workspaces, source bindings and delivery checks are retained.

## Reading architecture

| Guide ID and slug | Mathematical task | Existing primary relation records |
| --- | --- | --- |
| `coefficients` | From genuine bundle norms to admissible coefficient operations and strict characteristic identities | `actual-closure` |
| `local-secondary` | Construct the normalized full local class and retain its actual-map and composition laws | `local-secondary-construction` |
| `complete-outputs` | Construct a marked DVR output, reconstruct from finite proper tests, then obtain the intrinsic category | `bounded-telescope`, `finite-tests-regular`, `finite-tests-tor`, `intrinsic-output-category`, `norm-descent-blocker` |
| `adelic-realization` | Calibrate independent stages, prove the norm limit and identify its full secondary endpoint | `finite-calibration-input`, `adelic-norm-limit`, `common-realization-assembly` |
| `root-sector` | Complete a norm on the existing determinant line and assemble the finite-support adelic sector | `root-norm-construction`, `global-root-assembly` |
| `common-category` | Explain the first mixed operation, overlap descent, operation closure, units and the original OPEN target | `coefficient-extension`, `mixed-cone-problem`, `orientation-window-input`, `overlap-problem`, `category-extension`, `unit-extension`, `target-assembly`, `comparison-problem`, `analytic-enlargement`, `independent-family-programme` |

The principal overview selects ten existing relations. Each must bring its
complete `from` array, conclusion and additional conditions into the rendered
view. Theorem C remains visible through its actual finite-test and model-scope
inputs. The independent supplemental proof routes remain in the existing
complete map and supplementary reading surface; they are not inserted as
new sufficient premises for AVB-000218.

Every guide's optional panels cover its relation selection and explain focused
steps. Topic grouping and next-guide navigation do not assert mathematical
implication. Source links use the original exact edition and its actual proof
anchors; guide slugs are reading identities, not new permanent result IDs.

## Mathematical preservation

The full original conjecture AVB-000218 remains OPEN, with the fixed systems
AVB-000192 and AVB-000216 and the local laws AVB-000207 and AVB-000208 retained.
The guides preserve the regularization hypotheses of the coefficient and local
theorems; the complete-output test and whole-special-fibre conditions; the
independent stage norms, finite diagram and unit-sector hypotheses; and the
extra orientation and smooth endpoint controls in common realization.

The regularity and uniform Tor-amplitude routes remain separate sufficient
alternatives. The zero-telescope example continues to block only its stated
norm-descent shortcut. Root completion concerns norms on ordinary determinant
lines. Model, analytic and independent supplemental results retain their own
domains and original source/admission status.

No mathematical claim, proof, permanent ID, source admission or historical
edition is created or promoted by this reading revision.

## Verification

Completed source-level checks:

- Every old mathematical field is deeply equal to the `.2` input. Its original
  file SHA-256 is unchanged, and all prior source bindings retain their values.
- The six guides appear exactly once across three reading groups. Fifteen
  focused panels partition their guides' relation selections without duplicates.
- The ten principal relations require 23 existing nodes when all their joint
  inputs and conclusions are retained.
- All 59 unique new links resolve to an actual fixed source file/fragment or
  an existing current result/target identity. No missing link was found.
- All 16 new compact mathematical spans parse with the existing KaTeX version
  and project macros.

These checks establish source preservation and navigation consistency; they
do not supply a new proof review.

Completed integration and local reading checks:

- 32 focused tests passed, including exact guide identities, complete AND/OR
  conditions, fixed source links, both deployment bases, lossless link
  compaction and the concurrent collaboration/current-source transport.
- The production build generated 13,389 page routes. The artifact contains
  1,062,509,857 bytes, below the unchanged 1 GiB limit by 11,231,967 bytes.
- All release gates passed. AVB retains 4,502 frozen files and 8,221 packed
  files in 46 chunks, 2,929 statement anchors and 2,104 proof anchors.
- The domain gate checked 252,672 internal links and 6,018 search links,
  including 1,908 byte-identical historical aliases. History against the
  actual concurrent baseline 110a5bed also passed.
- Desktop (1440 px) and narrow (390 px) visual inspection covered the map,
  results, target and all six guides; all fifteen focused panels were opened.
  Theorem A precedes its diagram. Canonical old fragments still reveal and
  focus their records. Explicit Fit width, readable reset, keyboard locator,
  native mobile Menu and its breakpoint transitions were exercised.
- The final production-dist check verified collaboration navigation and scoped
  actions, local proof focus and exact fixed-source evidence. It reported no
  page, console, HTTP, math-rendering or document-overflow error.
- The local cold-reader check changed only the served rawBase to the identical
  local frozen pack bytes because this runtime cannot fetch Raw GitHub. It
  verified the original index/chunk/source, presentation and collaboration
  map. This evidence is explicitly local; actual-public verification is a
  separate release requirement.

The full `npm run check` suite expects the legacy artifact: the configured CI
runs it after the legacy build, then runs domain and release gates against the
production build. A run against the production artifact is retained as a
context-mismatch diagnostic, not counted as a passing legacy suite. The exact
publication candidate must complete the configured CI sequence before main.

## Diagram and delivery maintenance

The mathematical graph is unchanged. `assets/avb-logic-layouts.mjs` is a
coordinate-only cache for 34 existing and derived views. Regenerate with
`node scripts/render-avb-logic.mjs` after changing a bound renderer or view.
The ordinary build verifies the complete graph, view, generator and geometry
hashes; it does not require Graphviz. Each relation selection retains every
joint premise. Canonical old nodes and relations remain on the map, while each
guide's connections open their full conditions and sources locally.

Primary pages remain static readable HTML. The final AVB transport shortens
only anchor URLs proved equivalent at ordinary and queried entry URLs. It
preserves canonical metadata, scripts, assets, mathematical text and source
bytes. All 3,442 shortened links were checked with 9,882 URL-resolution probes.
The release gate regenerates and compares the exact transport. The concurrent
current-source compression and its integrity checks remain unchanged.

The presentation's original JSON is 372,085 bytes with SHA-256
`022b873ca46232f2f918ca43146e581894dc844676931ac0de8f85a4d8d3606d`.
Its gzip transport is 82,125 bytes, SHA-256
`a50aeb459080387c1e15b268c2f07057ca575e2d3bc1d75be21d839699d63418`.

