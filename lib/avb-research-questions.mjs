// Each topic has one home in the mathematical reading order. Its original
// monograph, fixed chapter and proof anchors are retained by the source index.
export const researchQuestions = [
  {
    id:'divisors-and-metrics', title:'What does a metric add to a divisor?', short:'Divisors and metrics',
    overview:'A rational section determines a divisor. Its norm also assigns a weight to each analytic point away from that divisor. On a common positive-dimensional model the two books obtain the same weight and the same divisor identity on all compact actual tests. For a general cycle, the local construction identifies the Bott–Chern obstruction to prescribing its curvature.',
    formula:String.raw`D[g_s]+\delta_{\operatorname{div}(s)}=I\,c_1(\overline L)`,
    featured:'model-line-green-equation', caption:'The Green identity for a model line',
    topics:[
      'model-line-green-equation','model-line-potentials','actual-metrized-picard-group','common-actual-tests',
      'actual-tests-and-native-currents','full-test-current-calculus','actual-chow-calibration',
      'prescribed-green-curvature','support-and-residue-thresholds','model-line-sequence',
    ],
  },
  {
    id:'secondary-classes', title:'When do two Green representatives define the same intersection?', short:'Secondary classes',
    overview:'Taking a differential forgets part of a Green representative. At fixed cycle, a difference defines a secondary class modulo boundaries with primitives in the specified complex. The local arithmetic ring then imposes its native principal relations. On a single adelic coordinate the comparison allows primitives from the full current space. The comparison kernel describes exactly which actual secondary classes disappear there, before principal relations are imposed.',
    formula:String.raw`N=I^{-1}(J_C)/J_B`,
    featured:'original-secondary-boundaries', caption:'The kernel for original form boundaries and full current boundaries',
    topics:[
      'original-secondary-boundaries','geometric-secondary-normalization','closed-secondary-algebra','full-secondary-homotopy',
      'intrinsic-arithmetic-chow-ring','arithmetic-classes','original-product-primitives','intrinsic-comparison-kernel',
      'joint-geometric-domains','finite-green-hierarchies','higher-secondary-and-metric-descent','metrized-lines-and-flat-lifts',
      'boundary-bridge','relative-secondary-and-localization','critical-residues-and-marked-opens','exchange-and-supported-purity',
      'supported-perfect-classes','deligne-gillet-soule',
    ],
  },
  {
    id:'one-global-relation', title:'How do the local weights give a global degree?', short:'The global degree',
    overview:'At the arithmetic point, replacing a rational section by a multiple changes all its local weights at once. The product formula makes the sum of those weights independent of the section. Passing first to the arithmetic quotient at each finite place can erase a nonzero global degree. For a complete model complex the determinant lattice also records vertical cohomology.',
    formula:String.raw`\widehat{\deg}(L)=\sum_p u_p+\tfrac12g_\infty\qquad(K=\mathbf Q)`,
    featured:'point-and-regulator', caption:'The arithmetic point and the single rational-scalar regulator',
    topics:[
      'point-and-regulator','arithmetic-point-lattices','highest-weight-degree','transferring-top-normalization',
      'weight-one-complex-comparisons','finite-field-extension','finite-sector-comparison',
    ],
  },
  {
    id:'proper-images', title:'What survives a proper pushforward?', short:'Proper images',
    overview:'An intersection on a family should be comparable with its image on the base. Locally, the projection formula takes values in a cycle–current module. Arithmetic return requires the pushed curvature to be represented by a separately closed actual form. The adelic direct image keeps a marked complex and its secondary correction. A comparison of the two operations must specify how to evaluate that correction.',
    formula:String.raw`f_*(f^\natural x\cdot m)=x\cdot f_*m\quad\text{in }M_{\mathcal E}(X)`,
    featured:'proper-projection-and-return', caption:'The projection formula and its arithmetic-return criterion',
    topics:[
      'geometric-proper-recipient','proper-projection-and-return','proper-secondary-membership','model-direct-image',
      'point-blowup-return-obstruction','arithmetic-graph-pullback','flat-projective-transport','flat-calibration-and-correspondences',
      'two-tower-models','tower-fibres','composition-descent-and-birational-return','transfer-descent',
      'model-isometric-descent','finite-sector-transport','finite-sector-descent',
    ],
  },
  {
    id:'riemann-roch-isometry', title:'When is the original Riemann–Roch map an isometry?', short:'The marked isometry',
    overview:'The evaluated Riemann–Roch map compares two characteristic intersection lines. In its determinant specialization the source is the determinant of cohomology. For admitted two-tower model maps, the original arrow preserves the independent norms at every place with the homogeneous torsion correction. Projective bundles make its constants computable. On the local analytic side the projective formula has a relative curvature term with values in actual forms.',
    formula:String.raw`\lVert A_{f,h,P}\rVert_{v,\mathrm{corr}}=1\qquad(v\in M_K)`,
    featured:'evaluated-metric-riemann-roch', caption:'The evaluated isometry on its two-tower domain',
    topics:[
      'projective-line-calculations','projective-coefficients','characteristic-intersection-lines','projective-euler-and-base-change',
      'full-structural-norms','projective-bundle-calibration','coherent-projective-primitives','evaluated-metric-riemann-roch',
      'determinant-calibration','projective-space-determinants','projective-subbundle-immersions','duality-genus-comparisons',
    ],
  },
  {
    id:'variation-and-limits', title:'What do variation and approximation preserve?', short:'Variation and limits',
    overview:'Varying a metric changes an intersection by secondary terms. Energy and period pairings detect some of those changes, while fixed tests can miss entire directions. For determinants on a fixed generic fibre, integrable convergence on a finite grid controls every integer twist when the generic arrows are fixed and a common finite set contains the varying finite places.',
    formula:String.raw`\Gamma=\{\gamma\in\mathbf N^s:|\gamma|\le d+1\},\qquad \boldsymbol m\in\mathbf Z^s`,
    featured:'finite-grid-completion', caption:'From the determinant norms on the grid to all integral twists',
    topics:[
      'intersection-variation','determinant-polynomial','bounded-positive-differential-calculus','continuous-metric-hierarchies',
      'weighted-dirichlet-radical','controlled-pairing-limits','fixed-arrow-limits','finite-grid-completion',
      'maximum-metric','quillen-maximum-comparison','joint-scalar-detection','limits-of-finite-detection',
      'complete-periods-and-residual-diagonals','good-reduction-diagonal-test','faithful-divisor-periods','prime-exchange-and-higher-weights',
      'higher-weight-degree-one-annihilators','tate-diagonal-comparison','tate-characteristic-invisibility',
    ],
  },
];
