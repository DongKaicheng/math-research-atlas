# AVB publication and preservation

The public project `adelic-riemann-roch` is a read-only research publication. Its
underlying mathematical authority remains the CP34 WORKING02 baseline with
snapshot `c534b03b2b78937509923ea3f3930873756fd9ebc780fff868d7e9509424237e`.
AVB-000218 remains an open conjecture. The 31 subsequent source-reviewed texts
are manuscripts, not newly admitted canonical statements.

The release contains 2,929 permanent objects, 724 canonical TeX files, 2,104
proof records and 2,211 historical review records. Counts include definitions,
contexts, open problems and technical lemmas; they are not a novelty count.
The publication adds a unified 103-page monograph, thirteen supplementary
mathematical families, a detailed comparison with GRR, arithmetic RR and
Gillet–Soulé's non-Archimedean direct images, and a precise research programme.

## Exact mathematical bytes and delivery

`content/adelic-riemann-roch/releases/v1.0.0/pack-index.json` binds compressed
publication chunks. `scripts/restore-avb-edition.mjs` restores only allowlisted
files beneath this new release and its fixed public edition. It checks every
compressed and uncompressed hash, byte length, path and duplicate identity.
Existing mismatched files fail rather than being overwritten.

The frozen manifest hashes the full reviewed mathematical HTML, original TeX,
PDF and archives. That manifest is distinct from the Pages transport receipt.
The latter describes compact static main pages and lightweight readers for
complete chapters and records. The reader downloads the original full HTML
from this repository's immutable release paths and validates the bound hashes
before rendering. Exact TeX downloads use the same verified bytes. PDF and ZIP
links address unchanged public-repository files directly. This design retains
all mathematical text without adding two full HTML copies to the Pages site.
No existing project's frozen files, historical aliases or public routes are
removed or rewritten.

Each reader URL explicitly selects its fixed edition configuration. Preserve
old configurations and payloads when a later current edition is introduced.
This initial publisher deliberately fails if another AVB fixed-edition tree is
present: add explicit multi-edition reconstruction before releasing a second
edition, rather than silently clearing any historical reader routes.
The payload URL uses `main` plus an immutable versioned path and SHA-256
verification; it is **not** described as a commit-pinned URL. A changed payload
is rejected. Versioned paths must remain append-only in Git history.

The main static pages use the exact TeX annotations extracted from complete
KaTeX markup and the same browser renderer. This is a presentation projection;
the original reviewed HTML and all source bytes remain in the archive.

## Reproduction and checks

A clean checkout needs only `npm ci` and `npm run build`; the private research
workspace is not required. Run `npm run check`, `npm run check:release`,
`npm run check:avb` and the history gate with the actual base commit.
Production builds use `SITE_BASE_PATH=/`,
`SITE_ORIGIN=https://openmath-atlas.org` and `SITE_BRAND=OpenMath`, followed by
the domain and release checks. Browser verification must include a cold deep
proof anchor, filtering, current/fixed navigation, exact source download,
small-screen formula layout and the actual deployed payload endpoint.

The repository's prior publication was already close to the Pages size
boundary. Record final file and deployment-artifact sizes; do not infer a
larger supported limit from Actions' upload ceiling. The AVB addition uses
only a small Pages transport footprint while its complete, hash-bound
mathematics remains available from the same public repository. An accepted
actual deployment must be checked, not inferred from a local build.

## Review boundaries

Source-projection review checks identity, hypotheses, source links, status,
proof/reference anchors and preservation. The substantive comparison and
supplement have separate nonauthor mathematical reading reviews. These checks
are not a fresh certification of every historical proof and do not establish
priority over all published literature. Future mathematical corrections must
enter the original authority through its own review/admission procedure.

## Current reading presentation — 29 November 2026

The presentation pointer in `content/adelic-riemann-roch/presentation/current.json`
selects a separately versioned editorial description. It is bound to the exact
v1.0.0 source manifest. The current overview, progress, conjectures and papers
pages foreground the mathematical question, four principal theorem families,
visible scope conditions, precise proof links, historical primary references
and five open interfaces. The complete programme, comparison and supplement
retain their text and anchors, with shorter reading introductions and local
navigation. All permanent records and the complete catalogue remain available.

The frozen mathematical release, TeX/PDF downloads, canonical snapshot and
AVB-000218's open status are unchanged. The current presentation has a separate
SHA-256 in the reader configuration and transport receipt. Its version files
are append-only. The project-description revision preserves its original
snapshot under `content/history/adelic-riemann-roch/v0.json`.

`assets/avb-source-corrections.mjs` restores citation locators that the original
Pandoc inline-code conversion omitted. Each replacement is derived from an
exact TeX source, binds the original HTML and TeX SHA-256 values, and checks the
old citation bytes before replacing them in the current view. The source
archive and fixed-edition view are not rewritten. The generator and tests check
the full affected citation sequence and leave all noncitation bytes intact.
The importer also preserves inline code in future imports. A separate current
reader stylesheet gives long equations and their numbers distinct space on
small screens while retaining horizontal formula scrolling.

