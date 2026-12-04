# AVB mathematical rendering audit — candidate increment

Status: **DRAFT — not a release or independent mathematical acceptance.**

Base: 46b732cf29a0b4ef0f34f641d4724056b282b138. PR #42 is an ancestor, not the current main branch.
Scope: Analytic Arakelov Geometry and Adelic Riemann–Roch only.
Frozen NA Core Revision02, AVB R9, common guide, source PDFs, permanent IDs
and status files are not edited.

## Concrete findings

- The static transport deliberately compacts some rendered mathematics back
  into raw TeX. The current foreground R9 renderer did not mark its already
  typeset math for retention. The candidate marks that foreground; legacy
  transport and immutable chapter bytes are not changed.
- In the R9 determinant chapter, equation (11.1) supplies a numbered TeX
  input through data-numbered-tex. The dynamic theorem clone renderer
  discarded that input in favor of textContent. It also ran the legacy
  alias normalizer on already projected monograph notation. The candidate
  uses the numbered input, source-specific macro dictionaries, and skips
  already-rendered HTML/MathML. Parse failures are explicitly recorded.
- Local and R9 fixed chapters rely on JavaScript; the complete no-JS
  compatibility reading layer remains outstanding. It requires a legal
  display revision rather than edits to frozen bytes.
- Historical reader shells also depend on verified dynamic transport.
  They require a separate compatibility and coverage audit.

## Fidelity and acceptance

This increment changes renderer inputs and retention markers, not the
mathematical assertions. The updated reader-collection bindings are hashes
of the changed *current presentation code*, not new reviews or changes
to the fixed edition manifests. The exact former and new inputs of
equation (11.1) differ only by the original source's retained tag.
Do not treat this limited comparison as a review of all monograph formulas.

Existing CI and independent mathematical review must still be checked.
Do not merge before full browser, frozen-history, and mathematical
fidelity acceptance, including no-JS and production verification.
