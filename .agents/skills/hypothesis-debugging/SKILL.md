---
name: hypothesis-debugging
description: Use for bugs, flaky tests, regressions, incident investigation, performance issues, or cases where a previous fix treated symptoms rather than root cause.
---

# Hypothesis Debugging

Debugging is experiment design. The goal is to identify the root cause with evidence, not to make random changes until the symptom disappears.

## Method

1. **State the symptom precisely.**
   Include the failing command, observed behavior, expected behavior, environment, and reproduction status.

2. **List competing hypotheses.**
   Keep the first list short. Prefer categories that can be falsified quickly: input, config, dependency, state, timing, permissions, API contract, runtime environment, or recent change.

3. **Choose the cheapest high-signal experiment.**
   A good experiment has clear expected outcomes:
   - If hypothesis A is true, we should see X.
   - If hypothesis A is false, we should see Y.

4. **Change one variable at a time.**
   Avoid edits that make it impossible to tell which change mattered.

5. **Record what each experiment ruled out.**
   Keep the reasoning visible in notes, comments, tests, or the final report.

6. **Patch the root cause.**
   A fix should explain why the symptom happened and prevent the same class of failure from silently returning.

## Evidence Sources

Use the most direct evidence available:

- failing tests and exact logs
- minimal reproduction
- bisect or recent diff
- runtime traces and structured logs
- API request/response bodies
- database or event snapshots
- screenshots for UI behavior
- stress or repeated runs for timing-sensitive behavior

## Anti-Patterns

- changing several things at once
- adding retries before understanding why the operation fails
- hiding errors behind generic messages
- accepting a passing run without explaining the original failure
- treating timing-sensitive behavior as fixed without repeated or stress validation

## Output Expectations

Report:

- root cause or current best hypothesis
- evidence collected
- change made
- verification result
- remaining uncertainty, if any
