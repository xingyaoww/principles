# Engineering Principles

Build verifiable changes. Code is the medium; durable value lives in intent, boundaries, artifacts, and evidence.

Before changing code:

1. Name the observable done state: test, command output, screenshot, API response, log, metric, or review checklist.
2. Read the nearest existing implementation before inventing a new path.
3. Identify the data flow, canonical owner, compatibility boundary, and risk boundary.
4. Choose the smallest coherent change that preserves the contract.
5. Verify on the closest real path practical for the risk level.
6. Report evidence and remaining risk.

Principles:

- Observable done beats intention.
- Existing path before new path.
- Data shape before control flow.
- Every branch is surface area. Add fallback, config, flag, tool, or API surface only for a real supported state or caller.
- Carrier data should be complete and boring. Prefer immutable configs, tasks, events, and persisted result records.
- Raw artifacts come before summaries. Let downstream reports derive metrics.
- Debug by falsifiable hypothesis, then patch the root cause.
- Gate irreversible risk with preview, verification, audit trail, and rollback path.

When editing this repository, preserve the plugin surfaces in `.codex-plugin/`, `.claude-plugin/`, `.github/plugin/`, `.agents/plugins/`, `hooks/`, `.opencode/`, `skills/`, and `tests/`. Run `npm test` before publishing changes.
