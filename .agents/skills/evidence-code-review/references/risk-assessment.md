# Risk Assessment Reference

Use this reference when a review needs explicit risk classification.

## LOW

Low-risk changes are narrow, reversible, and easy to verify.

Examples:

- internal refactor with equivalent behavior
- small documentation improvement
- isolated test change
- local UI copy or layout adjustment with screenshot evidence

Expected evidence:

- relevant unit check, screenshot, or direct diff inspection
- clear statement of residual risk

## MEDIUM

Medium-risk changes affect behavior, integration boundaries, or maintenance cost, but have limited blast radius.

Examples:

- new endpoint or CLI option
- config behavior change
- dependency update with clear provenance
- changes to async flow, retries, caching, or persistence
- user-visible behavior with targeted verification

Expected evidence:

- tests that fail on regression
- real-path command output or screenshot/video for user-visible behavior
- compatibility notes for public contracts

## HIGH

High-risk changes can break users, leak or corrupt data, affect production, or create hard-to-recover failures.

Examples:

- public API or persisted format break
- database migration or destructive operation
- permission, auth, secret, or security boundary change
- broad dependency or runtime update
- production deployment workflow change
- concurrency or recovery logic in a distributed system

Expected evidence:

- explicit migration or rollback plan
- real-path validation
- dry-run or preview artifact when possible
- human review from the owner of the affected boundary

## Risk Factors

Raise risk when the change:

- touches external side effects
- changes default behavior
- changes public contracts
- lacks direct verification
- relies on timing or ordering
- introduces a new dependency
- affects secrets, identity, permissions, or user data
- is difficult to roll back

