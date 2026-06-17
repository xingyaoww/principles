---
name: safe-change-workflow
description: Use before destructive, external, production-affecting, security-sensitive, data-sensitive, or large batch changes. Requires isolation, preview, verification, and rollback thinking.
---

# Safe Change Workflow

Use this skill when a mistake could damage data, leak secrets, affect production, contact external systems, or create expensive resources.

## Compatibility First

For public APIs, persisted formats, commands, workflows, and integrations, treat compatibility as a risk boundary. Breaking changes need an explicit migration path, deprecation plan, or user approval.

## Three-Stage Pattern

### 1. Capture

Work from a stable input snapshot whenever possible.

- identify the exact scope
- collect current state read-only
- save inputs or manifests locally
- record counts, paths, IDs, or hashes

### 2. Process

Apply the change in an isolated or reversible environment.

- use a branch, sandbox, staging system, dry-run mode, or local preview
- produce a reviewable diff or artifact
- keep logs and intermediate outputs
- avoid writing to production during exploration

### 3. Verify And Release

Only execute the irreversible step after review.

- compare preview against intended scope
- run relevant tests or checks
- confirm rollback or remediation path
- record what was executed

## Dry-Run Checklist

- What will change?
- Which files, records, accounts, resources, or users are affected?
- What proves the scope is correct?
- What is the rollback or remediation plan?
- What artifact can a reviewer inspect before execution?

## High-Risk Signals

Use this workflow for:

- file deletion or bulk overwrite
- database migrations or writes
- cloud resource creation, deletion, or permission changes
- secret handling
- production configuration
- external messages, comments, posts, emails, or tickets
- financial, user, health, or private data
- broad automated edits across many files or records
- public API, persisted data, CLI, or configuration contract changes

## Temporary Work Artifacts

Use a dedicated temporary directory for artifacts that help reviewers but should not become product documentation:

```text
.pr/
├── design.md
├── investigation.md
└── scripts/
```

Use this for design rationale, debugging notes, screenshots, local repro scripts, or analysis that should be removed before merge unless the project says otherwise.

## Output Expectations

Before execution, provide:

- scope summary
- dry-run or preview artifact
- verification plan
- rollback or remediation plan

After execution, provide:

- exact action taken
- verification result
- remaining risk
