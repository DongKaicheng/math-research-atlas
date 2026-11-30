# Averaged dyadic savings for finite common minorants

Researcher A — 30 November 2026. Exploratory mathematical note; not an accepted project result. Focus: ED-PACKING in the Bedford–Taylor programme, edition v1.0.1, frozen context release 2026-11-30-research-agent-r1.

## 1. Exact inputs and scope

The bound source `source-06077725b3369543` is the complete programme TeX, SHA-256 `06077725b33695439a120f98dd24aaae7fbff3c8a73b55a6e483fe3be7f47713`. Relevant locators are `def:background`, `eq:energy-domain`, `eq:mixed-energy`, `eq:mixed-holder`, `eq:strong-discrepancy`, `eq:ed-norm`, `eq:literal-ed`, `question:literal`, `eq:ordered-rooftop`, `eq:finite-rooftop-budget`, and `eq:binary-rooftop`. The exact context is `source-context`, SHA-256 `7f615e0fb61d8442eaaee4ea0b64a953f7e632347c1b668bcf2dc4552ffd0eb3`; its entries ED-PACKING, ED-ROOFTOP, NABT-000152 and O04 distinguish the open target from known sufficient routes.

Fix the source's finite extension K/Q_p and its original absolute value, its analytic category, one strict Laurent box V, and one allowed symmetric middle-positive separately closed background S defined near the compact box closure. Restrict this note to remaining degree q = n-p = 1, without restricting ambient dimension. Write C for the specified strong completion of negative potentials modulo the relative null ideal. Thus r(v) = e(v)^(1/2), and on this cone the source's symmetric mixed energy B is bilinear with e(v) = B(v,v) and B(v,w) <= r(v)r(w). Finite sums stay in C. Relative inequalities below are inequalities of the Borel classes outside the relative null ideal.

The programme reports existence of finite rooftops P_S, defined as greatest common minorants in C, and the sharp bound

    e(P_S(a,b)) <= 2(e(a)+e(b)).                         (S)

It reports that repeated use reaches quadratic worst-case energy growth, and leaves sublinear root budgets open in general. This note uses those source-reported inputs; it does not reprove their underlying manuscript proofs. It does not use an external theorem or a new published citation.

The analysis below proves a conditional reduction. It is not a construction of the missing savings for an actual strongly convergent row. All additional hypotheses are stated in section 3.

## 2. An exact identity for a balanced tree

Let F be a set of 2^k indices from a row (u_j) in C. Choose a balanced binary tree on those obstacles. Level zero consists of the leaves. Each level-l node, 1 <= l <= k, is the rooftop of its two children. The root is P_S(u_j : j in F): an element lies below a parent exactly when it lies below both children, so induction identifies the parent with the greatest minorant of all its descendant leaves. This also proves independence of the final root from the chosen tree, though the intermediate quantities depend on the tree.

Let E_l be the sum of the energies at level l, so E_0 = sum_{j in F} e(u_j) and E_k is the energy of the root. By (S),

    0 <= E_l <= 2 E_(l-1).

If E_(l-1) > 0, define the aggregate relative saving

    delta_l = 1 - E_l/(2 E_(l-1)) in [0,1].

This is the energy-weighted average of the individual binary savings. Indeed, for children a,b with e(a)+e(b)>0, set

    delta(a,b) = 1 - e(P_S(a,b))/(2(e(a)+e(b))).

Then delta_l is the weighted average of these delta(a,b), with weights e(a)+e(b). Parents whose two children have zero energy have zero energy by (S) and contribute nothing. No lower bound on every individual merge is needed.

If E_l ever vanishes, all subsequent E's vanish by (S), and the root already has zero energy. Otherwise telescoping gives the exact identity

    e(P_S(u_j : j in F)) = 2^k E_0 product_(l=1)^k (1-delta_l).       (1)

For a row with e(u_j) <= M and Gamma(F,T) = sum_(l=1)^k delta_l, it follows from 1-t <= exp(-t) that

    r(P_S(u_j : j in F)) / 2^k
        <= sqrt(M) exp(-Gamma(F,T)/2).                              (2)

Here T records the chosen balanced tree. In the zero-energy case the right conclusion is immediate, and no division by zero is used. Strong convergence supplies a finite M because the source's `eq:strong-discrepancy` states that energy converges along a strong row.

## 3. A sufficient dyadic condition, including arbitrary cardinalities

Consider the following additional property of one selected row, always for the same S:

**(D)** There is a function g from the positive integers to [0,infinity), with g(k) tending to infinity, such that every finite subset F of this row with cardinality 2^k admits a balanced tree T for which either a level has zero total energy or Gamma(F,T) >= g(k).

The function g may depend on S and the selected row. Property (D) requires uniformity over the dyadic subsets of that one row; it does not assert uniformity over backgrounds. This is a stronger quantifier choice than merely obtaining a favorable tree for one prefix at each length.

**Conditional finite-family lemma.** Assume (D) and e(u_j) <= M. There is a scalar function b(m)=o(m) such that every finite set F of m indices has a common minorant w_F in C with r(w_F) <= b(m).

