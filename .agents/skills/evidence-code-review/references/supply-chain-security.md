# Supply Chain Security Reference

Use this reference when reviewing dependency, lockfile, package manager, or workflow-action changes.

## Dependency Review Checklist

- Identify every added, removed, upgraded, or downgraded dependency.
- Check whether the lockfile change matches the manifest change.
- Treat downgrades as review-worthy unless the PR explains them.
- Check release age for newly added or upgraded packages. Very recent releases deserve extra scrutiny.
- Prefer package-manager metadata, upstream release notes, and repository tags over generated summaries.
- Check whether the package name is close to a popular package name, which can indicate typosquatting.
- Check whether the package has a plausible maintainer, source repository, changelog, and release history.
- For security fixes, confirm the affected version range and the fixed version from an authoritative advisory or upstream note.

## GitHub Actions Updates

When a PR only updates GitHub Actions versions in workflow files:

- Identify every changed `uses:` action.
- Confirm at least one workflow/check exercised each changed action successfully.
- If only some changed actions were exercised, call out the gap.
- Prefer pinned commit SHAs for third-party actions when the repository policy requires immutability.

## Review Output

Dependency findings should state:

- package/action name
- old version and new version
- why the change is risky or likely safe
- what evidence was checked
- whether approval should wait for more age, provenance, CI, or maintainer review
