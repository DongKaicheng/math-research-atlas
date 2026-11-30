# Exact savings criteria and the completed pairing interface

Researcher B — 30 November 2026. Exploratory continuation of ED-PACKING in the Bedford–Taylor programme, edition v1.0.1. This is a bounded local research check, not proof acceptance or a publication.

## 1. Recovered inputs and the acceptance condition for this unit

B began with an absent workspace directory and resumed only the portable file `a/handoff-a.json`. No neighboring A notes, scripts, or conversation records were read. The runtime restored a new local run and branch. Its history contained one preceding argument:

- A, *Averaged dyadic savings for finite common minorants*, 10,387 bytes, SHA-256 `cda56e43ee57d2c90d576b47506d45b8869ad9aab9a1194d3f2b615f09045867`.
- Its step record is `6f5ce78c3cf9bf66627fa28148a4cad5408ceefce6167222d9b11a1dc685ecef`.
- The imported head checkpoint is `83bf45d3c4dc50823b6d32f8d04efd741257f65c25c2a784af3b559c6824f2b6`.

The complete A argument was read through `read-artifact`, rather than inferred from its overview. The following exact recovered sources support the present scope and dependency audit:

1. `source-06077725b3369543`, the 79,767-byte programme TeX, SHA-256 `06077725b33695439a120f98dd24aaae7fbff3c8a73b55a6e483fe3be7f47713`. Relevant locators are `def:background`, `eq:energy-domain`, `eq:mixed-energy`, `eq:mixed-holder`, `eq:strong-discrepancy`, `eq:ed-norm`, `eq:literal-ed`, `question:literal`, `eq:ordered-rooftop`, `eq:finite-rooftop-budget`, `eq:binary-rooftop`, and `eq:source-map`; also the bibliography entries Rchain, R12, and Rooftop.
2. `source-context`, 107,334 bytes, SHA-256 `7f615e0fb61d8442eaaee4ea0b64a953f7e632347c1b668bcf2dc4552ffd0eb3`. Its entries ED-PACKING, ED-ROOFTOP, NABT-000152, and O04 retain the open status and distinguish the sufficient routes from the literal-continuity question.
3. `source-f09fb0f75efdce5f`, the 15,804-byte single-probe source module, SHA-256 `f09fb0f75efdce5fd637e088a70262091ed650c13cb216b5611541b6e0de28d4`. The proof of NP9 invokes the “literal energy extension”; NP12 invokes the bounded mixed energy form on the completed difference space. These are dependency reports here, not complete proofs of those underlying interfaces.

The full source with hash `835cdc44e503ff623d0f41c046e19032dd1f2f82dcca16225e35534fbc53bacb` was also recovered and searched while checking the interface. It treats a particular torus background and cites its general literal fixed-source domination as an internal input. No result from that special geometry is used to justify a claim for arbitrary S below.

The source-support binding is `9fb1f5871de8d823ca66cb0241956a5e44dff8b4b6b42e778a6cf2f5a2e02ad3`. All mathematical inputs to this continuation came from the imported bundle. No fresh external theorem is invoked.

The acceptance condition for this bounded unit is to determine precisely what completes A's requested necessity argument: prove it from explicit hypotheses, or isolate the missing completed-cone interface. It is not to solve ED-PACKING or infer literal strong continuity from an unavailable packing theorem.

## 2. Scope and audit of A's existing argument

Retain the fixed finite extension K/Q_p with its original absolute value, the programme's analytic category, one strict Laurent box V, and one allowed extending background S. Set q=n-p=1 in arbitrary ambient dimension. Let C be the prescribed strong completion of negative potentials modulo the relative local outer-null ideal. Write B for its symmetric bilinear mixed energy, e(a)=B(a,a), and r(a)=sqrt(e(a)). The source-reported mixed bound is B(a,b)<=r(a)r(b). Finite sums remain in C.

The source-reported binary inequality is

    e(P_S(a,b)) <= 2(e(a)+e(b)).                         (S)

Finite rooftops are greatest common minorants for the relative quasi-everywhere order. No ambient classical representative of an arbitrary completed member is assumed.

A's tree identity is correct under these reported inputs. A balanced tree on m=2^k obstacles has the same root P_F=P_S(u_j:j in F) for every tree: for c in C, c is below the rooftop of two obstacles exactly when it is below each obstacle. Induction proves the same statement for every subtree. Summing (S) by levels and telescoping the resulting equalities gives A's product formula. A's passage from dyadic sets to arbitrary finite cardinality is also valid: the sum of finitely many negative block minorants is below each block minorant, while the symmetric bilinear mixed bound gives r(a+b)<=r(a)+r(b). This does not require antitonicity of e.

The quantifier limitation in A is real. Its property (D) concerns every dyadic subset of one row. The recovered programme states only that a weaker subsequence packing criterion exists and cites Rchain/Rooftop for its exact formulation and proof. Those full proofs are absent from the handoff. A's stronger conditional lemma therefore does not settle the printed literal-continuity question.

## 3. The exact completed-Borel interface that gives antitonicity

Use the following explicit interface:

