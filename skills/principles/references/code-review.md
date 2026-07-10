# Code review

Reviews exist to catch real failure modes, not to demonstrate effort. If the code is good, approve it — do not manufacture feedback.

## Three questions first

1. Is this solving a real problem or an imagined one?
2. Is there a simpler way?
3. What will this break?

## Priorities, in order

1. **Data structures.** Bad programmers worry about the code; good programmers worry about data structures. Flag: poor carrier choices that force special cases, unnecessary copying/transformation, unclear ownership and flow, missing boundary validation.
2. **Complexity and taste.** Elegant solutions eliminate special cases instead of adding conditionals. More than 3 levels of nesting means the design is wrong. Ten lines that could be three are a finding.
3. **Breaking changes.** Never break userspace: existing behavior, public interfaces, and callers outrank theoretical correctness. Ask what depends on the current behavior.
4. **Pragmatism.** Does the solution's complexity match the problem's severity? Reject over-engineering for edge cases that cannot occur.
5. **Security and correctness — real risks only.** Unsanitized input reaching shell/SQL/web sinks, hardcoded secrets, broken crypto use, actual privilege or data-exposure paths, data-corrupting concurrency bugs.

## Evidence discipline

- Ground every finding in the actual file, not in diff-hunk arithmetic; open the file and verify the line before citing it. Prefer "I could not locate X" over "X is missing."
- Each finding needs a concrete failure scenario (who hits it, doing what, what breaks), why it matters, and the smallest useful fix or verification.
- Skip style nits and formatting — linters exist. Do not post comments on acceptable code.

## Tests and proof

- Behavior changes need tests that exercise the real code path and assert on outputs or state. A pile of mocks asserting "function was called" is not a test; it cannot catch a regression.
- Claims like "tested locally" without runnable commands, output, or screenshots are not evidence.

## Comments in code

Flag comments that restate the code, narrate the diff ("previously X, now Y"), or describe non-local behavior with no mechanism to stay in sync. Reserve comments for non-obvious invariants, external workarounds, ordering/locking constraints, and deliberate trade-offs. Prefer restructuring or renaming over commenting.

## Dependencies

- A downgraded lockfile entry deserves a pointed question — was it intentional?
- New or bumped third-party dependencies published less than ~7 days ago are supply-chain risk: hold the approval until the release has aged and provenance checks out.

## Risk verdict

End every review with a risk assessment — 🟢 low / 🟡 medium / 🔴 high — with the key factor named. High risk means: do not auto-merge; a human validates the specific concern.

## Recurring feedback is a harness defect

The second time you write the same review comment, stop reviewing and fix the environment: propose the lint, structural test, or CI check that enforces the rule, with an error message that teaches the fix. Taste captured once in a check applies to every future change; taste repeated in comments applies to none of them.
