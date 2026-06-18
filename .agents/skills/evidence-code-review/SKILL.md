---
name: evidence-code-review
description: Use when reviewing code, pull requests, design changes, or implementation plans. Focuses on behavioral risks, missing verification, ownership boundaries, and source-backed findings.
---

# Evidence Code Review

Use a review stance: prioritize bugs, regressions, security issues, boundary mistakes, missing verification, compatibility breaks, and maintainability risks.

Do not modify code while using this skill unless the user explicitly asks for fixes. Provide specific, actionable review feedback.

For focused variants:

- Read `.agents/skills/ponytail-review/SKILL.md` when the user asks what can be deleted or whether the change is over-engineered.
- Read `.agents/skills/caveman-review/SKILL.md` when the user wants terse one-line PR comments.

## Before Reviewing

Ask three questions before writing findings:

1. Is this solving a real user, maintainer, or production problem?
2. Is there a simpler data shape, boundary, or control flow?
3. What existing behavior, API, workflow, data, or integration could this break?
4. Can any new code be deleted, replaced by stdlib/native behavior, or collapsed to a smaller diff?

## Grounding Rules

Avoid false positives caused by incomplete diffs or line-number drift.

- Check the changed-files manifest or `git diff --name-only` before claiming a file or change is absent.
- If a patch is abbreviated, omitted, or unclear, read the relevant file directly from the checkout.
- Before citing a line number, verify it against the current file with a direct file read, not by counting hunk lines.
- Prefer "I could not locate X" over "X is missing" unless you checked the likely paths.
- If the repository has a local review guide, custom code-review skill, or package-level instructions, read it before applying generic rules.

## Review Priorities

1. **Behavioral correctness**
   Does the change do what it claims on the real path, not only in isolated code?

2. **Simplicity and data shape**
   Could the change become simpler by reshaping data structures, data flow, or ownership instead of adding conditionals? Look for avoidable copying, unclear ownership, and structures that force special cases.

3. **Unnecessary code**
   Did the change reinvent the standard library, native platform behavior, or an installed dependency? Does it add an abstraction, config knob, wrapper, or file for a future that has not arrived?

4. **Backward compatibility**
   Could existing users, integrations, persisted data, public APIs, CLI behavior, or documented workflows break?

5. **Ownership boundaries**
   Is behavior implemented in the canonical layer, or duplicated in a caller/UI/script?

6. **Pragmatism**
   Does the complexity match the severity of the real problem, or is the change solving an imagined edge case?

7. **API and config surface**
   Does new surface represent a real boundary? Is it typed, documented, and validated?

8. **State and recovery**
   Is important state durable, inspectable, and recoverable? Are async/event flows reconciled after disconnects or partial failures?

9. **Security and data boundaries**
   Focus on concrete exploit or data-loss paths: unsanitized input, command injection, SQL injection, hardcoded secrets, unsafe crypto, privilege escalation, data exposure, memory safety, or concurrency bugs that corrupt state.

10. **Verification**
   Are tests, examples, screenshots, logs, or real workflow runs sufficient for the risk level?

11. **Dependencies and supply chain**
    If dependencies or lockfiles changed, check for downgrades, newly introduced packages, very recent releases, provenance concerns, and whether the change was intentional. Use `references/supply-chain-security.md` for deeper review.

## Review Method

- Read the diff and the surrounding code before judging.
- In monorepos or modular repositories, read the closest relevant instruction file for each changed package.
- Trace the user-visible or system-visible path when possible.
- Check whether tests verify behavior rather than implementation details.
- Treat tests that only mock the unit under test and assert calls as weak evidence unless no real path is practical.
- For UI changes, prefer screenshot or video evidence from the actual product path.
- For backend, API, CLI, or script changes, prefer exact commands and output from running the real path.
- Prefer concrete file/line findings over broad commentary.
- If a claim depends on external docs, package metadata, security advisories, or runtime behavior, cite or reproduce it.
- Check the system date before interpreting CVE years, release ages, or time-sensitive security claims.
- Critically evaluate review comments before implementing them; not all feedback improves correctness or clarity.

## Findings Format

Start with a short rating:

- `Good`: simple, compatible, well-verified; approve without inventing feedback.
- `Acceptable`: works, but one or more meaningful improvements remain.
- `Needs rework`: fundamental correctness, compatibility, security, or design issues.

Then lead with findings, ordered by severity.

For each finding:

- identify the file and line
- label the category: `Correctness`, `Data Shape`, `Complexity`, `Compatibility`, `Security`, `Testing`, `Evidence`, `Dependency`, or `Maintainability`
- explain the failure mode
- explain why it matters
- suggest a concrete fix or verification

Keep individual findings terse and actionable. A good inline-style finding is one line: location, problem, fix. Expand only for security, architecture, or ambiguity where compression would hide the reasoning.

For over-engineering findings, use direct tags when helpful:

- `delete`: remove dead code, speculative flexibility, or unused layers
- `stdlib`: replace hand-rolled code with a standard library feature
- `native`: use a platform feature instead of custom code or dependency
- `yagni`: remove abstraction/config/flexibility with one caller or no real use
- `shrink`: same behavior in less code

Always end with:

- `Risk Assessment`: LOW, MEDIUM, or HIGH with one sentence explaining the classification
- `Verdict`: worth merging, worth merging after small fixes, or needs rework
- `Key Insight`: one sentence naming the most important architectural observation

If no issues are found, say so directly and mention any remaining test gaps or residual risk.

## Anti-Patterns

- reviewing only the changed lines when the behavior crosses module boundaries
- asking for broad refactors without tying them to a real failure mode
- accepting mock-only coverage for user-visible, security, or integration behavior
- leaving generic comments like "needs tests" without naming what behavior to test
- implementing review feedback without checking whether it fixes a real problem
- posting style nits that a formatter or linter should handle
- commenting on acceptable code just to show that it was inspected
- treating "tested locally" as evidence without commands, outputs, screenshots, or other artifacts
- writing long review comments where one line can name the failure and fix

## Optional References

- Use `references/risk-assessment.md` when the PR touches production, security, external side effects, public APIs, persisted data, or large cross-cutting behavior.
- Use `references/supply-chain-security.md` when dependencies, lockfiles, package manager metadata, or GitHub Actions versions change.