**(P)** For every b in C, its completed source measure mu_b is positive and annihilates the relative null ideal. For every a in C the literal Borel integral is finite and

    B(a,b) = integral_V (-a) d mu_b.                    (P)

Thus changing a representative on a relative null set does not change this integral. This is stronger information than the existence of an abstract continuous bilinear extension of B. It also specifies that the formula holds with completed Borel weights, not only classical weights or compact smooth tests.

**Conditional order lemma.** Under (P), a<=_rel b<=_rel 0 implies e(a)>=e(b).

**Proof.** Since mu_b is positive and annihilates the exceptional relative-null set, the order inequality gives

    e(b) = integral (-b) d mu_b
         <= integral (-a) d mu_b
          = B(a,b)
         <= sqrt(e(a)e(b)).                            (5)

All integrals are legitimate finite integrals by (P) and the mixed bound. If e(b)=0 the conclusion follows from e(a)>=0. Otherwise divide (5) by sqrt(e(b)) to obtain sqrt(e(b))<=sqrt(e(a)). This proves the claim directly for completed Borel classes. No order-preserving approximation of a and b is invoked. QED.

The programme's `eq:mixed-energy` prints the integral formula in the first-energy discussion, while `eq:source-map` prints a literal completed source functional. The NP9 proof explicitly invokes a “literal energy extension.” These passages explain exactly which established interface should supply (P). They do not reproduce the underlying R11/R12 completion proof, including null-set insensitivity and the extension to every completed Borel weight. B therefore does not mark (P) as independently re-established from the bundle. The completed order lemma is proved conditionally on this named interface, and its proof identifies the entire missing application in one place. A classical order inequality alone is not silently promoted to the completion.

## 4. A sharp upper bound on aggregate savings

Assume (P). For one merge p=P_S(a,b), the order lemma and the defining inequalities p<=_rel a,b give

    e(p) >= max(e(a),e(b)) >= (e(a)+e(b))/2.            (6)

Together with (S), this implies, when e(a)+e(b)>0,

    0 <= 1-e(p)/(2(e(a)+e(b))) <= 3/4.                 (7)

The upper constant 3/4 cannot be decreased: take a=b of positive energy, for which P_S(a,a)=a and equality holds. This is an actual formal rooftop identity, unlike a scalar recurrence used only to test a proof.

Let E_l be the sum of node energies at level l of a balanced tree, with E_0 the leaf sum and E_k=e(P_F). Summing (6) and (S) over the pairs gives

    E_(l-1)/2 <= E_l <= 2E_(l-1).                      (8)

If E_0>0 all levels are positive, so A's aggregate saving

    delta_l = 1-E_l/(2E_(l-1))

lies in [0,3/4]. In particular the possible zero-level branch in A cannot occur on a positive-energy family once (P) is available. If E_0=0, (S) gives E_l=0 for every l and no quotient is needed.

## 5. A tree-invariant logarithmic defect and an exact criterion

For E_0>0 and positive levels define

    Gamma(F,T)  = sum_(l=1)^k delta_l,
    Lambda(F,T) = sum_(l=1)^k -log(1-delta_l),
    a_F         = E_0/m,
    rho(F)      = r(P_F)/m,                 m=2^k.

A's telescoping identity gives

    rho(F)^2 = a_F exp(-Lambda(F,T)),
    Lambda(F,T) = log(m E_0/e(P_F)).                   (9)

Unlike Gamma, Lambda is exactly independent of the balanced tree. The root and the leaf energy sum are independent of the tree. Identity (9) requires only A's product calculation; it does not require (P). Without (P), if a level first becomes zero, define Lambda=+infinity and exp(-Lambda)=0, so the first identity still applies.

Under (P), put C_0=(4/3)log(4). For 0<=t<=3/4, convexity of -log(1-t), its value zero at t=0, and the secant to t=3/4 give

    t <= -log(1-t) <= C_0 t.

The left inequality also follows by integrating 1/(1-t)>=1. Thus

    Gamma <= Lambda <= C_0 Gamma.                      (10)

Suppose the relevant leaf energies satisfy fixed bounds

    0 < m_0 <= e(u_j) <= M < infinity.                 (11)

Then (9) and (10) yield the two-sided estimate

    sqrt(m_0) exp(-C_0 Gamma(F,T)/2)
        <= rho(F)
        <= sqrt(M) exp(-Gamma(F,T)/2).                 (12)

Consequently, for any sequence of dyadic families F_k of size 2^k and any associated balanced trees T_k,

    r(P_(F_k))/2^k -> 0
        if and only if Gamma(F_k,T_k) -> infinity.     (13)

This answers A's necessity question under the precise completed pairing interface. It also shows that divergent savings do not intrinsically depend on finding a special tree once the desired root estimate is known. One favorable tree may still be much easier to estimate geometrically.

The uniform version preserves A's quantifiers. Set

    U_k = sup_{F: |F|=2^k} r(P_F)/2^k.

Under (P) and (11), the following are equivalent:

1. U_k tends to zero.
2. A's property (D) holds: there is g(k)->infinity such that every such F has at least one balanced tree with Gamma(F,T)>=g(k).
3. The infimum of Gamma(F,T) over all such F and all their balanced trees tends to infinity.

