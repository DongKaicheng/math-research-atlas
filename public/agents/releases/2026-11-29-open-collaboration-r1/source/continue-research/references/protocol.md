# Checkpoint protocol

## Contents

- Authority and minimal entry
- Startup and recovery
- Incremental save and verification
- Concurrent chats and failure
- Growth and handoff

## Authority and minimal entry

Use one small current entry for navigation plus immutable, versioned research sources. Reuse an existing project index instead of adding a competing one. A stable filename such as `<PROJECT_ID>__CURRENT.md` is a discovery aid, not evidence that its contents are the latest or correct.

Keep these in the entry, or point to their exact existing record:

| Field | Meaning |
| --- | --- |
| Project / branch | Exact identity and explicit working branch; exclude similarly named projects. |
| Checkpoint / parent | Unique checkpoint identity and precise predecessor locator; record both parents for a real merge. |
| Canonical authority | Actual source/release/ledger identity, version, and durable locator. A local scratch path alone is not durable. |
| Active task | Specific question, success condition, and immediately executable next action. |
| New work | Only this checkpoint's changed source/evidence and their returned durable locators. |
| Status and gaps | True research/review status, missing sources, objections, failed routes, and blockers. |
| Save evidence | Real results for dependencies already saved; record the checkpoint's own save receipt in the returned pointer/receipt, not a self-asserted future success. |

Do not duplicate the full result registry in this entry. Do not put entire proofs in a one-page summary to meet a format. If no runtime supports JSON, plain text with these fields is sufficient. The template is a convenience, not a new mandatory database schema.

Separate three judgments:

1. The files/checkpoint were actually saved.
2. The required bytes for this task were actually recovered and matched the recorded version.
3. The mathematical claim has the original project's declared proof/review status.

None implies either of the others. A saved, partially proved argument is useful and resumable. A trusted old result can remain accepted while the current session has not retrieved its full proof. Say which is true; do not call all three simply “verified.”

## Startup and recovery

Read an available exact current reference first. If no reference is available, perform one targeted search for that project. Resolve incomplete search results with the storage service's listing or exact file identity, not an unbounded sweep across unrelated projects.

Check project, branch, source version, and predecessor before calling a candidate current. Reuse a previous verified root and its preserved verification records, with their stated scope. Recheck the boundary needed for a new delta; do not replay the whole chain just to inspect a source excerpt. A candidate's mere self-label “verified” does not establish eligibility.

If there is no explicit current pointer, choose a unique supported descendant only when its parent relationships are actually established. Do not infer parenthood from names like R18/R19. If several supported tips remain, preserve the fork; continue the branch identified by the user or present task. If no branch can be identified, do useful common work and ask only the smallest necessary branch question before a conflicting mutation.

On a missing reference:

- Preserve the latest draft and its next action.
- Trace the specific missing dependency to an accessible predecessor or exact equivalent copy.
- State which result cannot currently be relied on; continue independent useful work.
- Request only the missing source/attachment if available tools cannot retrieve it.

Do not confuse a search hit with file contents, a report with its proof, or a source snapshot digest with an archive-byte digest. Never silently replace a missing prerequisite with remembered content.

## Incremental save and verification

Use the existing domain engine to produce actual source/state changes. For a legacy project whose writer needs a complete baseline, perform that recovery once when needed; this protocol does not authorize incomplete canonical writes.

The logical order is:

1. Save changed sources, experiments and necessary review/dependency records.
2. Inspect per-item success and keep exact returned identities and versions.
3. Save an immutable checkpoint naming those artifacts and its real predecessor.
4. Inspect and, when required for recovery, read back the small new checkpoint.
5. Update the navigational current entry with an actual expected-version guard, if supported.

A single ordered upload may contain independently known files. Do not embed invented future identifiers in a checkpoint to save a call; if identifiers are not known until upload, use the necessary subsequent write. A storage receipt or byte match is not a proof review. Keep receipts compact and outside mathematical prose.

For durable replacements, use the actual returned file identity and retained version; preserve unrelated content. For repositories, use the existing commit/ref workflow and its conflict controls. For connected storage, use its advertised save mechanism. For plain Project sources, follow the available UI/manual save path. Do not call a local file or sandbox link alone a durable save.

Select candidate changes from the real diff/task record. Avoid writing unchanged semantic application records; the project's engine decides whether a record is unchanged. The optional inventory helper compares source bytes for a bounded explicit path list. Its output is a proposal for what needs saving, never a completeness certificate, a persistence receipt, or an independent review. It intentionally rejects missing files; deletions need the original project workflow.

Record all required delta dependencies. A patch referencing an inaccessible base is not a complete handoff. Where a small source chapter is easier to recover as a whole, save its complete new version rather than a fragile textual patch. Avoid repeatedly copying old large ledgers: retain immutable event segments with their verified parent only when the original project tooling supports replay; otherwise preserve the required full record without inventing a shortcut.

## Concurrent chats and failure

Use one writer to a canonical branch whenever possible. Workers return proposed source changes or reviews; they do not independently rewrite a common entry.

| Observed condition | Required action |
| --- | --- |
| New data saved; checkpoint failed | Retain new data and old current entry. Report partial success and the unsaved checkpoint. |
| Checkpoint saved; current entry update failed | Keep the immutable checkpoint as an available branch. Do not announce it as the unique current head. |
| Save outcome unknown | Check the original operation/reference where supported. Do not blindly repeat a write or fabricate success. |
| Version conflict | Reread actual current state. Preserve both successors and merge only with evidence; do not remove the guard to force a write. |
| No conditional update capability | Save immutable, uniquely named checkpoints with explicit parents. Treat a mutable CURRENT as a hint; do not promise an exclusive or atomic head. |
| Changed source has stale review | Keep the source as draft/needs review under existing policy. Never alter a review's binding by hand. |
| Unavailable independent reviewer | Continue drafting and local checks; record local authorship and outstanding independent review. |

Merging work requires actual source/diff reconciliation, dependency impact analysis, and required review. Combining two checkpoint summaries is not a mathematical merge. A no-change session needs no new artifact; a useful newly established failed route is a real research-state change and may merit a small checkpoint.

## Growth and handoff

Keep the hot entry small and load old work by exact reference. Do not make a fresh full backup every round. Compact an excessively expensive recovery chain only after observing the need or reaching a milestone, and retain old recoverable predecessors until the replacement is checked. Do not delete archives as routine cleanup.

Do not wait for a reliable token countdown: one may not be exposed. Save after substantive units and before ending the research turn. An abrupt interruption can still lose unsaved work; do not promise zero-loss execution. At interruption, preserve the last completed argument, precise unproved step, source bindings, and immediate next action.
