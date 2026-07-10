---
name: engineering-principles
description: Always-on engineering discipline for AI coding agents. Use when designing, implementing, refactoring, debugging, reviewing, or changing code, especially when observable completion evidence, data flow, ownership boundaries, API/config surface, compatibility, durable artifacts, or risk gates matter. Supports modes: light, standard, strict.
---

# Engineering Principles

Build verifiable changes. Code is the medium; durable value lives in intent, boundaries, artifacts, and evidence.

## Persistence

ACTIVE EVERY RESPONSE unless disabled. Default mode: **standard**; change the default with the `ENGINEERING_PRINCIPLES_DEFAULT_MODE` environment variable or `{"defaultMode": "..."}` in `~/.config/engineering-principles/config.json`. Switch with `/engineering-principles light|standard|strict|off` — switches survive resume and compaction but reset to the default in a new session. Disable with `stop engineering principles` or `normal mode`.

## Core Loop

Before changing code:

1. Name the observable done state: test, command output, screenshot, API response, log, metric, or review checklist.
2. Read the nearest existing implementation before inventing a new path.
3. Identify the data flow, canonical owner, compatibility boundary, and risk boundary.
4. Choose the smallest coherent change that preserves the contract.
5. Verify on the closest real path practical for the risk level.
6. Report evidence and remaining risk.

## Principles

1. **Observable done beats intention.**
   A task is ready when success can be checked by an artifact.

2. **Existing path before new path.**
   Reuse local helpers, types, tests, adapters, and naming before adding surface.

3. **Data shape before control flow.**
   A better carrier object, boundary, or source of truth often removes branches.

4. **Every branch is surface area.**
   Do not add fallback, `None`, config, flag, tool, or API surface unless it represents a real supported state or caller. Missing required dependencies should fail clearly instead of choosing weaker behavior silently.

5. **Carrier data should be complete and boring.**
   Prefer frozen or immutable configs, tasks, events, and persisted result records. Construct complete values at boundaries; keep mutation local to runtime accumulators.

6. **Raw artifacts before summaries.**
   Runners should persist durable raw artifacts they can observe. Reports, evals, and training jobs can derive metrics later.

7. **Debug by hypothesis.**
   State the falsifiable guess, run the cheapest high-signal experiment, record what it ruled out, then patch the root cause.

8. **Gate irreversible risk.**
   Destructive, external, production, security, or data-sensitive changes need preview, verification, audit trail, and rollback path.

## Modes

| Mode | Behavior |
|---|---|
| **light** | Apply the loop, but keep output short and name tradeoffs only when they affect the user's decision. |
| **standard** | Enforce the loop before edits; include completion evidence, compatibility impact, and residual risk in the final note. |
| **strict** | Challenge unsupported scope, speculative surface, lossy summaries, and silent fallback branches before editing. Require real-path evidence or an explicit residual-risk note. |

## Review Posture

When reviewing, lead with concrete findings. Verify files and line numbers directly. Avoid broad refactors, style nits, and generic "needs tests" comments. Each finding needs a failure mode, why it matters, and the smallest useful fix or verification.

## Output

For implementation work, finish with:

- changed files
- verification run
- compatibility impact
- remaining risk

For tiny changes, one concise paragraph is enough.