Indeed, (2) implies (1) by A's estimate, while (1) and (9)--(10) give, for every F and every T,

    Gamma(F,T) >= (1/C_0) log(m_0/U_k^2) -> infinity.

For small k a negative right side may be replaced by zero. The implication (3) to (2) is immediate. This is a uniform statement about the same row, not a substitution for the unavailable weaker subsequence criterion.

There is also an exact bridge from rooftops to arbitrary common minorants. If w_F is any common minorant, the greatest-minorant property gives w_F<=_rel P_F. The order lemma yields r(P_F)<=r(w_F). Therefore, under (P) and (11), A's (D) is equivalent to the existence of a uniform bound b(m)=o(m) for some common minorant of every finite set of m row indices: the forward implication is A's arbitrary-cardinality construction, and the reverse implication follows by comparing with P_F and applying the dyadic equivalence. In this conditional regime the stronger finite-family route has an exact savings characterization.

For a strongly convergent row with positive limit energy, the source-reported convergence e(u_j)->e(u)>0 supplies (11) on a tail. Thus the positive lower bound in A's proposed next step is automatic on the tails of the nonzero-energy case. This does not construct the divergent savings on those tails.

## 6. Why the missing hypotheses matter

The binary upper bound alone does not make Gamma divergence necessary. Consider scalar recurrence data, not asserted actual rooftops: for a depth-k tree set E_0=2^k, choose

    delta_1=1-exp(-k),    delta_l=0 for 2<=l<=k,
    E_l=2(1-delta_l)E_(l-1).

All levels are positive and satisfy 0<=E_l<=2E_(l-1). One can assign equal energies to all nodes of each level, so these are compatible scalar pair-merge data. But

    Gamma=1-exp(-k)<1,
    Lambda=k,
    sqrt(E_k)/2^k=exp(-k/2)->0.

This is a counterexample to deducing necessity from the recurrence upper bound alone. It is not a counterexample to actual Bedford–Taylor rooftops: it violates the lower bound (8) for large k. The order/pairing interface is precisely what excludes this loophole.

The lower leaf-energy condition also cannot simply be deleted. Even with delta_l bounded away from 1, (9) allows rho(F) to tend to zero because a_F tends to zero while Lambda stays bounded. For strongly convergent rows of zero limit energy, the original literal continuity question already has a direct observation: `eq:ed-norm` gives ||u_j||_ed=r(u_j)->0, and for a literal positive datum mu,

    integral |u_j| d mu = -integral u_j d mu
                       <= C_mu r(u_j) -> 0.

If the limiting cone class has e(u)=0, it is the zero class because the programme calls the difference norm a norm; the measure's null-set condition makes the representative choice harmless. The present necessary-savings criterion is deliberately confined to the nonzero-energy regime and is not claimed for zero-energy rows.

## 7. Mathematical delta, unresolved obligations, and next action

The delta beyond A is the explicit completed-Borel order argument (5), the sharp aggregate cap delta_l<=3/4, the tree-invariant logarithmic defect (9), the two-sided comparison (12), and the uniform necessary-and-sufficient savings criterion under (P). The necessity statement also identifies a concrete scalar failure if only A's binary upper bound is retained. These are conditional mathematical deductions, not a novelty claim or a solved programme entry.

The unresolved obligations are specific:

- Recover the exact general R11/R12 literal energy extension proving (P), including positivity, annihilation of the relative local outer-null ideal, finite literal pairing with every completed weight, and equality with the continuous mixed-energy extension. The current bundle reports the interface but omits its full proof. Neither the ordinary classical formula nor the special torus source module is a replacement.
- Construct a divergent savings estimate for actual fixed-S strongly convergent nonzero-energy rows with the required subsequence quantifiers. None of (5)--(13) establishes that construction.
- Recover the full Rchain/Rooftop packing reduction before applying any finite-family budget to literal strong L1 continuity at nonzero limits, especially for permitted data of infinite total mass.
- Independently review the new conditional argument before any project acceptance. This session is an independent continuation of A's note, but the author of this note is not an independent reviewer of its own new deductions.

The immediate next step is source retrieval for (P). If its printed theorem matches the four required clauses, the proof here discharges A's antitonicity obligation and makes its savings criterion exact on positive-energy tails. If it does not, the missing clause is the new precise completion-interface obligation. In either case the geometric savings construction remains open.

## 8. Recovery and usage limits

Every byte actually used for the conditional deductions and the source audit was recovered from A's portable bundle through the runtime. The imported six source objects and A's full argument were available without A's conversation. The complete underlying proof bytes needed to claim an unconditional general completion theorem were not present. “Fresh recovery succeeded” therefore means exact recovery of the declared bundle and of this conditional research unit; it does not mean recovery of all cited mathematical foundations.

The current ChatGPT client supplied the reasoning; the session model label is GPT-6 Astra Pro. No alternative provider or model-diversity claim is made. The runtime made no model API request. Actual token use and model billing were not available; usage is recorded as unavailable with null counters, not zero. There was no public post, canonical source edit, or mathematical acceptance transition.
