# Agent Instructions

This file is the shared startup contract for AI coding agents working in this repository.

Keep this file short. Put reusable procedures in `.agents/skills/` so they load only when relevant.

## Operating Contract

Before editing, make the work concrete:

- Write down the observable completion signal: the test that passes, command output that changes, UI behavior that appears, API response that is preserved, or review checklist that will be satisfied.
- Read the closest existing implementation of the same pattern. Reuse local helpers, data models, naming, and tests before adding new abstractions.
- Identify the canonical owner for the behavior. Put runtime behavior in runtime code, provider differences in adapters, policy in policy/config layers, and presentation in UI layers.
- Check whether the change affects public APIs, persisted data, CLI behavior, config files, workflows, or third-party integrations. Preserve compatibility unless the task explicitly asks for a breaking change.
- Prefer a data-shape or boundary change that makes special cases normal over adding conditionals around every special case.
- Prefer frozen/immutable data structures for configs, tasks, events, and
  persisted result records. Avoid creating partially empty carrier objects and
  filling them through later assignment; construct complete values at the
  boundary, or return a new value with explicit updates. Keep mutable state only
  for local runtime accumulators where mutation is the simpler model.
- Runtime or environment stages should persist raw durable artifacts they can
  observe. Avoid deriving lossy summaries in the runner just because a later
  report may want them; let downstream stages process raw artifacts into metrics.
- Add API, configuration, tool, or skill surface only when there is a real caller, boundary, or repeated workflow. Remove speculative knobs.
- Before writing custom code, check this ladder: not needed, standard library, native platform feature, already-installed dependency, one-liner, then minimum custom code.
- For bugs, state the leading hypothesis and the experiment that would falsify it before changing several things at once.
- Match verification depth to risk: unit checks for narrow logic, integration or real-path checks for user-visible, security, runtime, or cross-system behavior.
- For destructive, external, production, or data-sensitive actions, produce a dry-run artifact or explicit preview before execution.
- Preserve intent in durable artifacts: tests for behavior, comments for non-obvious invariants, docs for workflow changes, and pull request notes for tradeoffs.
- Keep replies concise: no filler, no process narration, no long raw logs unless asked. Preserve exact code, commands, API names, and error strings.
- Do not narrate internal runtime identity unless the user explicitly asks.

## Work Loop

1. Establish context: inspect the repo layout, relevant files, existing tests, and commands before deciding on an approach.
2. If nested instruction files exist near the files you will edit, read the closest one before changing code.
3. Check the skill index below. If the task matches a skill, read its `SKILL.md` before planning.
4. Define the completion criteria and verification command or artifact. If no direct verification exists, state the manual check or residual risk.
5. Analyze the data structures, data flow, ownership boundary, and compatibility impact.
6. Make the smallest coherent change that satisfies the criteria. Avoid unrelated refactors.
7. Run the most relevant verification available for the risk level.
8. Report the changed files, verification result, compatibility impact, and remaining risk.

## Project Commands

Customize this section after applying the template.

```bash
# Install dependencies
<fill in>

# Run tests
<fill in>

# Run lint/type checks
<fill in>
```

## Project Structure

Customize this section after applying the template.

```text
<fill in>
```

If the repository is a monorepo or has package-level instructions, list them here. Agents should consult the closest relevant instruction file for each package they touch.

## Risk Boundaries

Treat these as high-risk until the project says otherwise:

- deleting or overwriting files
- database writes or migrations
- production configuration changes
- cloud resource creation or deletion
- external messages, emails, tickets, comments, or posts
- secrets, credentials, tokens, private keys, and environment files
- user data, financial data, health data, or other sensitive records

High-risk work should produce a dry-run artifact or explicit preview before execution.

## Skills

Repository skills live under `.agents/skills/`. When a task matches a skill, read that skill's `SKILL.md` before planning or editing. Do not copy the skill body into this file; keep `AGENTS.md` as the always-loaded index.

| Skill | Path | Use When |
|---|---|---|
| `coding-principles` | `.agents/skills/coding-principles/SKILL.md` | Architecture, feature design, API surface, ownership boundaries, data-flow decisions, compatibility tradeoffs |
| `hypothesis-debugging` | `.agents/skills/hypothesis-debugging/SKILL.md` | Bugs, flaky behavior, regressions, unclear failures, performance issues, root-cause analysis |
| `evidence-code-review` | `.agents/skills/evidence-code-review/SKILL.md` | Code review, PR review, design review, risk assessment, missing verification |
| `safe-change-workflow` | `.agents/skills/safe-change-workflow/SKILL.md` | Destructive, external, production, security, compatibility, or data-affecting changes |
| `ponytail` | `.agents/skills/ponytail/SKILL.md` | Minimal implementation, YAGNI, smallest working diff, avoiding new dependencies or abstractions |
| `ponytail-review` | `.agents/skills/ponytail-review/SKILL.md` | Complexity-only review: what can be deleted, replaced by stdlib/native behavior, or shrunk |
| `show-me` | `.agents/skills/show-me/SKILL.md` | Explain a repo, mechanism, architecture, PR, or diff with a visual, code-grounded artifact |
| `caveman` | `.agents/skills/caveman/SKILL.md` | Terse technical communication on request; fewer words, same substance |
| `caveman-review` | `.agents/skills/caveman-review/SKILL.md` | One-line review comments: location, problem, fix |
| `caveman-commit` | `.agents/skills/caveman-commit/SKILL.md` | Short conventional commit messages that explain why over what |

`CLAUDE.md` points at this file, and `.claude/skills` points at `.agents/skills`, so the same instructions and skills are shared across compatible agents.

## Temporary Artifacts

If a task needs temporary design notes, investigation logs, screenshots, or one-off scripts, keep them in a clearly named temporary directory such as `.agent_tmp/` or `.pr/`, and document whether they should be committed, ignored, or removed before merge.
