# Ordinary ChatGPT chat

Use the same ChatGPT Project for a long-running research project when the user has Projects available. Give `assets/project-instructions.zh.txt` once for the Project instructions. Existing project context remains valuable, but a precise, small checkpoint is the recovery entry; memory and chat-history summaries do not preserve every proof detail.

Do not assume a standalone installed skill is visible in every ordinary Pro chat. If it can be selected, invoke `continue-research`. Otherwise the portable Project instructions implement the same workflow without installing code or requesting an API key. Do not claim that creating the skill has also changed Project settings.

## Actual capability routes

| Available now | Use |
| --- | --- |
| Persistent source read and write | Retrieve the entry and task dependencies; research; save incremental sources/checkpoint; verify actual results. |
| Persistent read, no write | Research from accessible sources. Deliver the new proofs plus a small explicitly pending checkpoint. Use the available save-to-project-sources UI or ask for that one minimal save action. |
| Only attached or pasted context | Work with what is actually provided. Ask only for the missing checkpoint or specific necessary proof. Do not request a whole historical export by default. |
| Runtime, no persistent store | Use code if useful, but treat outputs as temporary until an authorized durable destination really accepts them. |
| No independent workers | Record local review as local. Keep required independent review outstanding; do not fabricate another agent. |

Saving a response as a Project source must preserve the full newly needed argument as well as the short checkpoint, unless that argument was saved separately. A tiny summary by itself cannot replace an unsaved proof. A user's copy of the checkpoint can identify work; it does not establish the existence of missing source files.

## One-time setup and recurring use

1. Use an existing intended Project or let the user create it; do not create or move their account objects without the relevant available capability and authorization.
2. Add the portable instructions once. Add a small initial checkpoint with exact links/identities of already saved research; do not re-upload the whole archive just for setup.
3. In the next chat inside that Project, say: `继续本项目，从最新可核验的工作检查点恢复，优先研究，按需读取并增量保存。`
4. When automatic save is unavailable, label the output `待保存续接记录` and provide the shortest supported manual save action. Do not claim it has already been added to Project sources.

## Product facts and limits

These sources were consulted when designing the workflow. Recheck official documentation if the user asks about current UI or availability; this reference does not freeze product behavior.

- Projects organize chats, files and project instructions, and support saving a response as a project source: https://help.openai.com/en/articles/10169521-projects-in-chatgpt
- Memory does not retain every detail, and availability varies: https://help.openai.com/en/articles/8590148-memory-in-chatgpt
- Skills use progressively loaded instructions, with availability depending on the surface and distribution: https://learn.chatgpt.com/docs/build-skills

Do not claim all chats share a filesystem, every Library item is automatically available to every model, the skill enlarges context, or research continues after the session ends. Do not select a special isolation setting or change memory preferences on the user's behalf.
