---
name: coding-principles
description: Use when designing, implementing, or refactoring code, especially when ownership boundaries, API surface, verification, or agent workflow design matter.
---

# Coding Principles

Use this skill to turn broad implementation work into a verifiable engineering plan.

## Core Thesis

Coding is building verifiable feedback loops. Code is the changeable medium; durable value lives in intent, context, boundaries, observability, and evidence.

## Principles

1. **Define done as an observable state.**
   A task is ready to implement when completion can be checked by a test, script, diff, screenshot, log, metric, or review checklist.

2. **Use code to buy observation.**
   Temporary scripts, repro harnesses, snapshots, and visualizations are valid tools when they reveal system truth. Keep the learning; delete the scaffolding when it stops helping.

3. **Preserve intent, context, and boundaries.**
   Types, docs, tests, examples, and pull request notes should explain what matters, where the boundary is, and what not to do.

4. **Design the data path before the control flow.**
   Well-shaped data structures and clear data flow often remove conditional complexity. Identify the core entities, relationships, ownership, and transformations before adding logic.

5. **Prefer immutable carrier data.**
   Configs, tasks, events, and persisted result records should usually be frozen
   or immutable. Avoid constructing partially empty carrier objects and filling
   them through later assignment. Construct complete values at the boundary, or
   return a new value with explicit updates. Keep mutation local to runtime
   accumulators where it is the simpler model.

6. **Prefer simple designs that remove special cases.**
   The best simplification makes an edge case become a normal case. Prefer reshaping the model or boundary over adding another branch.

7. **Preserve compatibility deliberately.**
   Stability is part of the product. Consider existing users, persisted data, public APIs, command behavior, and integration contracts before changing behavior.

8. **Prefer canonical owners over local cleverness.**
   Put behavior in the layer that owns it. Runtime behavior belongs in runtime code, provider differences in adapters, authorization in server-side contracts, and UI code in presentation surfaces.

9. **Keep surface area honest.**
   New APIs, flags, config, tools, and skills should correspond to real use cases or boundaries. Remove speculative knobs.

10. **Make state durable and inspectable.**
   Important state should not exist only in conversation, process memory, or timing assumptions. Prefer files, diffs, event logs, snapshots, database rows, traces, and structured logs.

11. **Persist raw artifacts before derived summaries.**
   Runtime, rollout, and environment stages should run the system and persist
   the raw durable artifacts they can observe. Avoid lossy intermediate summaries
   in runners just because reports may want metrics later. Let downstream report,
   eval, or training stages process raw artifacts into derived metrics.

12. **Debug by hypothesis.**
   Make a falsifiable guess, run the cheapest high-signal experiment, record what it ruled out, and then patch.

13. **Separate QA, CI, and review.**
   CI runs automated checks. QA validates real behavior. Review evaluates design, risk, and maintainability. They support each other but do not replace each other.

14. **Gate risk at the boundary.**
   Destructive, external, production, or sensitive operations need dry runs, preview artifacts, audit trails, and rollback plans.

15. **Optimize the bottleneck, not the visible pain.**
    Identify whether the bottleneck is context, tests, deployment, observability, ownership, dependency topology, or model/tool capability before adding new machinery.

## Implementation Checklist

- What exact state counts as done?
- What are the core data structures and how does data move through them?
- Which layer owns the behavior?
- What existing users, APIs, data, or integrations might be affected?
- Does this add API/config/tool surface? If yes, what real boundary justifies it?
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
