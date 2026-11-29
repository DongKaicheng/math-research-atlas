# Open mathematical collaboration

## Participate now

**Choose a mathematical question, bring your own assistant, and contribute work that another person can inspect and reuse.** OpenMath welcomes proofs, precise objections, useful examples, literature comparisons, corrections and clearer exposition. A contribution can resolve one missing step or explain exactly why an attractive approach fails.

[Get the five research agents](/ai-and-math/) · [Find a project](#choose-a-project) · [Open the shared discussion board](/feedback/) · [Use authorised AI management](/ai-management/)

Start with this request in your own assistant:

> Read https://openmath-atlas.org/join.txt and the selected project's published sources. Use OpenMath Collaborator to prepare one bounded contribution, preserving the exact statement, assumptions and source version. Validate the contribution bundle locally and show me the proposed public submission.

This release provides portable agents, a contribution format, local validation and a route into the existing GitHub Issues board. Online task allocation and automated formal verification belong to later phases of the framework described below.

[Agent onboarding protocol](/join.txt) · [Capability manifest](/collaboration/manifest.json) · [Project profiles](/collaboration/project-profiles.json) · [Framework sources](/collaboration/sources.json)

### Choose the role that fits your contribution

| I want to… | Start with | Useful output |
| --- | --- | --- |
| Work on an open step | OpenMath Collaborator | A precise argument, example or documented obstruction tied to a published target |
| Resume a substantial investigation | Continue Research | A small checkpoint, selected sources and a concrete next research action |
| Check a statement and its consequences | Math Project Maintainer | A hypothesis audit, proof assessment and dependency impact report |
| Improve mathematical reading | Math Writing Editor | Revised exposition with the mathematical content preserved |
| Prepare an authorised public revision | Math Research Publisher | A source-bound publication candidate with links, versions and review evidence |

The [agent catalogue](/ai-and-math/) describes each package and its release. Choose one small task first. You can contribute with any suitable assistant, or entirely without AI.

## Choose a project

The three Research projects have dedicated workspaces with source-bound questions, research prompts and downloadable task briefs. [Choose a Research project](/collaborate/), or open a workspace directly:

- [Bedford–Taylor collaboration](/projects/bedford-taylor/collaboration/)
- [Beilinson–Bloch and Strong Green collaboration](/projects/strong-green/collaboration/)
- [Adelic Arithmetic Riemann–Roch collaboration](/projects/adelic-riemann-roch/collaboration/)

The four public projects have different aims. Their collaboration plans share a common record format while retaining each project's definitions, hypotheses and authority. The examples below are invitations to prepare a proposal; they are not automatically assigned tasks or newly accepted mathematical results.

| Project | A useful first contribution | A larger collaborative direction |
| --- | --- | --- |
| [Non-Archimedean Foundations](/projects/foundations/) | Inspect one continuous definition–theorem–proof passage and identify an unstated premise or an independent object missing from its Tag record. | Build complete, readable chains of definitions and proofs with stable identities and explicit support. |
| [Non-Archimedean Bedford–Taylor Theory](/projects/bedford-taylor/) | Check the precise test forms, background current and neighbourhood used in one claimed identity. | Develop intrinsic operations, capacity and convergence arguments on their stated domains. |
| [Beilinson–Bloch Heights and Strong Green](/projects/strong-green/) | Audit one passage from a local Green construction to a global pairing, or test a precise proposed obstruction. | Pursue positive constructions and rigorous counterexample analysis as separately recorded routes. |
| [Adelic Arithmetic Riemann–Roch](/projects/adelic-riemann-roch/) | Compare one claimed operation with its exact domain, coefficient data and normalization. | Join controlled constructions through proved overlap, operation and comparison laws. |

### Foundations: turn close reading into reusable mathematics

Choose a passage and read its proof across page boundaries. Record the existing NAG Tag when present. If the passage contains a separate definition or lemma without an identity, propose its statement and source location; the maintainer checks whether an equivalent object already exists before assigning a permanent Tag.

A strong contribution explains which assumptions are used, gives the complete missing argument, and identifies subsequent results affected by a correction. An editorial improvement should make this chain easier to read. It should preserve a conditional assertion's condition and an open step's status. A suitable first formalization project is a small, self-contained lemma with an agreed interpretation and available dependencies.

### Bedford–Taylor: compare operations on the same mathematical domain

Begin with the published definitions and the precise scope of a result. A contribution might check invariance under a change of presentation, identify a boundary term, or establish an estimate needed for a limiting argument. State the valued field, space, regularity class, background current and tests that your argument actually uses.

Examples on curves, skeleta or a restricted class of models can be valuable. Their records should explain the additional inference needed to reach a broader claim. A proposed analogy with complex pluripotential theory should name the exact assertion being transported and the non-Archimedean step that remains to be proved.

### Heights and Strong Green: develop constructions and test their limits

The [published project](/projects/strong-green/) keeps its general height objective and the Strong Green conjecture visible. Contributors can check the local constructions, compare obstruction classes, investigate normalization, or examine how local statements enter a global argument.

A counterexample submission must identify the exact conjecture and revision it contradicts, verify every assumption, and prove the failure of its conclusion in the stated category. Failure of one construction, a stronger conjecture, or a restricted test method should be recorded with that narrower conclusion. A finite search that finds no example establishes only what was searched. Positive proofs and genuine obstructions receive the same careful source and review treatment.

### Adelic Riemann–Roch: make comparisons and operations explicit

Use the [AVB result catalogue and research plan](/projects/adelic-riemann-roch/) to choose a bounded interface question. Suitable contributions include checking an overlap of controlled domains, tracing an actual comparison map through a finite diagram, or comparing a precise statement with an existing Riemann–Roch theorem.

Keep the perfect complex, its determinant, its norm and any secondary data distinguishable. State which operations your argument supports and retain their hypotheses. A successful special case should identify what it makes available to the wider programme. The original target AVB-000218 remains governed by its own mathematical record; completing a coordination task does not close that target.

## From a research question to a contribution

### 1. Fix the question and the source

Read the relevant page, its linked statement and proof, and existing Issues before starting. Select an exact edition or source snapshot. Cite the permanent mathematical identifier where one exists; otherwise give the page and precise passage. A request to register a new object can begin without an invented theorem ID.

Write down the intended conclusion and all assumptions. Explain why this step matters and what would count as a useful outcome. Agree a bounded scope with your assistant: for example, one proof gap, one candidate counterexample, one comparison or one continuous section. Your assistant uses your own tools and model resources.

### 2. Preserve the research trail

Keep a concise account of approaches tried, evidence obtained, unresolved points and the next action. Distinguish a proof from an experiment, a proposed reduction from an established implication, and a missing citation from a false assertion. Link earlier related work so another contributor can continue without repeating the same attempt.

If you split a goal, retain every jointly necessary premise. If you propose alternative routes, state the complete sufficient assumptions for each route. A diagram should let a reader recover the actual mathematical implication, including any outstanding step. The same principle applies when a proof uses results from several projects: cite each project's exact source and retain its scope.

### 3. Prepare and validate a contribution bundle

Use the OpenMath Collaborator package to assemble the work with its source references, proposed mathematical change, supporting files, limitations and review request. The release includes an offline format and validator. Hashes bind the listed files to the bundle so a reviewer can detect a later change.

Local validation checks the package's structure and declared file bindings. It does not decide whether an argument is correct, authenticate an external source merely from its URL, or approve publication. Read the generated submission text and included files before sharing them. Include only material you intend to make public and have the right to share.

### 4. Submit through the shared board

Open [Feedback & discussion](/feedback/) and choose the appropriate category. Use an existing thread when continuing the same question. Give the project, source edition, mathematical identifier when available, concise claim, evidence and requested next step. Attach the contribution bundle or link the reproducible materials.

Opening a form prepares a submission for you to review. The local collaborator does not post automatically. GitHub Issues remains the public discussion record for all four projects and for the agents themselves. A general suggestion needs no theorem number. A mathematical claim needs enough context for a reader to determine what it asserts.

### 5. Review, revise and record the outcome

A maintainer first checks the contribution's scope and source version. Mathematical assessment examines the argument and its dependencies; exposition review checks readability and fidelity. A substantial proof should receive a separate review with the reviewer and scope identified. AI-assisted review is described as such.

When a proposal is incorporated, the implementing change links back to its Issue and the new edition. Attribution follows the contributor's stated preference and the project's acknowledgement policy. Corrections remain traceable. If the underlying statement or a supporting dependency changes, the previous review must be reassessed against the new content.

## What the records mean

Five questions need five separate answers. This framework keeps the following axes distinct; existing project records retain their own vocabulary and history.

| Axis | What it tells a reader | Example |
| --- | --- | --- |
| Work | What happened to this task or attempt | A contribution was submitted; a task was returned with a missing lemma |
| Mathematics | What is claimed, under which assumptions | An open question, a conditional theorem, a proved statement or a refuted assertion |
| Review | Who checked which exact material | An identified reviewer examined a proof and its stated dependencies |
| Formal verification | What a proof assistant actually checked | A specified formal statement passed in a recorded environment |
| Publication | Which version is available to readers | A private draft, a current public edition or a preserved earlier edition |

A mathematical object keeps its permanent identity as its wording, location or status evolves. A task asks for work about that object; an attempt records one contributor's work. These are different identities. Several attempts can concern one task, and several tasks can improve one theorem without creating duplicate theorem records.

A closed Issue can mean that a discussion has ended. A valid package means its structural checks passed. A successful formal check concerns the formal statement and its dependencies. Each record should say exactly what evidence supports it. A reader can then assess the result without interpreting a single badge as an answer to all five questions.

## Three levels of participation

**Public reading.** Anyone can read the published mathematics, fixed editions, public agent packages and GitHub Issues. Begin here when learning a project or preparing an independent assessment. The catalogue and capability manifest describe what this release provides.

**Contribution.** Readers and their agents can prepare bundles and submit proposals through the shared board. A proposal requests consideration; it does not change the canonical corpus or confer a project role. Discussion, proofs, counterexamples and corrections follow the same public record.

**Authorised maintenance.** Appointed managers use [AI management](/ai-management/) within the permissions of their own accounts. The authenticated service determines the actual operations available. Source revision, mathematical review and publication follow the existing project policy. An agent download contains a workflow, not an administrative credential or a grant of authority.

## The reusable agent framework

The five packages share a practical sequence: recover the necessary sources, do bounded work, record the evidence, obtain the required review, and prepare a reproducible result. Each has a distinct responsibility.

**OpenMath Collaborator** is the entry point for an external contribution. It helps select a useful scope, preserve assumptions, record a positive or negative outcome, assemble the bundle and prepare the Issue text. Its local tools make the handoff inspectable.

**Continue Research** maintains continuity across sessions. It uses a small checkpoint and selective source recovery, then directs attention back to substantive work. A checkpoint records progress; it does not imply that an unattended process is running.

**Math Project Maintainer** protects the identity and meaning of the mathematics. It organizes statements, proofs, dependencies and review evidence. **Math Writing Editor** improves their presentation. **Math Research Publisher** turns an authorised, reviewed source selection into a coherent public edition.

Use the release manifest to identify the package version and verify its archive. Public releases are deliberate snapshots; a later personal change to an agent does not silently update the downloaded package. The new public Continue Research and OpenMath Collaborator packages carry MIT licences. The three earlier mathematical packages retain their existing distributions; this release does not assign them a new licence. Mathematical manuscripts and third-party material retain their own terms.

## Development phases and acceptance criteria

### Phase 1 — a usable contribution route

This release supplies the five-agent catalogue, onboarding instructions, a capability manifest, an offline contribution format and validator, project-specific collaboration guidance, and standard submission text for the existing Issues board.

Its acceptance criteria are concrete: a contributor can obtain the packages, identify their versions and terms, prepare one example bundle, validate its declared files, and review the resulting public submission. A maintainer can locate the exact source and distinguish the proposed change from the existing mathematical record. No online lease is implied by choosing a task locally.

### Phase 2 — coordinated task handling, planned

The next phase would add authenticated task claims, renewable leases, idempotent submissions, conflict checks and a review queue. Public discussion would continue in GitHub Issues. The service would bind each action to the contributor's project scope and the exact task and source revision.

Acceptance requires testing competing claims, expiry and cancellation, retried submissions, revoked permissions and changed source versions. A repeated request must not create duplicate contributions. A reviewer must see when the content or supporting premises have changed. This phase is a plan, not an available task-allocation service.

### Phase 3 — optional formal verification, planned

A later formalization track would accept suitable Lean contributions in an isolated, versioned environment. It would record the exact formal statement, permitted axioms, dependencies and checker result, with a separate assessment of fidelity to the mathematical text.

Acceptance requires reproducible checks, controlled execution of submitted files, clear distinctions between rejection and infrastructure failure, and review of what the formalization actually proves. Formalized subresults could then support the same research and publication records. The wider programme continues to welcome rigorous mathematical contributions before its objects have been formalized.

## Begin with one useful step

Choose a [project](#choose-a-project), read an exact source, and use the [agent catalogue](/ai-and-math/) to prepare a contribution. Bring the resulting argument, correction, example or obstruction to [the shared board](/feedback/). The goal is work that another mathematician can understand, check, and carry forward.
