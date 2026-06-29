# Engineering Principles

A small user-level skill/plugin for AI coding agents.

It keeps one ruleset active across sessions and subagents: observable done, existing path first, data shape before control flow, honest surface area, durable raw artifacts, hypothesis debugging, and risk gates for irreversible work.

## What Ships

```text
skills/engineering-principles/SKILL.md  # canonical ruleset
hooks/                                  # Claude/Codex/Copilot lifecycle hooks
.opencode/plugins/                     # OpenCode system-prompt injection
.codex-plugin/plugin.json              # Codex plugin manifest
.claude-plugin/plugin.json             # Claude plugin manifest
tests/                                  # hook and adapter checks
```

The repo intentionally avoids project-template files. Install it at the user or agent level instead of copying it into every codebase.

## Modes

- `light`: apply the loop with minimal output.
- `standard`: default; include evidence, compatibility impact, and residual risk.
- `strict`: challenge speculative surface, silent fallbacks, lossy summaries, and unsupported scope.

Switch modes with:

```text
/engineering-principles light
/engineering-principles standard
/engineering-principles strict
/engineering-principles off
```

Short aliases accepted by hooks: `/principles` and `/ep`.

## Install

Codex:

```bash
codex plugin marketplace add xingyaoww/ai-coding-template
```

Then open `/plugins`, install Engineering Principles, review and trust the lifecycle hooks, and start a new thread.

Claude Code:

```text
/plugin marketplace add xingyaoww/ai-coding-template
/plugin install engineering-principles@engineering-principles
```

OpenCode from a checkout:

```json
{ "plugin": ["./.opencode/plugins/engineering-principles.mjs"] }
```

The hooks require `node` on the non-interactive shell PATH. If Node is missing, the skill files still work; always-on hook injection will stay quiet.

## Development

```bash
npm test
```

This package derives its lifecycle hook architecture from Ponytail. See `NOTICE.md` for attribution.
