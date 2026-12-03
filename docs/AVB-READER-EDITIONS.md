# AVB reader editions and the permanent registry

The canonical AVB publication remains `v1.0.0`, with its original 2,929 permanent
records and exact source, proof and status bindings. The original adelic
refinement, AVB-000218, remains OPEN. A later monograph is a separate reading
edition; it does not replace or renumber the canonical records.

## R9 publication

`content/adelic-riemann-roch/monographs/current.json` selects the complete
source-reviewed reader edition. Each edition directory contains its allowlisted
TeX sources, matching PDF, source archive, full chapter HTML, semantic label
index, public pages and checksum manifest. The manifest distinguishes repository
`path` from deployed `publicPath`. Its routes bind the complete reading pages.
The normal site build verifies every file before copying it to its recorded
fixed address.

The R9 model theorem retains both actual two-tower hypotheses, complete marked
outputs and its full homogeneous torsion correction. Determinant calibration
has two separately stated domains. Finite-grid completion requires the fixed
generic maps, integrable uniform grid limits, one common finite set of varying
finite places and the polynomially weighted estimate. Actual weight-one
realization does not discharge the higher finite-comparison hypotheses.

## Preparing a new reading edition

1. Inspect the mathematical sources and the actual scope of their existing
   reviews. Keep proof review, content-preserving editing and publication
   verification distinct. Rebuild public front matter and PDF metadata on an
   explicit source allowlist; private review packets and research logs do not
   belong in the public source archive.
2. Compile and inspect the matching PDF and auxiliary labels. Run
   `scripts/import-avb-monograph.py` with the inspected source, PDF and auxiliary
   file. It uses Pandoc to create complete reading fragments and preserves the
   exact downloadable mathematical source. Resolve all missing references or
   retained raw notation before proceeding.
3. Audit the complete formula and proof projection. In particular, a display
   beginning with a class in square brackets must retain that first class.
   Citation locators containing mathematical notation must remain mathematics.
   Counts alone do not establish content preservation.
4. Add the public review-scope and old/new relationship notes. After the
   projection review, run `node scripts/freeze-avb-monograph.mjs <new-edition>`.
   A published fixed edition is immutable. Corrections receive a new edition;
   failed unpublished candidates are not public history or accepted proofs.
5. Prepare a new presentation JSON and its bindings to the reader manifest,
   rendering module, navigation and stylesheet. Preserve the previous project
   card in `content/history/adelic-riemann-roch/` before increasing its revision.
6. Build and inspect the current pages, complete reading edition and Collaborate.
   Freeze a new research context release using the actual rebuilt inventories.
   Preserve runtime and notebook configuration, all task identities and old
   context releases. The new source binding requires participants to reconcile
   old checkpoints; it cannot upgrade exploratory work to accepted mathematics.
7. Run the repository release, link and append-only history gates. Inspect the
   candidate in a real browser at wide and narrow widths before merging. Confirm
   the production deployment, PDF/source identities and functional links.

The publication scripts do not execute TeX during a normal site build, do not
submit feedback and do not modify the shared research notebook.

## Reading compatibility

The current project has six primary entries: Overview, Theory, Results,
Conjecture, Monograph & Archive, and Collaborate. Existing permanent-object,
source, paper, diagram and task addresses stay available. The previous overview
and result-family fragments are retained in labelled disclosures; following a
fragment opens the containing disclosure. Frozen canonical pages keep their
original mathematical presentation.

The current R9 overview and result pages use `version=<reader-edition>` in their
feedback links. A permanent canonical record retains its own exact edition.
GitHub Issues is the discussion and review channel; the notebook stores only
explicitly public exploratory research state.
