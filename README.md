# AI Coding Template

A portable template for AI-assisted software work across coding agents.

The repository provides:

- shared root instructions in `AGENTS.md`
- a Claude-compatible `CLAUDE.md` symlink to `AGENTS.md`
- portable Agent Skills under `.agents/skills`
- a `.claude/skills` symlink to the same skill directory
- small scripts to check or materialize the compatibility layout

## Repository Layout

```text
.
├── AGENTS.md
├── CLAUDE.md -> AGENTS.md
├── .agents/
│   └── skills/
│       ├── caveman/
│       ├── caveman-commit/
│       ├── caveman-review/
│       ├── coding-principles/
│       ├── evidence-code-review/
│       ├── hypothesis-debugging/
│       ├── ponytail/
│       ├── ponytail-review/
│       ├── safe-change-workflow/
│       └── show-me/
├── .claude/
│   └── skills -> ../.agents/skills
└── scripts/
    ├── doctor-agent-surfaces.sh
    ├── materialize-claude-skills.sh
    └── update-vendored-skills.sh
```

## How To Use

Copy or template this repository into a project, then customize the project-specific parts of `AGENTS.md`:

- setup commands
- test commands
- project layout
- deployment or release workflow
- sensitive paths and risk boundaries

Keep durable engineering principles in skills when they are task-specific. Root instructions are loaded every session, so they should stay short.

`AGENTS.md` acts as the always-loaded index. It names each repository skill, points to the exact `.agents/skills/<skill>/SKILL.md` file, and tells agents when to read it.

## Compatibility Notes

This repository uses symlinks for compatibility:

- `CLAUDE.md -> AGENTS.md`
- `.claude/skills -> ../.agents/skills`

On platforms where symlinks are inconvenient, run:

```bash
scripts/materialize-claude-skills.sh
```

That script replaces `.claude/skills` with a copied directory.

Run this to check the layout:

```bash
scripts/doctor-agent-surfaces.sh
```

## Design Principle

The template keeps three layers separate:

1. **Root instructions**: short rules every session should see.
2. **Skills**: reusable workflows and checklists loaded only when relevant.
3. **Project-specific context**: commands, architecture, boundaries, and examples for the current repository.

## Public Inputs

This template is a public, generalized rewrite of engineering guidance patterns used in mature agent-assisted software projects. It intentionally avoids copying private context or project-specific memory. When borrowing from an existing repository's instructions, keep only reusable principles and leave repository-specific commands, paths, and implementation notes behind.

Public inputs currently reflected in the template include patterns from OpenHands repository instructions and code-review guidance. Ponytail, Show Me, and Caveman are vendored as upstream skills under `.agents/skills/`; see `THIRD_PARTY_NOTICES.md` for source, commit, and license details.

To refresh vendored skills, run:

```bash
scripts/update-vendored-skills.sh
```
