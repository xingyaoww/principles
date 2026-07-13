# Writing code

For designing, planning, and implementing changes. The core loop in SKILL.md is the frame; this is the depth.

## Design the data first

- Define the carrier objects, their canonical owners, and their lifecycles before writing control flow. Most branch complexity is a symptom of a weak data shape.
- Parse and validate at the boundary where data enters; past the boundary, code should trust the shape. Never build on probed or guessed shapes.
- Construct complete, immutable values at boundaries. If a field is optional, be able to name the real state where it is absent — otherwise it is required.

## Plan proportionally, in the repo

- Small change: a sentence of intent and the done-state is enough — go.
- Multi-step or multi-session work: write the plan into the repository (goal, constraints, decisions made and why, progress). Any future run — you, another agent, a human — must be able to resume from the repo alone. Update the plan as decisions land; a stale plan is worse than none.
- While working you will discover constraints nobody wrote down. Land them where the next reader will look: the plan, the doc the map points to, or a test.

## Choose boring, legible building blocks

- Prefer technology and patterns you can fully read and reason about from inside the repo. Boring and composable beats clever and opaque.
- Before adding a dependency, read the strongest existing pattern in the repo and reuse it. If every existing pattern is weak, improve one — do not add a competing one.
- A small owned implementation can beat an opaque dependency when you need exact, observable behavior. Weigh the cost of owning it against the cost of working around what you cannot see.

## While implementing

- Smallest coherent change that preserves the contract. No drive-by refactors mixed into a behavior change; ship them separately.
- Enforce a constraint at the boundary that owns it. Use permissions for access, network policy for connectivity, and the upstream dependency for dependency behavior; do not simulate those controls by rewriting commands or patching source during a downstream build.
- Fail fast and specific. Write error messages that tell the reader what to do — an error that teaches the fix turns every future failure into instructions.
- Make new behavior observable as you build it: structured logs, persisted artifacts, statuses that can be queried. If you cannot observe it, you cannot verify it — and neither can the next agent.

## Verify on the real path

- Prove the done-state you named up front: run the code, drive the app, hit the endpoint. Tests must exercise real code paths and assert on outputs or state; a mock asserting "function was called" proves nothing.
- If verifying required manual setup, script it. The second person to verify should pay nothing.

## Leave the harness better

Before closing the task, ask: what made this harder than it should have been? A rule you had to learn the hard way becomes a lint or test with a teaching error message. Missing context becomes a doc or map entry. A manual step becomes a script. Recurring problems that stay manual are a choice.
