# Debugging

Debug by hypothesis, not by patch roulette. A fix applied without a confirmed cause is a new bug with better PR wording.

## Loop

1. **Reproduce first.** Capture the failing behavior as a command, test, or recorded trace. No reproduction, no confidence.
2. **State a falsifiable hypothesis.** "X fails because Y" — written so an experiment can prove it wrong.
3. **Run the cheapest high-signal experiment.** Prefer reading the actual state (logs, data, bisect, single targeted probe) over speculative edits.
4. **Record what each experiment ruled out.** Eliminated hypotheses are progress; unrecorded ones get re-tested by the next agent.
5. **Fix the root cause, not the symptom.** If the fix does not explain the original observation end-to-end, the investigation is not done.
6. **Upgrade the harness so this class of bug dies.** Add the regression test or assertion that would have caught it. Then fix what made the investigation slow: an error message too vague to diagnose becomes one that names the fix; a manual reproduction becomes a script; hypotheses you eliminated get recorded in the repo where the next investigator will look.

## Signals of a symptom patch

- The fix is a retry, a sleep, a broadened catch, or a null check with no story for how the value got there.
- The fix works but nobody can say why the bug happened only sometimes.
- The same area has been "fixed" more than once this quarter.

## Flaky tests

A flaky test is a real bug in the test, the code, or the environment — pick which, with evidence, before adding retries. Retries without a diagnosis convert a loud failure into a silent one.
