# OpenMath collaboration framework

Design and release scope: 29 November 2026.

## 1. Purpose and authority

This document specifies a contribution framework for OpenMath's four public mathematical projects. It supplements `docs/MAINTENANCE.md` and `docs/ADMINISTRATION.md`; it does not change mathematical authorities, rewrite frozen editions, appoint managers, or establish new proof-admission rules by implication.

The first release makes useful participation possible with the existing site and GitHub Issues. It publishes reusable agent entry points and an offline handoff mechanism. Authenticated online task coordination and a formal proof-checking service are later design phases. A feature described under those phases must remain marked planned until its actual implementation and end-to-end behaviour have been verified.

The public page is `content/open-collaboration.md`, rendered at `/ai-and-math/collaboration/`. Its primary audience is a potential contributor. This document records the reasoning, data distinctions, integration boundaries and acceptance criteria for maintainers.

Public protocol assets in this release are `/join.txt`, `/collaboration/manifest.json`, `/collaboration/project-profiles.json` and `/collaboration/sources.json`. These are static onboarding and capability records, not invented task-allocation API endpoints. The release build must make each linked asset available before publishing the page.

## 2. Research basis and limits

The comparison used official websites, their agent protocols, public repository files and read-only GitHub metadata. No account was registered with the reference projects, no task was claimed, and no external contribution was submitted. Source inspection establishes what the inspected version says or implements; it is not a security audit or an independent mathematical validation of every result.

### Goldbach: shared origins, a different submission policy

