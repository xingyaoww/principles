# Agent harness engineering

How to design repositories, docs, and tooling when coding agents do most of the execution. Distilled from OpenAI's ["Harness engineering"](https://openai.com/index/harness-engineering/) (Lopopolo, 2026) and aligned with this skill's principles.

The role shift: the engineer's primary job stops being writing code and becomes designing environments, specifying intent, and building feedback loops that let agents do reliable work. Humans steer; agents execute.

## Give agents a map, not a manual

A giant always-loaded instruction file fails predictably: context is scarce, so it crowds out the task; when everything is important, nothing is; it rots instantly; and a single blob cannot be mechanically checked. Instead:

- Keep the root instruction file (AGENTS.md / CLAUDE.md) a short table of contents — pointers, not content.
- Put knowledge in structured, versioned files the agent opens on demand (progressive disclosure): design docs, product specs, architecture maps, generated references.
- Validate the knowledge base mechanically: linters/CI for freshness, cross-links, and structure; a recurring doc-gardening pass that finds docs contradicting real code behavior.

## The repository is the system of record

Anything the agent cannot reach in-context effectively does not exist — decisions in chat threads, external docs, or heads are as invisible to agents as to a hire joining three months later. Push aligned decisions, execution plans, decision logs, and tech-debt trackers into the repo as first-class, versioned artifacts. Complex work gets an execution plan with a progress log; completed plans stay as history.

## Optimize for agent legibility

- Prefer boring, composable, well-trained-on technology; it is easier for agents to model.
- Prefer dependencies the agent can fully read and reason about in-repo; sometimes a small owned implementation beats an opaque upstream package.
- Make runtime behavior observable to the agent: bootable-per-worktree app instances, driveable UI, queryable logs/metrics/traces. Verification prompts like "no critical journey exceeds two seconds" only work when the agent can measure them.

## Enforce invariants, not implementations

- Encode architecture as strict boundaries with validated dependency directions; let agents move freely inside them. Enforce boundaries centrally, allow autonomy locally.
- Turn recurring review feedback and taste into custom linters and structural tests — rules encoded once apply everywhere at once. Write lint error messages that inject remediation instructions into the agent's context.
- When documentation falls short, promote the rule into code. Prose that keeps getting violated wants to be a check.

## Feedback loops over willpower

When an agent fails, the fix is almost never "try harder." Ask: what capability is missing, and how do we make it legible and enforceable? Then add the tool, guardrail, or doc — ideally by having the agent write it. Drive changes through loops (self-review, agent reviewers, CI) until the checks pass rather than until the prose sounds done.

## Garbage-collect entropy continuously

Agents replicate existing patterns, including bad ones; drift compounds. Encode golden principles (e.g., shared utilities over hand-rolled helpers; validate at boundaries instead of probing data "YOLO-style"), then run recurring cleanup passes that scan for deviations and open small, quickly reviewable fix-ups. Pay tech debt in small continuous increments — capture human taste once, enforce it continuously.

## Throughput changes process

When agent throughput far exceeds human attention, corrections are cheap and waiting is expensive: keep merge gates minimal, keep PRs short-lived, spend human review where judgment is actually required, and let agent-to-agent review absorb the rest.
