# AVB: concepts, definitions and comparison of structures

30 November 2026. Current presentation `2026-11-30.2`; Atlas project revision 4.
Mathematical source edition: **v1.0.0**. Original target: **AVB-000218 OPEN**.

## Mathematical purpose

This revision changes the organization of the mathematical exposition. The
overview begins with objects, defining conditions, allowed maps and operations.
The principal theorems then appear as properties and constructions supported by
that language. The original monograph remains a complete formal reference, but
its chapter sequence no longer dictates the overview or the concept directory.

The conceptual question is what must be retained at each stage of a metrized
Riemann–Roch construction. An algebraic characteristic class omits the metric;
curvature omits constant and closed secondary data; a determinant norm omits
part of the complete complex. The reading architecture makes these distinctions
explicit before asking for comparisons or functoriality.

## Concepts and their independent pages

The current `/projects/adelic-riemann-roch/concepts/` directory has thirteen
independent pages, grouped by their mathematical role:

| Group | Objects and structures |
| --- | --- |
| Actual input objects | Actual normed bundles and admissibility; finite characteristic recipes; the two exact normed categories |
| Secondary data and line-valued objects | Full secondary classes; secondary-labelled coefficients; algebraic line distributions; current-metrized lines |
| Complete outputs and adelic structures | Complete integral output systems; independent determinant norms; controlled adelic source objects; actual comparisons, units and coherence |
| Completion and the common target | Root completion of determinant metrics; the common adelic category, explicitly OPEN |

Each page gives a definition, its purpose, retained structure, maps and
operations, examples and boundaries, established consequences, and exact source
links. The directory summaries expand in place. Independent theorem pages and
the six existing proof guides link back to the definitions they use.

The reading roles distinguish inherited background, definitions used in this
project, constructed sectors and an open target. They make no new priority or
authorship claim. In particular, algebraic line distributions and their DRR
arrows are established inputs from Eriksson–Freixas i Montplet. A current metric
on an evaluated algebraic line is a distinct object; the exposition does not
claim that every algebraic distribution has already acquired a global AVB
metrization.

## Source-sensitive distinctions

- An actual vector norm and its genuine quotient-tautological metric are
  distinguished from an independently supplied projective pseudo-metric.
  Admissibility retains both the actual tautological and determinant metrics;
  the ordinary-local regularization premise belongs to the closure theorem.
- The contraction category uses actual restricted and quotient norms in its
  conflations. The virtual-character category uses all algebraic maps and
  independently chosen admissible endpoint norms. Their isomorphisms and exact
  sequences are not identified.
- Full secondary classes retain weight-one constants and the highest closed
  weight. The current Picard groupoid and labelled coefficient object retain
  the actual virtual arrow and its full-label equation.
- A current metric has a reference norm and a current weight with an explicit
  change-of-reference rule. A general current is not treated as a pointwise
  continuous function. The geometric-integrality and field hypotheses needed
  for the displayed scalar exact sequence are stated.
- A marked complete integral system has separate amplitude, torsion-length
  and lattice bounds. Its original telescope, transition maps and generic
  marking are retained. Perfection alone is not the Euler-length balance
  needed for stage determinant norms to converge to the output norm.
- Controlled adelic source frames and evaluated output stages retain their
  model, positivity, tangent, finite-place and independent archimedean data.
  A fixed recipe has its own bound; the text does not claim a uniform bound
  across all unrelated recipe lengths.
- Root completion uses an actual model of a positive tensor power of an
  existing base line and actual projection/determinant maps. No root of a
  perfect complex is introduced. The determinant-metric completion and the
  narrower full-secondary endpoint scope remain distinct.
- The common category is an existence target with specified requirements.
  The union of known sectors does not supply its overlap maps, closure or
  simultaneous unit and K1 coherence.

The definition inventory was recovered from the exact canonical source archive
and monograph. Its sixty distinct fixed source/monograph destinations were
checked against actual files and fragments. These checks establish source
bindings and exposition fidelity; they do not independently certify proofs.

## Diagrams and reading navigation

Three compact concept diagrams show the input structures, the full-label and
line-valued constructions, and the output/adelic/common-category interfaces.
Their sixteen typed reading relations distinguish use of a definition,
specified construction, forgetful structure and open extension. Fourteen of
these relations appear in the three focused panels; the complete relation
record remains in the presentation data. Nodes open their own definition pages;
numbered connections open a nearby explanation with its exact source.

