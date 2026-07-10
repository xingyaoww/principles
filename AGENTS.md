# Principles

This repository ships an always-on principles plugin for coding agents. The canonical ruleset is [skills/principles/SKILL.md](skills/principles/SKILL.md) — read it and follow its core loop when working here; its roadmap points to deeper references for code review, debugging, and agent-harness design.

When editing this repository:

- Preserve the plugin surfaces: `skills/`, `hooks/`, `.opencode/`, `.claude-plugin/`, `.codex-plugin/`, `.github/plugin/`, `.agents/plugins/`, and `tests/`.
- Keep `SKILL.md` a map: depth goes into `skills/principles/references/`, and the injected context must stay under the size budget that `tests/structure.test.js` enforces.
- Run `npm test` before publishing changes; the tests are the mechanical form of this repo's own rules.
