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