The release checker verifies both the unchanged frozen edition and the exact
current presentation, including its assets, source bindings, base-path-aware
links, new section fragments and preserved project-history pages. Browser QA
must inspect the overview, theorem links, plan, comparison tables, source
citations and numbered equations on both desktop and a narrow mobile viewport.

### Explicit results and logical reading maps

Presentation `2026-11-29.2` adds complete compact statements of Theorems A–D
to the current overview and thirteen independently addressable result pages
below `/theorems/`. Each page gives definitions, hypotheses, the exact statement,
proof links and its logical context. These are reading identities; permanent
mathematical identities and admission statuses remain those of the frozen
source. The independent pages are current-only routes with their own canonical
URLs and presentation hashes, not invented pages in the fixed edition.

The `math-logic-map/v1` record embedded in the presentation binds every source
file to the frozen manifest. Nodes and typed relations distinguish deductions,
conditional deductions, proof inputs, open steps and obstructions. Every selected
relation retains all its joint premises and conditions. The one OR alternative
records two independently sufficient finite-test routes. The overview, target,
programme, supplement and complete views derive from the same record, as do the
connected text view and each result's local diagram. Original monograph diagrams
and their anchors remain available on the map page.

The plan's nine problems, milestones and route comparison expand in place.
The thirteen supplementary families use the same native disclosure interaction.
The original sections are moved whole, without duplicating or rewriting their
mathematical bodies. Existing deep links open the relevant disclosure. The
expanded comparison explains classes, current representatives, secondary data,
independent norms and actual coherent arrows separately, with primary references
and exact AVB source links. It preserves the complete original comparison in a
source disclosure. The original conjecture retains both prescribed initial
systems and both named local laws and remains open.

The release gate checks the added current-only routes against their exact
presentation and source shell, verifies their links and fragments, and rejects
missing graph premises or a changed source binding. Browser verification also
checks inline expansion without navigation, old fragment opening, graph links
and zoom, readable formulas and the fixed edition. Revision 1 of the project
description is preserved in `content/history/adelic-riemann-roch/v1.json`.

The reader shells retain their complete titles, language, UTF-8, viewport,
indexability and exact edition while omitting optional HTML tags. Their small,
deferred bootstrap imports the same edition-bound reader module. On
the production host their relative self-canonical resolves to the same exact
page URL; legacy builds retain the required absolute canonical targets. The
fallback link resolves to the corresponding edition's full paper hub. AVB
assets are emitted at the root and are not duplicated into the older projects'
legacy asset directory, since AVB began on the production domain. The domain
gate still resolves every referenced asset and all exact source fragments.

The presentation JSON and current-view citation-correction data use lossless
gzip transport. Both compressed and decoded lengths and SHA-256 identities are
checked before use. The presentation source JSON retains its original hash;
the expanded correction records and corrected HTML must remain identical. All
current and fixed primary reading pages remain statically rendered. These
delivery changes accommodate the concurrent Bedford–Taylor collaboration
publication without removing its content or changing any frozen mathematics.

## Reader overview and terminology — 30 November 2026

Presentation `2026-11-30.3` reorganizes the current overview around a short
reading guide, three basic objects and the general adelic Riemann–Roch
conjecture. Seven visible symbol explanations identify the proposed metrized
rational line distributions, their evaluation on the base, the tangent and
orientation data, and the independent construction of determinant norms. A
separate two-route diagram explains the two sides of the conjecture; its
comparison remains explicitly OPEN and is not added to the proof graph.

Concept and guide headings now describe their mathematical objects directly.
The full definitions retain the precise norm, approximation, secondary,
model, denominator and coherence conditions. In particular, admissibility is
not summarized as positivity of the original metric. Existing concept routes,
result IDs, source anchors and proof dependencies retain their identities.
The thirteen-entry directory, complete concept diagrams, historical references
and five open questions remain available through native disclosures, including
old fragment links. The current homepage's collaboration invitation follows
the reading guide; all six task placements and the research continuation
runtime are preserved.

This is source-bound exposition. The preceding `target`, `mainResults`,
`featuredResults`, `logic`, `sourceBindings`, `interactions` and `openQuestions`
records are unchanged. The fixed v1.0.0 manifest, source bytes, proof authority
and AVB-000218 OPEN status remain unchanged. Project revision 4 is preserved
byte-for-byte in `content/history/adelic-riemann-roch/v4.json` before revision 5.

The current research context also pins the presentation revision. The new
context collection `2026-11-30-avb-reading-r2` contains the updated AVB context
and programme while reusing the exact previously frozen mathematical sources.
The Bedford–Taylor and Strong Green programme manifests remain byte-identical
and continue to reference their original context release. The previous context
collection and the Research Agent archive are immutable; notebook availability
and service settings are preserved.
