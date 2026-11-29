# Portable contribution format v1

The packet is a transport envelope around selected sources and actual work, not
a replacement theorem database or authenticated audit trail. Use Python 3.10+
with the standard library. All local paths are relative to `--root`.

`init` produces an incomplete draft. Replace every `__REQUIRED__` field. Identify
an actual immutable source revision and edition, read the exact sources and
place the selected bytes in the packet directory.

## Fields

- `project_id`, `task_id`, `task_kind`: work scope, distinct from mathematical
  IDs in `baseline.target_ids`; an ID is not an authenticated assignment.
- `baseline`: edition, immutable source revision, target IDs, local sources,
  exact dependencies and the scope of the recovered dependency closure.
- `baseline.sources`: path, SHA-256, original HTTPS source URL, exact locator.
- `baseline.dependencies`: project, permanent ID, edition, URL, inspected
  source hash and relation (`proof-input`, `comparison`, `reference`, `candidate`).
  A candidate is not an established prerequisite. Obtain its hash from actual
  inspected bytes or an authentic fixed-source record, never its name.
- `claim`: statement, hypotheses, scope and acceptance criteria.
- `downstream_use`: target IDs and a mathematical explanation of the use.
- `contribution`: summary, selected artifact paths/roles, limitations, next action.
- `provenance`: self-reported contributor/model, agent version, credit consent
  and reuse permission. The packet does not authenticate these assertions.
- `status`: independent work/mathematics/review/formal/publication fields.
  Mathematics must be `unreviewed`, review `not_reviewed` and publication
  `unpublished`. Formal outcomes are self-reported and require an evidence file.
- `task_sha256`: canonical-JSON digest of project, task, kind, baseline, claim
  and downstream use.
- `package_sha256`: canonical-JSON digest of all fields except itself, including
  the task digest and all artifact hashes.

See `assets/contribution.schema.json` and `assets/review.schema.json` for the
interchange schemas. The local checker enforces the subset of JSON Schema used
by these fixed files. The CLI additionally rejects blank required text and
unresolved template markers, and applies the URL, consent and file-binding
rules below; a structural schema pass alone does not make a packet ready.
It checks no network source or mathematical assertion.
Hashes are integrity bindings, not signatures or proof of source authenticity.

## Commands

`init --project P --task T --out draft.json` creates a draft. Fill it and create
its files. All outputs refuse overwriting existing files.

`seal draft.json --root packet --out contribution.json` validates metadata,
hashes selected files and binds the task/package. Sealing changed bytes creates
a new proposal; it never transfers an old review.

`validate contribution.json --root packet` rechecks structure, contract,
package and selected file hashes. Undeclared files are outside the packet.

`render contribution.json --root packet --out submission.md` validates and
writes a readable draft. Attach or link the selected full arguments through the
authorized contribution channel. No message is sent.

`review-template contribution.json --root packet --out review.draft.json`
creates an incomplete advisory review bound to the exact packet.
`validate-review review.json --packet contribution.json --root packet`
checks binding, provenance fields and findings. The reviewer names evidence
actually read. Author rereading cannot be labelled independent. Other claims of
independence still require external provenance review. An acceptance recommendation
has no canonical effect.

## File limits

The tool rejects duplicate JSON keys, non-finite numbers, unresolved template
markers, absolute/traversing paths, symlinks, aliasing files, non-regular files,
files changed during hashing, JSON over 2 MiB and selected files over 20 MiB.
It fetches no URL and executes no contributed code. For larger legitimate
evidence, use the project's evidence store and a precise reproducibility record.
