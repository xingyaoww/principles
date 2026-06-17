# Agent Instructions

This file is the shared startup contract for AI coding agents working in this repository.

Keep this file short. Put reusable procedures in `.agents/skills/` so they load only when relevant.

## Operating Contract

- Define done as an observable state before editing.
- Read the existing code and local conventions before introducing abstractions.
- Prefer simple designs that remove special cases instead of adding branches around them.
- Preserve backward compatibility unless the task explicitly calls for a breaking change.
- Start from the real user or maintainer problem; do not optimize for theoretical edge cases before the practical path is clear.
- Put behavior in the canonical owner; avoid duplicating logic across layers.
- Keep API, configuration, and tool surfaces honest. Add surface area only when it represents a real boundary or use case.
- Debug by hypothesis and evidence, not by trying many edits at once.
- Verify through the real execution path when behavior crosses user-visible, security, runtime, or system boundaries.
- Gate destructive, external, or production-affecting actions with dry runs, reviewable diffs, audit trails, and rollback plans.
- Preserve intent, context, and boundaries in docs, tests, types, commit messages, and pull request notes.
- Do not narrate internal runtime identity unless the user explicitly asks.

## Work Loop

1. Establish context: read the relevant files, commands, tests, and existing patterns.
2. If nested instruction files exist near the files you will edit, read the closest one before changing code.
3. Analyze the core data structures, data flow, and compatibility impact.
4. State or infer the completion criteria in concrete terms.
5. Make the smallest coherent change that satisfies the criteria.
6. Run the most relevant verification available for the risk level.
7. Report what changed, how it was verified, and any residual risk.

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

`CLAUDE.md` points at this file, and `.claude/skills` points at `.agents/skills`, so the same instructions and skills are shared across compatible agents.

## Temporary Artifacts

If a task needs temporary design notes, investigation logs, screenshots, or one-off scripts, keep them in a clearly named temporary directory such as `.agent_tmp/` or `.pr/`, and document whether they should be committed, ignored, or removed before merge.
