---
name: evidence-code-review
description: Use when reviewing code, pull requests, design changes, or implementation plans. Focuses on behavioral risks, missing verification, ownership boundaries, and source-backed findings.
---

# Evidence Code Review

Use a review stance: prioritize bugs, regressions, security issues, boundary mistakes, missing verification, and maintainability risks.

## Review Priorities

1. **Behavioral correctness**
   Does the change do what it claims on the real path, not only in isolated code?

2. **Simplicity and data shape**
   Could the change become simpler by reshaping data structures, data flow, or ownership instead of adding conditionals?

3. **Backward compatibility**
   Could existing users, integrations, persisted data, public APIs, CLI behavior, or documented workflows break?

4. **Ownership boundaries**
   Is behavior implemented in the canonical layer, or duplicated in a caller/UI/script?

5. **API and config surface**
   Does new surface represent a real boundary? Is it typed, documented, and validated?

6. **State and recovery**
   Is important state durable, inspectable, and recoverable? Are async/event flows reconciled after disconnects or partial failures?

7. **Security and data boundaries**
   Are secrets, permissions, user data, and external side effects handled with least privilege and auditability?

8. **Verification**
   Are tests, examples, screenshots, logs, or real workflow runs sufficient for the risk level?

## Review Method

- Read the diff and the surrounding code before judging.
- In monorepos or modular repositories, read the closest relevant instruction file for each changed package.
- Trace the user-visible or system-visible path when possible.
- Check whether tests verify behavior rather than implementation details.
- Prefer concrete file/line findings over broad commentary.
- If a claim depends on external docs or runtime behavior, cite or reproduce it.
- Critically evaluate review comments before implementing them; not all feedback improves correctness or clarity.

## Findings Format

Lead with findings, ordered by severity.

For each finding:

- identify the file and line
- explain the failure mode
- explain why it matters
- suggest a concrete fix or verification

If no issues are found, say so and mention remaining test gaps or residual risk.

## Anti-Patterns

- reviewing only the changed lines when the behavior crosses module boundaries
- asking for broad refactors without tying them to a real failure mode
- accepting mock-only coverage for user-visible, security, or integration behavior
- leaving generic comments like "needs tests" without naming what behavior to test
- implementing review feedback without checking whether it fixes a real problem
