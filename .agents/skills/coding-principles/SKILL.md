---
name: coding-principles
description: Use when designing, implementing, or refactoring code, especially when ownership boundaries, API surface, verification, or agent workflow design matter.
---

# Coding Principles

Use this skill to turn broad implementation work into a verifiable engineering plan.

For stronger versions of specific sub-principles, use the vendored skills:

- Read `.agents/skills/ponytail/SKILL.md` when the main risk is over-engineering, dependency bloat, or unnecessary code.
- Read `.agents/skills/show-me/SKILL.md` when the user needs a visual, code-grounded explanation of a repo, mechanism, or change.
- Read `.agents/skills/caveman/SKILL.md` only when the user asks for terse communication or token reduction.

## Core Thesis

Coding is building verifiable feedback loops. Code is the changeable medium; durable value lives in intent, context, boundaries, observability, and evidence.

## Principles

1. **Define done as an observable state.**
   A task is ready to implement when completion can be checked by a test, script, diff, screenshot, log, metric, or review checklist.

2. **Use code to buy observation.**
   Temporary scripts, repro harnesses, snapshots, and visualizations are valid tools when they reveal system truth. Keep the learning; delete the scaffolding when it stops helping.

3. **Preserve intent, context, and boundaries.**
   Types, docs, tests, examples, and pull request notes should explain what matters, where the boundary is, and what not to do.

4. **Climb the minimal implementation ladder.**
   Before writing custom code, stop at the first rung that works: do not build it, use the standard library, use a native platform feature, use an already-installed dependency, write one line, or write the minimum custom code.

5. **Design the data path before the control flow.**
   Well-shaped data structures and clear data flow often remove conditional complexity. Identify the core entities, relationships, ownership, and transformations before adding logic.

6. **Prefer immutable carrier data.**
   Configs, tasks, events, and persisted result records should usually be frozen
   or immutable. Avoid constructing partially empty carrier objects and filling
   them through later assignment. Construct complete values at the boundary, or
   return a new value with explicit updates. Keep mutation local to runtime
   accumulators where it is the simpler model.

7. **Prefer simple designs that remove special cases.**
   The best simplification makes an edge case become a normal case. Prefer reshaping the model or boundary over adding another branch.

8. **Preserve compatibility deliberately.**
   Stability is part of the product. Consider existing users, persisted data, public APIs, command behavior, and integration contracts before changing behavior.

9. **Prefer canonical owners over local cleverness.**
   Put behavior in the layer that owns it. Runtime behavior belongs in runtime code, provider differences in adapters, authorization in server-side contracts, and UI code in presentation surfaces.

10. **Keep surface area honest.**
   New APIs, flags, config, tools, and skills should correspond to real use cases or boundaries. Remove speculative knobs.

11. **Make state durable and inspectable.**
   Important state should not exist only in conversation, process memory, or timing assumptions. Prefer files, diffs, event logs, snapshots, database rows, traces, and structured logs.

12. **Persist raw artifacts before derived summaries.**
   Runtime, rollout, and environment stages should run the system and persist
   the raw durable artifacts they can observe. Avoid lossy intermediate summaries
   in runners just because reports may want metrics later. Let downstream report,
   eval, or training stages process raw artifacts into derived metrics.

13. **Debug by hypothesis.**
   Make a falsifiable guess, run the cheapest high-signal experiment, record what it ruled out, and then patch.

14. **Separate QA, CI, and review.**
   CI runs automated checks. QA validates real behavior. Review evaluates design, risk, and maintainability. They support each other but do not replace each other.

15. **Gate risk at the boundary.**
   Destructive, external, production, or sensitive operations need dry runs, preview artifacts, audit trails, and rollback plans.

16. **Optimize the bottleneck, not the visible pain.**
    Identify whether the bottleneck is context, tests, deployment, observability, ownership, dependency topology, or model/tool capability before adding new machinery.

## Minimal Implementation Ladder

Before adding code, stop at the first true statement:

1. The requested thing does not need to exist yet. Explain the smaller path.
2. The standard library already solves it. Use that.
3. The platform already solves it. Use native browser, OS, database, language, or framework behavior.
4. An installed dependency already solves it. Use it without adding a new dependency.
5. One line is enough. Use one line.
6. Custom code is necessary. Write the minimum code that works.

Do not simplify away trust-boundary validation, error handling that prevents data loss, security, accessibility, calibration for real hardware or physical systems, or anything the user explicitly requested.

Non-trivial logic should leave one runnable check behind: a small test, self-check, demo assertion, or command that fails if the logic breaks. Trivial one-liners do not need ceremony.

## Implementation Checklist

- What exact state counts as done?
- Can this be skipped, solved by stdlib/native platform, or handled by an existing dependency?
- What are the core data structures and how does data move through them?
- Should carrier data be immutable or constructed complete at the boundary?
- Which layer owns the behavior?
- What existing users, APIs, data, or integrations might be affected?
- Does this add API/config/tool surface? If yes, what real boundary justifies it?
- What raw artifact should be persisted before deriving summaries or metrics?
- What is the narrowest useful change?
- What evidence will show the change works?
- What risk remains after verification?

## Output Expectations

When applying this skill, include:

- the intended completion criteria
- the data-structure and data-flow decision, when relevant
- the ownership/boundary decision
- the compatibility impact
- the verification plan or result
- any risk gate used for high-impact changes
