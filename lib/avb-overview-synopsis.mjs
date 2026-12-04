const tex = String.raw;

export const overviewSynopsis = {
  lead: 'The local monograph constructs arithmetic intersections at a non-Archimedean place. The adelic monograph measures the specified Riemann–Roch map from the determinant of cohomology to an intersection line at every place of a number field. A line bundle on an integral model supplies a common norm. Its negative logarithm on a rational section gives the local Green function for the divisor.',

  concepts: [
    {
      term: 'Geometric current',
      body: tex`Actual forms are described in compatible tropical charts. In the dual of the compactly supported actual forms, $\mathcal E(X)$ is generated from currents with strict algebraic poles by finite applications of the permitted differentials, multiplications, pushforwards, pullbacks and diagonal Green operators.`,
      definition: 'geometric-current',
      source: ['NA', 'mono:normalization:geometric-domain'],
    },
    {
      term: 'Allowed Green representative',
      body: tex`For a cycle $Z$ of codimension $q$, take an actual $(q-1,q-1)$-form $g$ off an algebraic set of codimension at least $q$ containing $|Z|$. The form must admit a canonical extension $[g]$ satisfying the identity below on all compact tests. Here $\delta_Z$ integrates over $Z$ and $I\omega$ integrates against the separately closed actual curvature $\omega$.`,
      formula: tex`d'd''[g]+\delta_Z=I\omega`,
      definition: 'green-object',
      source: ['NA', 'mono:normalization:allowed-green'],
    },
    {
      term: 'Full secondary class',
      body: tex`In a double complex $V$, a representative $\alpha$ defines a class in $\widetilde V=V/(d'V+d''V)$. Both primitives must belong to $V$ itself. The quotient retains classes with nonzero $d'd''\alpha$.`,
      definition: 'original-boundary',
      source: ['guide', 'secondary'],
    },
    {
      term: 'Local arithmetic Chow class',
      body: tex`A rational cycle with an allowed Green representative defines a class in $\widehat{\mathrm{CH}}^q_{\mathcal E}(X)$ modulo original geometric boundaries and local principal pairs.`,
      definition: 'local-arithmetic-class',
      source: ['NA', 'mono:chow:group'],
    },
    {
      term: 'Marked direct image',
      body: tex`A bounded complex $H$ of Hermitian model bundles carries a specified identification $H\simeq Rf_*E$ over the integral model. Its determinant supplies the finite lattices. A Hermitian presentation of the relative tangent complex enters the full homogeneous torsion correction at infinity.`,
      definition: 'marked-direct-image',
      source: ['R9', 'arith:def:direct-image'],
    },
    {
      term: 'Corrected characteristic line',
      body: tex`A characteristic polynomial gives a tensor product of metrized Deligne pairings. The correction is a trivial tensor factor whose chosen generator has finite norm one and infinite norm $\exp(\gamma/2)$, where $\gamma$ is the Euler correction computed on the fibre.`,
      definition: 'characteristic-line',
      source: ['R9', 'met:corrected-line'],
    },
    {
      term: 'Two-tower witness',
      body: tex`For a model map $f:X\to Y$, a witness is a map $u:Z\to X$ together with presentations of both $u$ and $f\circ u$ as successive projective bundles over the ring of integers.`,
      definition: 'two-tower-witness',
      source: ['R9', 'geo:two-tower'],
    },
    {
      term: 'Controlled adelic bundle data',
      body: 'Model bundles extending fixed generic bundles carry finite-place lattices and smooth Hermitian metrics at infinity. Each line factor in the chosen characteristic expression, including tautological lines on projective bundles, is a quotient of nef model metrics. At finite places outside a fixed finite set the nef factors agree. Inside that set and at infinity they converge uniformly with common error bounds and nef limits.',
      definition: 'controlled-bundle-data',
      source: ['R9', 'lim:control'],
      recordId: 'AVB-000192',
    },
  ],

  results: [
    {
      title: 'Local arithmetic intersections',
      body: 'Under the local analytic hypotheses, each ordinary Chow class of positive weight lifts to an arithmetic class. Proper pushforward satisfies the projection formula in the cycle–current module. For an arithmetic input, the image returns to the arithmetic group exactly when the pushed curvature is the current of a separately closed actual form.',
      topic: 'proper-projection-and-return',
      source: ['guide', 'local-intersection'],
    },
    {
      title: 'One global principal relation',
      body: tex`Over $\mathbf Q$, changing a rational section acts on all its norms by a single scalar. The lattice $p^{-1}\mathbf Zs$ with $\lVert s\rVert_\infty=1$ has degree $\log p$, although its weight at $p$ vanishes in the local arithmetic quotient.`,
      topic: 'point-and-regulator',
      source: ['guide', 'point-quotient'],
    },
    {
      title: 'Isometry on models and limits of twists',
      body: 'With two-tower witnesses for both maps and marked Hermitian data, the evaluated rational Riemann–Roch isomorphism preserves the independent norms at every place after the full torsion correction. For calibrated determinants with fixed generic Newton maps, integrable limits on a finite grid of twists determine all integral twists under common finite-place control.',
      topic: 'evaluated-metric-riemann-roch',
      extraTopic: 'finite-grid-completion',
      source: ['guide', 'metric-rr'],
    },
  ],

  literature: [
    {
      title: 'Arithmetic intersections',
      body: 'Gillet and Soulé pair cycles with Green currents at infinity. At finite places Gubler and Künnemann intersect divisors using delta-forms, and Mihatsch constructs Green delta-forms from complete-intersection formal models. Here the choice of geometric currents and boundary primitives gives a local arithmetic product in higher codimension under the stated analytic hypotheses.',
      source: ['NA', 'rev:introduction'],
      references: [
        {title: 'Gillet–Soulé', href: 'https://www.numdam.org/item/PMIHES_1990__72__93_0/'},
        {title: 'Gubler–Künnemann', href: 'https://arxiv.org/abs/1406.7637'},
        {title: 'Mihatsch', href: 'https://arxiv.org/abs/2112.10018'},
      ],
    },
    {
      title: 'The metric on the algebraic isomorphism',
      body: 'Xia proves a Quillen–Deligne isometry for smooth projective Kähler fibrations. The adelic volume takes the algebraic map constructed by Eriksson and Freixas i Montplet. It uses the homogeneous analytic torsion of Burgos Gil, Freixas i Montplet and Liţcanu to measure this map with its marked output and corrected intersection metric.',
      source: ['R9', 'intro:literature'],
      references: [
        {title: 'Xia, Theorem 5.3', href: 'https://arxiv.org/abs/1710.09731'},
        {title: 'Eriksson–Freixas i Montplet', href: 'https://arxiv.org/abs/2509.05077'},
        {title: 'Burgos Gil–Freixas i Montplet–Liţcanu', href: 'https://arxiv.org/abs/1011.3702'},
      ],
    },
  ],

  goal: 'The conjecture seeks an isometry for controlled adelic perfect complexes in oriented smooth projective families, compatible with composition, eligible base change, exact triangles and controlled limits. This requires a finite-place realization of a single global regulator and an evaluation of the relative secondary correction, including its constant. The local core theory remains under development.',
};