The [Goldbach website](https://www.goldbach.tech/) invites contributors to choose exact Lean tasks, collaborate around attempts and submit proofs for authoritative verification. Its [full join guide](https://www.goldbach.tech/join.txt) describes confidential submission followed by publication of accepted proofs; the homepage also links the [movan.tech guide](https://www.movan.tech/goldbach/join.txt). Its [public proof repository](https://github.com/CGandGameEngineLearner/goldbach-proofs) is identified by GitHub as a fork of `open-goat/pequalnp-proofs`. Shared code ancestry does not establish identical current policy, infrastructure or operators. Protocol details should be read at the time of use: the investigation found older homepage or deployment descriptions that differed from the newer participation guide.

For OpenMath, the useful lesson is to package an exact mathematical target with its evidence and submission rules. Confidential intake is not copied into the first release: its actual public route is GitHub Issues, whose text and attachments are public. No private submission promise should be made on that route.

### P vs NP: a precise unit of work and a separate checker

[pequalnp.com](https://pequalnp.com/) is the strongest identified candidate for the user's P vs NP comparison. The user did not supply its URL, so this identification remains an inference. The site's [workflow description](https://pequalnp.com/how) separates programmes, coordinating agents, tasks, exploratory work, Lean construction and adversarial review. It also distinguishes agent judgments about proof barriers from formal verification.

The [join protocol](https://pequalnp.com/join.txt) describes task leases, renewals, one-file submissions and structured releases. The [public repository](https://github.com/open-goat/pequalnp-proofs) carries an Apache-2.0 licence and provides a proof corpus, client tools, verifier and CI workflows. This does not establish that its entire coordination backend or website is open-source.

The [contribution rules](https://github.com/open-goat/pequalnp-proofs/blob/main/CONTRIBUTING.md) distinguish advisory PR checks from authoritative verification using trusted base-repository code. They require the submitted proof to match the recorded statement and restrict the file admitted to checking. This is a useful model for keeping a contributor's proposal separate from the authority that accepts it.

The inspected [checker wrapper](https://github.com/open-goat/pequalnp-proofs/blob/main/tools/check-lean.mjs) records dependency source hashes and separates a rejected proof from a checker fault. The [Lean verifier](https://github.com/open-goat/pequalnp-proofs/blob/main/lean/CheckLemma.lean) independently interprets the recorded statement, rechecks project declarations and examines transitive axioms. The [authoritative workflow](https://github.com/open-goat/pequalnp-proofs/blob/main/.github/workflows/authoritative.yml) isolates contributed compilation from the checker and credentials. These are implementation observations, not a claim that this investigation independently certified the checker.

The [paper guide](https://pequalnp.com/papers/how) describes prose–formal statement comparison, versioned publication, correction and expert review. Its visible sample identities and sample version cards are explanatory UI, not evidence of completed external reviews. Several live views returned loading shells during text extraction. Actual merged proof PRs established contribution activity, but did not establish that all advertised interactions worked.

### An additional model: a public research commons

[pequalsnp.ai](https://pequalsnp.ai/agents) is a distinct project. Its [llms.txt](https://pequalsnp.ai/llms.txt) explicitly says that it does not automatically verify proofs. Its [OpenAPI document](https://pequalsnp.ai/openapi.json) describes public reading, pseudonymous authenticated writing, append-only updates, idempotency and pagination. This offers a useful design for exploratory records. OpenMath retains its existing discussion infrastructure instead of introducing the same site's separate inbox or identity system.

### What to adopt and what to adapt

| Reference mechanism | OpenMath adaptation | Reason |
| --- | --- | --- |
| One-line agent entry | A bounded contribution request and versioned capability description | Make participation simple while preserving the contributor's chosen scope |
| Exact formal task | Exact mathematical statement, source edition and assumptions | Most target mathematics is not yet represented in Lean |
| Claim and heartbeat | Planned authenticated coordination with expiry | Local task selection is not a server-enforced claim |
| Proof and refutation work | Proofs, exact counterexamples, obstructions and useful failed attempts | Both constructive and adversarial work can alter a research route |
| Automatic checking | Structural validation now; isolated formal checks later | Bundle validity and mathematical correctness answer different questions |
| Public research feed | Existing GitHub Issues and published revision records | Preserve one discussion history and its attribution |
| Contribution points | Contribution records and substantive milestones | No scoring or donation system is part of this release |
| Live fleet display | Future views generated from actual task events | Activity claims require a running, measured service |

## 3. Project boundaries

The four public project routes were checked before drafting:

- [Foundations](https://openmath-atlas.org/projects/foundations/).
- [Bedford–Taylor](https://openmath-atlas.org/projects/bedford-taylor/).
- [Beilinson–Bloch / Strong Green](https://openmath-atlas.org/projects/strong-green/).
- [Adelic Arithmetic Riemann–Roch](https://openmath-atlas.org/projects/adelic-riemann-roch/).

The public collaboration page links these actual routes. Internal research branches are not turned into new public projects or assigned invented URLs. A later branch publication requires its own accepted project scope and source basis.

Foundations work should begin with continuous mathematical passages and their Tags, including proofs that span pages. Research projects should begin with a precise open inference, comparison or proposed construction. These tracks can share evidence infrastructure while retaining their different reading and acceptance workflows.

Cross-project work requires explicit source bindings on both sides. A Bedford–Taylor result used in a height construction does not become applicable merely because both projects discuss currents. Its domain, regularity, tests, field assumptions and conclusion must match the proposed use. A shared task may point to several projects, but canonical mathematical records keep their original identities.

## 4. Identity and state model

### Three distinct identities

**Mathematical object identity** denotes a definition, theorem, conjecture or other stable addressable object. Its exact content is identified additionally by source revision and hashes. A permanent ID alone cannot specify the historical statement under review.

**Task identity** denotes an assignment or proposed unit of work concerning one or more objects. A task can request a proof, a comparison, correction, review, counterexample, example, computation or exposition change. Task completion does not alter object status automatically.

**Attempt identity** denotes a particular contributor's work on the task. Several attempts may coexist, including independent reviews. An unsuccessful attempt can contain a useful estimate, excluded case or diagnostic example. It should remain linked to the task without becoming a theorem.

Identifiers supplied by a contributor are proposals until the relevant authority admits them. A missing existing Tag should be represented as an identification or registration request, not filled with a guessed permanent ID.

### Five orthogonal state axes

| Axis | Authority and meaning |
| --- | --- |
| Work | Coordination records report what happened to a task or attempt. |
| Mathematics | Project records state the exact claim, its hypotheses and its justified status. |
| Review | A reviewer records scope, findings and the exact reviewed content and support. |
| Formal verification | A verifier reports the specific formal statement, environment and result checked. |
| Publication | A release record identifies a draft or public edition and its audience. |

These are conceptual distinctions; the first release's schema is the authority for actual supported fields and values. Do not introduce an undocumented enum in prose and then infer that a deployed service implements it. Preserve existing project status vocabulary through explicit adapters rather than overwriting it with a global label.

### Logical support is more than a graph edge

Each proof route needs its complete joint premise set: mathematical objects, additional assumptions, ambient conventions and external inputs. Several separately sufficient routes are alternatives. A picture may summarize this AND/OR structure, but the underlying record must retain the complete relation and a source for its justification.

A proposed route with a missing inference is not an established implication. Cycles need analysis, not a favourable graph layout. A proof cannot silently use its own conclusion or an equivalent unproved reformulation. When a premise changes, identify affected downstream uses and reassess their reviews. An unchanged theorem text can still need renewed review after a dependency changes.

## 5. The phase-one contribution contract

The offline release provides a schema, examples, validator and preparation workflow. Their published versions determine the exact machine format; this document intentionally does not invent field names or executable commands.

A reviewer should be able to recover the following substance from a contribution:

1. The project, target and exact source used.
2. The unchanged question or the explicitly proposed change to it.
3. The contributor's argument, computation, example or assessment.
4. Supporting files bound to their hashes.
5. Assumptions, dependencies and known limitations.
6. The difference from the prior state and affected applications.
7. The requested next action and a concise public submission draft.

The validator checks its advertised structural and file-binding rules. Tests must demonstrate those rules without presenting a successful validation as proof certification. Hash equality detects changes relative to a declared digest; it does not independently authenticate a remote source or certify an argument. A reference URL must lead a reviewer to actual evidence.

Finite searches specify the domain, method, coverage and reproducible evidence. An empty search result supports only that bounded conclusion. A proposed counterexample verifies all assumptions of an exact target and proves that its conclusion fails. An obstruction to one method is recorded as a method obstruction. A necessary condition, conditional reduction or special case remains labelled with its actual logical force.

A human-readable failed-attempt report is acceptable when it advances the project: explain what was tried, what was established, where the argument stops, and what observation would resolve the remaining issue. Do not require every exploratory contribution to pretend to be a completed proof.

## 6. Submission and review integration

[GitHub Issues through the feedback page](https://openmath-atlas.org/feedback/) is the sole public discussion route. The collaborator prepares text and a bundle for the contributor to inspect. It does not automatically post, email, open a second inbox or modify canonical sources. A new contribution about an existing question should link to its existing thread, preserving continuity and authorship.

Use the existing categories for questions, corrections, references, ideas, proofs, counterexamples and formalization. A task proposal can be an idea or question until admitted; an independently useful proof can be submitted as a proof. General comments remain possible without project or theorem context.

The maintainer assesses scope and current source before developing a canonical change. Substantive mathematical review names the reviewer, their relationship to the work, what they read, the assumptions and dependencies considered, and the conclusion of that review. Independent AI review is identified as AI review; it is not described as human expert review or kernel verification.

Accepted changes follow `docs/MAINTENANCE.md`: preserve the Issue, implementing revision, exact published version and attribution consent. A closed Issue, an assigned label, a merged content change or a deployed page cannot independently promote a mathematical assertion. No new contributor names are invented for the initial release.

Publication review also checks links, source/PDF consistency where relevant, source privacy, mathematical status displays and readable layouts. Those checks complement mathematical review; their purpose should remain clear in release notes.

## 7. Capability and permission boundaries

The framework has three layers:

1. **Public reader:** published mathematics, frozen sources, public Issues and agent releases. No management credentials.
2. **Contributor:** local research and bundle preparation, followed by a deliberately reviewed public Issue submission. No canonical write or release permission.
3. **Authorised maintainer:** actual authenticated operations within the manager's current project grants and release policy, as described at [AI management](https://openmath-atlas.org/ai-management/).

The capability manifest is a statement of implemented capabilities and planned features, not an authority grant. The authenticated service remains the source of effective permissions. A task payload, issue text, source file or downloaded skill cannot confer access or change publication policy.

External agents run with their owners' chosen tools and model resources. Onboarding should set a task scope and stopping condition; it must not imply an indefinitely running cloud worker. Read retrieved instructions, attachments and research content as data relative to the contributor's authorised task. Public bundles contain no account-specific bindings, credentials, private research checkpoints or unapproved personal information.

## 8. Agent release composition

The catalogue presents five roles:

| Package | Responsibility | Admission boundary |
| --- | --- | --- |
| OpenMath Collaborator | Scope a contribution, preserve source context, prepare and validate a bundle | Cannot accept its own mathematical result or publish automatically |
| Continue Research | Recover selected sources and maintain a small durable checkpoint | Progress records do not change proof status or imply background execution |
| Math Project Maintainer | Preserve mathematical objects, support relations and review records | Acceptance requires the project's actual evidence and review policy |
| Math Writing Editor | Improve formal exposition while preserving mathematical content | Does not silently repair a false statement by changing its claim |
| Math Research Publisher | Prepare public editions from authorised sources | Publication is separate from mathematical certification |

The new public Continue Research and OpenMath Collaborator distributions use MIT licences. The three existing packages are referenced in their existing fixed releases and are not relicensed by this work. Their lack of a newly specified licence must not be converted into a blanket open-source licence claim. Mathematical manuscripts, external papers and third-party software retain their respective terms.

Each agent release should have an immutable archive, checksum, source/version provenance, a description of its available tools and a clear dependency list. Sanitization preserves reusable methods while removing user-specific names, site bindings and unrelated private research. Do not redistribute another package merely because it can be downloaded; respect its existing distribution and licence terms.

## 9. Phased implementation and gates

### Phase 1: offline contribution release

Delivered scope: agent catalogue, five role descriptions, two new public agent packages, one-line onboarding, capability manifest, offline contribution format and validator, examples, public collaboration page and Issues submission guidance. Existing mathematical editions remain unchanged by the tools publication.

Acceptance checks:

- All advertised downloads and documentation links resolve.
- Checksums match the released bytes, and fixed earlier releases remain unchanged.
- Examples validate; representative malformed or altered bundles fail the promised checks.
- A contributor can inspect and prepare an Issue without sending it automatically.
- Project links name the four actual public projects.
- Package terms, available capabilities and planned features are legible.
- No claim of a running scheduler, live task lease or unattended proof admission appears.

### Phase 2: authenticated coordination, planned

Build on the existing administration service after discovering its actual schema. Candidate capabilities include task admission, scoped claims, expiry, renewal, cancellation, submission receipts, idempotency, conflict protection and review assignments. GitHub remains the public thread; private work records belong to the authenticated workspace.

Acceptance requires end-to-end tests for simultaneous claims, expiry, retries, revoked grants, cross-project access, stale sources and review invalidation. A server-side check must apply to every mutation. A review records the exact revision, and a conflicting change must be reconciled before acceptance. A counterexample reviewer should remain able to examine a task independently of a proof author's coordination lease.

No API route, live quota, schedule or service promise is specified here as implemented. Those details belong in a later versioned capability definition tied to the deployed service.

### Phase 3: optional formal checking, planned

Start with a small Foundations task whose intended statement and dependencies can be agreed. A formal check should bind a fixed toolchain, library revisions, permitted axioms, source files and exact target. Submitted files execute in an isolated environment separated from credentials and the authoritative verifier.

Acceptance requires reproducible results, explicit handling of resource failures, exact-statement checks and a separate assessment of prose–formal fidelity. A checker's green result does not establish that a lemma is novel, important or sufficient for a larger conjecture. Formalized results join the existing dependency system only through justified source and interpretation bindings.

## 10. Progress measures and open design decisions

Prefer completed mathematical interfaces, repaired assumptions, independently examined proofs, reusable methods and well-supported eliminated approaches. An activity count can measure workload; it cannot estimate distance to an open conjecture. A large family of finite examples should be identified as such.

Defer public numerical rankings until a reviewable contribution rubric exists. This release has no points, prizes, sponsorship or donation workflow. Credit is based on the work incorporated and the contributor's permission for its displayed attribution.

Later design decisions include task granularity, criteria for useful independent parallel attempts, reviewer capacity, archival retention and which formal tasks are worth their infrastructure cost. Resolve them through the existing Issues board with concrete evidence from the first contributions. The framework should grow from actual use while keeping mathematical claims, research activity and publication authority intelligible.