These are definition/construction reading relations. The existing mathematical
proof graph remains the source for full joint premises, proof implications,
conditions and alternative sufficient routes. Its **51 nodes, 30 relations,
59 source bindings and one alternative group are unchanged**, as are all six
proof guides and their fifteen argument panels. The common-category links are
labelled as a proposed research route.

The SVGs are generated from the same concept records as the text. Cross-layer
connections route around intermediate objects. Labels wrap within their boxes
and retain a readable minimum scale. A narrow canvas initially centres its
first object and provides horizontal scrolling; explicit user panning takes
priority over automatic positioning. The text connections expose the same
relation meanings without requiring manipulation of a diagram.

## Comparison: definitions before theorems

The comparison page has six sections:

1. Vector bundles, metrics and adelic objects.
2. Maps, exact sequences and operations.
3. Classes, currents and complete outputs.
4. Algebraic line distributions and metric refinements.
5. Riemann–Roch theorems and normalization.
6. Remaining interfaces for the common adelic category.

Fulton, *Intersection Theory*, second edition (1998), supplies the algebraic
baseline: vector bundles, Segre/Chern operators, Chow groups and intersections,
K-theory, GRR and bivariant theory. Hermitian and adelic structures are attributed
to their separate primary sources. The comparison records the lines convention
in Fulton and the quotient convention in AVB before comparing Segre formulas.

The phrase “adelic vector bundle” is given three explicit contexts: normed
vector spaces over `Spec K` in Gaudron's convention; dominated and measurable
metric families on a projective variety over an adelic curve in Chen–Moriwaki;
and AVB's additionally controlled source and comparison domains. These are not
silently identified as one category.

The later sections retain the detailed comparisons with Gillet–Soulé,
Gillet–Rössler–Soulé, Burgos Gil–Freixas i Montplet–Liţcanu, Jakob Werner and
Eriksson–Freixas i Montplet. They distinguish arithmetic Chow classes,
model-system currents, analytic currents, full secondary labels and actual
line isomorphisms. Generalized torsion genus, homogeneous normalization and the
qualified Quillen comparison keep their respective hypotheses.

Two quantifiers received specific source review. A denominator is uniform for
each fixed distribution, and separately for each fixed natural isomorphism,
over all its evaluations and base changes; this does not assert one integer
for every object and arrow in the whole category. For a relative DRR
distribution `X → Y → S`, the usual unit-coefficient determinant formula is
explicitly specialized to `Y = S`, namely `f: X → S`.

Twelve primary references have exact locators and direct links. The new text
contains seventy-eight edition-pinned links to thirty-three distinct frozen
destinations. The five previous current comparison anchors and all six history
references remain available; the complete fixed-edition comparison stays in
its source disclosure without duplicated fragment IDs.

## Publication and preservation

This is a substantive exposition and navigation revision, not a new mathematical
edition or admission. Formal theorem statements, their hypotheses and source
records, the target formulation, existing proof graph, source receipts and
frozen mathematical bytes remain unchanged. The previous project bundle is
preserved exactly as `content/history/adelic-riemann-roch/v3.json`. Previous
presentation JSON files remain append-only.

All fourteen concept routes are current-only static pages. They reuse the
hash-bound fixed map shell and receive their own title, canonical URL, search
entry, local contents, source links and contextual discussion link. No
`/editions/v1.0.0/concepts/` routes are invented. The normal delivery receipt
binds each new page to its exact source shell, presentation and emitted bytes.
The existing release, link/fragment, history and asset gates include them.

Publication requires the exact owner-approved source tree, the configured
legacy and custom-domain gates, a guarded non-force repository update, a
successful Pages deployment and actual-public browser/download checks. The
corresponding management revision records the observed outcome and immutable
evidence after those steps. The historical partial recovery branch is preserved
and is not a publication input.

The canonical mathematical snapshot remains
`c534b03b2b78937509923ea3f3930873756fd9ebc780fff868d7e9509424237e`.
The fixed public manifest remains
`7fe9e8d610eb4d2b224b1ba18bab71dafee5b68e8ae0056ded05a6cab469715d`.
