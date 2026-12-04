# Research programme selection 2026-12-04-motivations-and-research

This directory selects immutable source-bound programmes. Its registry release may contain programmes with different original `context_release` values. When a project's exact context hash is unchanged, its existing programme and context bytes are reused without changing their source URLs, source-support hash or original context release. This keeps that project's existing checkpoints bound to the same sources. No duplicate source copies are created for reused programmes. When present, the registry’s `selection_releases` gives the original directory for each fully reused selection.

Changed contexts receive a new source-bound programme. Existing content-addressed AVB TeX sources keep their immutable URLs when their bytes match the fixed edition. All referenced bytes are verified before this selection is written. Mathematical editions, permanent identities and acceptance statuses retain their existing authority.

| Project | Selection | Original context release |
| --- | --- | --- |
| bedford-taylor | Exact immutable reuse | 2026-11-30-research-agent-r1 |
| strong-green | Exact immutable reuse | 2026-11-30-research-agent-r1 |
| adelic-riemann-roch | New context | 2026-12-04-motivations-and-research |
