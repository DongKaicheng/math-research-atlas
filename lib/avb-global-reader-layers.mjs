// Each source identifies a fixed statement or section in the public reading editions.
const tex = String.raw;

export const globalReaderLayers = [
  {
    id: 'adelic-objects',
    title: 'Adelic objects and the global regulator',
    short: 'Adelic objects',
    summary: 'A rational section of a model line has a norm at every place. Changing that section acts on all its norms at once. This gives the first example of the global relation that a theory of adelic complexes must retain.',
    definitions: [
      {
        id: 'hermitian-model',
        term: 'Hermitian model bundle',
        body: tex`Let $K$ be a number field. An arithmetic model $\mathcal X$ is regular, integral, projective and flat over $\mathcal O_K$, with smooth geometrically integral generic fibre $X$. A vector bundle on $\mathcal X$ gives lattice norms on $X$ at the finite places. Smooth conjugation-invariant Hermitian metrics supply the norms at infinity. For a model line, a local lattice generator has norm one.`,
        source: ['R9', 'geo:model'],
      },
      {
        id: 'controlled-bundle-data',
        term: 'Controlled adelic bundle data',
        body: tex`Fix finitely many bundles and lines on $X$ and their identifications across regular flat projective models. For every line factor on every projective fibre product used in the characteristic expression, including each tautological quotient line, the metrics must be quotients of two nef model metrics on fixed rational lines. The positive factors have one common finite set of varying places, uniform local limits and common error bounds tending to zero. Their limits are nef. A tangent presentation used in the expression requires its own control.`,
        formula: tex`\overline N_{\alpha,k}=\overline N^+_{\alpha,k}\otimes(\overline N^-_{\alpha,k})^{-1}`,
        source: ['R9', 'lim:control'],
        recordId: 'AVB-000192',
      },
      {
        id: 'complete-model-complex',
        term: 'Complete model complex',
        body: tex`A presentation of a perfect object consists of a bounded complex of model vector bundles, its differentials, metrics on its terms and a specified derived identification with the object. A map that becomes an isomorphism on the generic fibre can have a cone with cohomology on a special fibre. That cohomology contributes to the finite determinant norm.`,
        formula: tex`\det E^\bullet=\bigotimes_i(\det E^i)^{(-1)^i}`,
        source: ['R9', 'arith:eq:marked-comparison'],
      },
      {
        id: 'arithmetic-character',
        term: 'Arithmetic K-class and characteristic classes',
        body: tex`On a regular arithmetic model the rational arithmetic group $\widehat K_0$ includes Hermitian bundles and smooth secondary classes. An exact sequence contributes its full Bott–Chern class. The arithmetic Chern character identifies this ring with the rational arithmetic Chow ring. In Chern roots $x_i$ the character and the Todd class have the following expressions, truncated at the weights required.`,
        formula: tex`\widehat{\operatorname{ch}}(\overline E)=\sum_i e^{x_i},\qquad \widehat{\operatorname{Td}}(\overline E)=\prod_i\frac{x_i}{1-e^{-x_i}}`,
        source: ['R9', 'arith:eq:chern-isomorphism'],
      },
      {
        id: 'marked-adelic-line',
        term: 'Marked line on the arithmetic point',
        body: tex`Fix a rational generator $s$. A lattice in $\mathbf Qs$ and a norm at infinity give the coordinates $u_p=-\log\lVert s\rVert_p$ and $g=-\log\lVert s\rVert_\infty^2$. After rational tensor powers the $u_p$ lie in $\mathbf Q\log p$ and have finite support. Replacing $s$ by $qs$ changes the entire tuple by a single principal relation.`,
        formula: tex`\rho(q)=\big((\operatorname{ord}_p(q)\log p)_p,\,-2\log|q|\big)`,
        source: ['R9', 'point:quotient'],
      },
    ],
    result: {
      title: 'One regulator gives the global degree',
      body: tex`Write $G=\mathbf Q^\times\otimes_{\mathbf Z}\mathbf Q$ and $S=(\bigoplus_p\mathbf Q\log p)\oplus\mathbf R$. Unique factorization and the product formula give the split exact sequence below. For the lattice $p^{-1}\mathbf Zs$ with $\lVert s\rVert_\infty=1$, the degree is $\log p$. Its $p$-coordinate vanishes in the native local quotient $\mathbf R/(\mathbf Q\log p)$. Reducing each place separately therefore loses the distinction from the trivial line.`,
      formula: tex`0\longrightarrow G\xrightarrow{\rho}S\xrightarrow{\ell}\mathbf R\longrightarrow0,\qquad \ell(u,g)=\sum_p u_p+\tfrac12 g`,
      source: ['guide', 'point-quotient'],
    },
    notes: [
      {
        title: 'Vertical cohomology in the determinant norm',
        body: tex`For a bounded finite free $\mathbf Z$-complex $C$ acyclic over $\mathbf Q$, let $s_C$ be its canonical acyclic section. The alternating lengths at $p$ determine its actual norm. This records the effect of an integral differential even when generic cohomology vanishes.`,
        formula: tex`-\log\lVert s_C\rVert_p=\log p\sum_i(-1)^i\operatorname{length}_{\mathbf Z_p} H^i(C\otimes\mathbf Z_p)`,
        source: ['R9', 'point:cone'],
      },
      {
        title: 'The higher finite comparison sector',
        body: tex`The higher construction starts with a supplied global arithmetic ring $A_0(X)$ and its single regulator. It uses actual characteristic forms on parameter families, calibrated full transgressions and the original mixed-primitive relations. Within that ring the classical model image and the admitted finitely supported secondary classes form a subring. Transport under a proper map also requires the independent relative correction and its full comparison law. The general controlled category of adelic perfect complexes in AVB-000218 remains open.`,
        formula: tex`A^{\mathrm{cmp}}_{\mathcal X}=\operatorname{im}\Phi_{\mathcal X}+a\!\left(\bigoplus_{v<\infty} B_{\mathcal X_v}\right)\subset A_0(X)`,
        source: ['R9', 'cmp:ring'],
        recordId: 'AVB-000218',
      },
    ],
    topics: [
      'arithmetic-classes', 'arithmetic-point-lattices', 'point-and-regulator',
      'model-line-sequence', 'model-line-potentials', 'weight-one-complex-comparisons',
      'supported-perfect-classes', 'full-test-current-calculus', 'boundary-bridge',
      'closed-secondary-algebra', 'proper-secondary-membership', 'finite-sector-comparison',
      'finite-sector-transport', 'finite-sector-descent', 'deligne-gillet-soule',
      'model-isometric-descent', 'finite-field-extension',
    ],
  },
  {
    id: 'metric-riemann-roch',
    title: 'Metric Riemann–Roch on arithmetic models',
    short: 'Metric Riemann–Roch',
    summary: 'Cohomology gives a determinant line with its integral lattice. Intersections give a second line with its own norm. The Riemann–Roch theorem computes the norm of the prescribed algebraic map between them, including the contribution from analytic torsion.',
    definitions: [
      {
        id: 'two-tower-witness',
        term: 'Two-tower witness',
        body: tex`A model map $f:\mathcal X\to\mathcal Y$ admits a witness if some $u:\mathcal Z\to\mathcal X$ makes both $u$ and $fu$ finite towers of projective bundles. Each stage has its defining model bundle and its specified projective-bundle identification. The equality of composites holds over $\mathcal O_K$.`,
        source: ['R9', 'geo:two-tower'],
      },
      {
        id: 'marked-direct-image',
        term: 'Marked direct image',
        body: tex`Choose a complete Hermitian output $H$ with an identification $H\simeq Rf_*E$ on the model, and a Hermitian presentation $B_f$ of the relative tangent complex. The finite determinant lattice is $\det H$. At infinity the independent arithmetic image of a class with secondary term $\eta$ uses the full homogeneous torsion $\mathcal T_f^h(E,H)$, with additive genus zero.`,
        formula: tex`F_f([\overline E]+a_{\rm GS}(\eta))=[\overline H]+a_{\rm GS}\big(f_*(\eta\,\operatorname{Td}(B_f))-\mathcal T_f^h(E,H)\big)`,
        source: ['R9', 'arith:def:direct-image'],
      },
      {
        id: 'characteristic-line',
        term: 'Characteristic intersection line',
        body: tex`For a family $b$ of relative dimension $n$ and an admitted expression $R$ of weight $n+1$, expanding $R$ in inverse Segre classes gives a tensor product $\Lambda_b(R)$ of Deligne pairings. The ranks and Chern classes of its actual bundle occurrences give a closed Euler correction $\gamma_b(R)$. This fibre characteristic number is independent of the smooth metrics. Its specified frame has finite norm one and infinite norm $\exp(\gamma_b(R)/2)$.`,
        formula: tex`I_b(R)=\Lambda_b(R)\otimes\mathbf1(-\gamma_b(R)/2)`,
        source: ['R9', 'met:corrected-line'],
      },
      {
        id: 'line-distribution',
        term: 'Evaluation of a line distribution',
        body: tex`A line distribution assigns intersection lines to characteristic polynomials, with comparison maps for changes of coefficients. To read the relative transformation for $f$, choose an outer family $b:\mathcal Y\to\mathcal S$ and a finite characteristic expression $P$ on $\mathcal Y$. Write $[\,\cdot\,]_j$ for the part of weight $j$. This evaluation produces the two lines in the theorem below.`,
        source: ['R9', 'intro:main'],
      },
    ],
    result: {
      title: 'The original Riemann–Roch arrow is an all-place isometry',
      body: tex`Suppose $f$ and $b$ have two-tower witnesses, with relative dimensions $d$ and $n$. Give the complete input, marked output and tangent presentation their chosen smooth Hermitian metrics. For each admitted $P$, multiply the source norm at infinity by $\exp(e_{b,P}(\mathcal T_f^h(E,H)))$, where $e_{b,P}(t)=\tfrac12\{b_*(t\,\omega(P))\}_{(0,0)}$ and $\omega(P)$ is its characteristic form. With the two independent endpoint metrics, the specified algebraic arrow of rational lines is then isometric at every place.`,
      formula: tex`I_b\big([\operatorname{ch}(H)P]_{n+1}\big)\xrightarrow{\ A_{f,b,P}\ }I_{bf}\big([\operatorname{ch}(E)\operatorname{Td}(B_f) f^*P]_{n+d+1}\big)`,
      source: ['R9', 'cal:main'],
    },
    notes: [
      {
        title: 'The determinant and its second calibration',
        body: tex`Taking $b=\mathrm{id}$ and $P=1$ gives the determinant map. Its source uses the complete integral output and has infinite norm $\lVert\cdot\rVert_{\det H}\exp((\mathcal T_f^h)^{(0,0)}/2)$. The same rational determinant map is isometric for a projective faithfully flat map of pure relative dimension between regular arithmetic models, smooth on the generic fibre, over $\mathbf Q$ or an imaginary quadratic field, with the stated marked data. A model unit relating the specified map to an isometry has absolute value one at the unique infinite place.`,
        formula: tex`\lambda^h_f(E)=\det Rf_*E\ \xrightarrow{\ \rho_f(E)\ }\ I_f\big([\operatorname{ch}(E)\operatorname{Td}(B_f)]_{d+1}\big)`,
        source: ['R9', 'det:calibration'],
      },
      {
        title: 'The Euler term on the arithmetic projective line',
        body: tex`Take $\mathbf P^1_{\mathbf Z}$ with its standard lattices, Fubini–Study metric on $\mathcal O(1)$ and quotient tangent metric. At $m=0$ the Deligne pairing contributes $5/24$ to the degree. The inverse Euler comparison subtracts $1/24$. For every integer twist the resulting homogeneous determinant has degree`,
        formula: tex`\widehat{\deg}\,\lambda^h(\mathcal O(m))=\frac{m^2}{4}+\frac m2+\frac16.`,
        source: ['guide', 'projective-line'],
      },
    ],
    topics: [
      'two-tower-models', 'tower-fibres', 'model-direct-image', 'characteristic-intersection-lines',
      'full-structural-norms', 'projective-bundle-calibration', 'evaluated-metric-riemann-roch',
      'determinant-calibration', 'transfer-descent', 'projective-subbundle-immersions',
      'duality-genus-comparisons', 'projective-space-determinants', 'projective-line-calculations',
    ],
  },
  {
    id: 'controlled-limits',
    title: 'Controlled limits of metrized lines',
    short: 'Controlled limits',
    summary: 'On a fixed family, twisting by line bundles produces infinitely many determinants. A finite grid of independently metrized determinants controls every integral twist. The same generic comparison maps must be used throughout the approximation.',
    definitions: [
      {
        id: 'controlled-approximation',
        term: 'Controlled adelic approximation',
        body: tex`Fix a finite tensor product of Deligne pairings, with its generic line identifications. Present each line in each slot as a quotient of two fixed rational lines with arithmetically nef model metrics. Use projective flat models of the stated pure relative dimensions. For each finite comparison of stages, supply a common flat family with normal integral base and source, the pulled-back lines and their marked pairing comparisons. One finite set $S_f$ contains all varying finite places. Outside it the models, markings and metrics agree with the reference data. The positive metrics are uniformly Cauchy at each place of $S_f$ and at infinity.`,
        source: ['R9', 'lim:control'],
      },
      {
        id: 'newton-grid',
        term: 'Determinant grid and Newton coefficient',
        body: tex`Fix the generic map $f$ of relative dimension $d$, a perfect object $E$ and $s$ lines $L_i$. Write $A_m=\det Rf_*(E\otimes\prod_i L_i^{m_i})$. For $D=d+1$ the grid is $\Gamma_D=\{\beta\in\mathbf N^s:|\beta|\le D\}$. Each Newton coefficient is itself a determinant. Its ordered line differences are two-term complexes with zero differential.`,
        formula: tex`M_\beta=\det Rf_*\!\left(E\otimes\prod_i(L_i-\mathcal O)^{\beta_i}\right),\qquad p_\beta(m)=\prod_i\binom{m_i}{\beta_i}`,
        source: ['R9', 'poly:newton-grid'],
      },
      {
        id: 'fixed-generic-arrow',
        term: 'Fixed generic comparison',
        body: tex`All stages identify with the same generic objects and use the same specified arrow $\rho:L\to M$. For independent source and target norms $\ell_k,\mu_k$, its defect is $\delta_{k,v}=\log\lVert\rho\rVert_{k,v}$. If the arrow is isometric at every stage, the uniform logarithmic distances between the source norms equal the distances between the target norms.`,
        formula: tex`\log(\ell_k/\ell_l)=\log(\mu_k/\mu_l)-(\delta_{k,v}-\delta_{l,v})`,
        source: ['R9', 'lim:fixed-arrow'],
      },
    ],
    result: {
      title: 'Finite-grid completion for all integral twists',
      body: tex`Take stages in either calibrated determinant domain, with complete marked outputs and fixed generic Newton maps. Suppose the independent norms on $\Gamma_D$ have integrable adelic limits, with one common finite set of varying finite places and uniform log-norm errors tending to zero at each relevant place. Then every $m\in\mathbf Z^s$, including negative twists, has an integrable determinant limit. The original Newton comparison is an isometry for those limits.`,
      formula: tex`\overline A_{m,\infty}\xrightarrow{\ \sim\ }\bigotimes_{\beta\in\Gamma_D}\overline M_{\beta,\infty}^{\,p_\beta(m)}`,
      source: ['R9', 'poly:completion'],
    },
    notes: [
      {
        title: 'The error at an arbitrary twist',
        body: tex`Let $d_v$ be the supremum of the absolute log-norm ratio on the fixed generic line and $\varepsilon_v(k,l)$ the largest grid bound for stages $k,l$. The signed finite differences giving $M_\beta$ have total absolute multiplicity $2^{|\beta|}$. Positive intersection-mass estimates furnish grid bounds under the controlled approximation above. Thus one obtains polynomial control of degree at most $D$ in the twist.`,
        formula: tex`d_v(A_{m,k},A_{m,l})\le\varepsilon_v(k,l)\sum_{\beta\in\Gamma_D}2^{|\beta|}\,|p_\beta(m)|`,
        source: ['R9', 'poly:all-twist-bound'],
      },
    ],
    topics: [
      'determinant-polynomial', 'controlled-pairing-limits', 'fixed-arrow-limits',
      'finite-grid-completion', 'maximum-metric', 'quillen-maximum-comparison',
    ],
  },
];