**Proof.** Put alpha_0=1 and alpha_k=exp(-g(k)/2) for k>=1. If m=2^k, take the tree root, obtaining r(w_F)<=sqrt(M)m alpha_k from (2). For a general m, write its binary expansion as m=sum_{k in A}2^k, with each exponent used at most once. Partition F into disjoint sets F_k of those sizes. Take a rooftop w_k for each block, using (D), and set w_F=sum_{k in A}w_k. All representatives are nonpositive. Hence w_F<=w_k<=u_j for j in F_k, outside the finite union of the relevant null sets. Thus w_F is an actual common minorant in C.

The mixed-energy bound gives

    e(a+b)=e(a)+2B(a,b)+e(b) <= (r(a)+r(b))^2,

so r is subadditive on C, also for finite sums. Consequently

    r(w_F) <= sqrt(M) sum_{k in A}2^k alpha_k.                        (3)

This construction does not require an unquoted order monotonicity theorem for energy; it bounds the chosen sum minorant directly. To see uniform sublinearity, choose K so that alpha_k<=epsilon for all k>=K. The total contribution from k<K is at most 2^K-1, and the other contribution is at most epsilon m. Thus the right side of (3), divided by m, is at most sqrt(M)((2^K-1)/m+epsilon). First let m tend to infinity and then epsilon tend to zero. This proves the lemma. If M=0, every leaf and resulting minorant has zero energy and the conclusion is immediate. QED.

For example, a sufficient scale-dependent estimate is

    delta_l >= c/(l+1) for 1<=l<=k, with fixed 0<c<=1,

uniformly for one admissible tree for every dyadic F. Then Gamma>=c(H_(k+1)-1), so dyadic roots are O(2^k/(k+1)^(c/2)). Equation (3), splitting at K=floor((log_2 m)/2), gives for arbitrary m

    r(w_F) = O(m/(log(m+1))^(c/2)).                                  (4)

Constants may depend on c and the row's energy bound. Estimate (4) is sublinear but allows energies almost quadratic in m. It therefore asks substantially less of a construction than the cardinality-independent linear energy estimate displayed at the programme's `eq:finite-rooftop-budget`.

## 4. A precise failed shortcut

Strict improvement in every finite tree does not supply the needed divergence. As a scalar recurrence test, take 2^k leaves of energy 1 and arrange equal node energies on each level with

    E_l = 2(1-1/k) E_(l-1), 1<=l<=k, k>=2.

Each step has a strictly better aggregate coefficient than 2, but Gamma=1. Formula (1) yields

    sqrt(E_k)/2^k = (1-1/k)^(k/2) --> exp(-1/2),

not zero. These scalar data satisfy the recurrence bounds; they are not asserted to arise from actual Bedford–Taylor rooftops and are not a counterexample to ED-PACKING. They show exactly why a proof using only positive finite-tree savings, with no quantitative control as tree depth grows, is incomplete.

Likewise, strong closeness of the original leaves does not by itself justify a saving for high-level merges: their inputs are block rooftops, whose continuity is part of the open issue. A fixed-depth limit cannot silently be made uniform in unbounded tree depth. The changing-background sharpness examples reported in the source do not disprove (D) for one fixed S.

## 5. Handoff obligations

The bounded advancement is the aggregate-saving identity (1), its sufficient quantitative consequence (2), and the construction (3) of common minorants for every finite cardinality. The source already states the critical quadratic obstruction and the sufficient-role status of packing; this note does not claim those facts as new.

**Immediate next mathematical obligation for researcher B.** Determine whether, in this exact completed cone, the source inputs justify the antitonicity statement a<=b<=0 implies e(a)>=e(b). If yes, prove the resulting uniform upper bound delta_l<=3/4 and use it to decide whether divergence of Gamma is also necessary for dyadic sublinear roots on rows whose leaf energies have a positive lower bound. Supply the actual completed-Borel pairing argument or retain antitonicity as an explicit additional premise. In particular, do not import an order inequality for classical representatives without proving that it survives the strong completion and relative-null quotient. This would turn the sufficient averaged-saving test into an exact test in the nonzero-energy regime, or expose its missing support.

**Geometric obligation still open.** For each fixed-S strong row and the subsequences required by the existing packing criterion, construct further subsequences and balanced trees satisfying an appropriate divergence estimate. The present stronger property (D) would suffice for uniform finite-family budgets, but has not been established. Savings may be averaged over a level rather than required at every node; that is the potentially useful latitude provided here.

**Source-interface obligation still open.** Before deducing literal L1 continuity, recover the exact weaker subsequence criterion referenced as Rchain/Rooftop in the programme. Its complete proof is omitted from this starter bundle. Check its row and subsequence quantifiers against the proposed construction. No claim about all literal energy-dual data, especially at nonzero limits or with infinite total mass, follows merely from this note's algebra.

No independent proof acceptance, novelty claim, publication, model-provider diversity, measured token usage or measured bill is asserted.
