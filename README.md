# Engineering Principles

A small user-level skill/plugin for AI coding agents.

It keeps one ruleset active across sessions and subagents: observable done, existing path first, data shape before control flow, honest surface area, durable raw artifacts, hypothesis debugging, and risk gates for irreversible work.

## What Ships

```text
skills/engineering-principles/SKILL.md  # canonical ruleset
hooks/                                  # Claude/Codex/Copilot lifecycle hooks
.opencode/plugins/                      # OpenCode system-prompt injection
.codex-plugin/plugin.json               # Codex plugin manifest
.claude-plugin/                         # Claude Code plugin + marketplace manifests
.github/plugin/                         # Copilot CLI plugin + marketplace manifests
.agents/plugins/marketplace.json        # Codex marketplace manifest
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

Bare `/engineering-principles` switches to `standard`. An unrecognized mode keeps the current one and reports the typo instead of silently downgrading.

Mode switches are session-scoped: they survive resume and compaction, and a new session starts back at the default. To change the default, set the `ENGINEERING_PRINCIPLES_DEFAULT_MODE` environment variable or write `~/.config/engineering-principles/config.json`:

```json
{ "defaultMode": "strict" }
```

Host notes:

- The hooks also parse `/principles` and `/ep`, but those aliases only work on hosts that forward unrecognized slash text to hooks. On Claude Code, use the `/engineering-principles` skill command.
- Mode state is one file per host per user, so concurrent sessions on the same host share it: subagent injection and the statusline badge follow the most recent write.
- Copilot CLI does not process hook output on prompt submission, so a mode switch there takes effect for subsequently spawned subagents and the next session, without an in-session confirmation.
- OpenCode has no session lifecycle hook, so its mode state (including `off`) persists across sessions until you run the command again. Natural-language deactivation ("stop engineering principles" / "normal mode") works on Claude Code, Codex, and Copilot, but not on OpenCode.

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

Copilot CLI: the plugin manifests live in `.github/plugin/` (hooks in `hooks/copilot-hooks.json`). Add this repository through Copilot's plugin marketplace flow and trust the lifecycle hooks.

OpenCode from a checkout:

```json
{ "plugin": ["./.opencode/plugins/engineering-principles.mjs"] }
```

The hooks require `node` on the non-interactive shell PATH. If Node is missing, the skill files still work; the session-start hook reports the missing dependency once per session, and the per-prompt hooks stay quiet.

## Statusline

On Claude Code the plugin offers to add a statusline badge ([ENG], [ENG:STRICT]) on first startup. The suggested command points at a small wrapper in `~/.config/engineering-principles/` that the plugin regenerates at session start, so the badge survives plugin updates and degrades silently if the plugin is removed.

## Uninstall

Remove the plugin through your host's plugin manager, then clean up whatever you enabled:

- the `statusLine` entry in `~/.claude/settings.json` (or `$CLAUDE_CONFIG_DIR/settings.json`)
- `~/.config/engineering-principles/` (statusline wrapper and optional `config.json`)
- the `.engineering-principles-active` mode flag in `~/.claude`, `$CLAUDE_CONFIG_DIR`, the Codex/Copilot plugin data dir, or `~/.config/opencode`

## Development

```bash
npm test
```

Tests also run in CI on Linux and Windows (`.github/workflows/test.yml`).

This package derives its lifecycle hook architecture from Ponytail. See `NOTICE.md` for attribution.
