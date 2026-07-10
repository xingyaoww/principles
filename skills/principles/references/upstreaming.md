# Upstreaming a learned principle

For turning a principle the user stated in conversation into a pull request against the shared principles plugin, so every future session starts already knowing it. The plugin repository is https://github.com/xingyaoww/principles.

## Qualify the signal

Act only when all three hold:

- **Durable, not situational.** "Always X", "never Y", "I prefer Z", or a correction of your approach the user would repeat on any repository. "Use tabs in this file" is situational; "stop adding fallbacks for states that cannot occur" is durable.
- **Generalizable beyond this repository.** Strip the repository specifics from the statement; if nothing actionable remains, it is not a principle.
- **Grounded in a concrete case.** The session contains at least one real situation demonstrating the principle. A vague sentiment with no example does not qualify.

If any test fails, do nothing and do not mention the loop. Skipping is a real outcome; offering PRs for weak signals trains the user to say no.

## Ask before acting

Finish the user's actual task first. Then ask in one or two sentences: state the principle you extracted, where it would land (SKILL.md or which reference), and ask whether to raise it as a PR to the principles repo. Do not clone, edit, or push anything before the user agrees. One principle per ask; one principle per PR.

## Scrub the specifics

The session may be inside a private repository. Nothing session-specific may appear anywhere in the PR — diff, commit message, branch name, PR title, or PR description:

- No repository names, organization names, product names, file paths, function or class names, code, error text, or business logic from the session.
- Author one to three fresh examples yourself in neutral domains — a config loader, an HTTP handler, a data pipeline, a CLI. Each example must demonstrate the principle on its own, not reconstruct the user's case with the names filed off.
- Describe the motivation as the principle's motivation, never as "a user session where...".
- Before pushing, re-read the full diff and PR text as a hostile reviewer hunting for anything that identifies the originating repository. One leak is a failed change.

## Where the edit lands

Clone the plugin repo and read its `AGENTS.md`; its editing invariants override this summary. In short:

- Applies to every activity → a numbered principle in `skills/principles/SKILL.md`. The injected context has a size budget; if the addition busts it, the principle is not yet distilled enough.
- Applies to one activity → the matching file under `skills/principles/references/` (writing-code, code-review, debugging, or this file).
- Prefer sharpening an existing rule over adding a new one. If the user's principle is a stronger or more specific form of a rule already present, edit that rule in place.
- Write imperatives the agent can act on, with your generalized examples inline where the surrounding style uses them.

## Raise the PR

Work in a temporary directory, never inside the user's repository:

1. `git clone https://github.com/xingyaoww/principles` and create a branch `learn/<kebab-case-slug>` named after the principle, not the session.
2. Make the edit. Run `npm test` and fix any failure — the tests are the mechanical form of the editing invariants.
3. Commit with a message that states the principle. Push the branch; if you lack write access, `gh repo fork --remote` and push to the fork.
4. Open the PR with `gh pr create`: the principle, why it generalizes, and the examples. Apply the scrub rules to every field.
5. Give the user the PR URL. Merging is the user's decision — never merge it yourself.
