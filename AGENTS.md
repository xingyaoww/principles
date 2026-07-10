# Principles

This repository ships an always-on principles plugin for coding agents. The canonical ruleset is [skills/principles/SKILL.md](skills/principles/SKILL.md) — read it and follow its core loop when working here; its roadmap points to deeper references for writing code, code review, and debugging.

## Invariants for editing the skill

The skill's audience is the agent producing code, and its shape is the product. Preserve these when changing it:

- **Map, not manual.** SKILL.md holds only the core loop, principles that apply to every task, and the roadmap. Depth goes in `skills/principles/references/`. The injected context has a size budget enforced by `tests/structure.test.js` — if a change busts it, move content into a reference instead of raising the budget.
- **Organize by activity, not by source.** References answer "what task is the agent doing" (writing code, reviewing, debugging), never "what article did this come from." When integrating new material — a blog post, a paper, another skill — distill it into agent-directed imperatives and merge it into the matching activity reference. Do not add a file that summarizes a source; attribution belongs in README or NOTICE, not in the skill.
- **Write for the agent, not about the practice.** Every line is an instruction the agent can act on ("parse at the boundary", "script the manual repro"), not narrative for human readers ("teams have found that..."). If a sentence does not change what the agent does next, cut it.
- **Universal vs. specific.** A rule that applies to every activity is a principle in SKILL.md; a rule that applies to one activity lives in that activity's reference. A new reference is justified only by a genuinely new activity, not by a new topic within an existing one.
- **Every reference is on the roadmap.** Bidirectional linking is enforced by `tests/structure.test.js`; a reference no roadmap entry points to is dead surface.
- **Tend this harness too.** When an editing rule here is violated twice, encode it as a check in `tests/structure.test.js` with an error message that teaches the fix, following the skill's own principle 10.

## Repository rules

- Preserve the plugin surfaces: `skills/`, `hooks/`, `.opencode/`, `.claude-plugin/`, `.codex-plugin/`, `.github/plugin/`, `.agents/plugins/`, and `tests/`.
- Run `npm test` before publishing changes; the tests are the mechanical form of this repo's own rules.
