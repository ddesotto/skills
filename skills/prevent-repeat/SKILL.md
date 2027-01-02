---
name: prevent-repeat
description: Turn a mistake that keeps coming back into a check that stops it. Use when the user corrects something they have corrected before, when a change breaks a rule already written in AGENTS.md or a skill, when a fix reverts or repeats an earlier one, or when asked to add a lint rule or guard.
---

# Prevent the repeat

A written rule that was broken will be broken again. Change the repository so the mistake fails on its own.

## Is it a repeat?

It is if the same correction appears in an earlier message, a memory, a review comment, a revert or an earlier fix, or if a written rule already forbids it. Once is not a pattern: fix it and move on.

Fix the instance and finish the task first. Then propose the check. Do not add it to the current diff unasked.

## Choose the level

Take the first one that works, and say why the ones above it do not:

1. **Remove the chance.** One owner for the state, one way to do the task, internals that cannot be imported. Delete the old pattern agents copy from.
2. **Types.** Make the wrong value fail to compile.
3. **Lint.** Prefer a rule the linter already has, then a restricted import or element, then the repository's own check script. Write a new rule last.
4. **Test.** For behavior, use `add-tests`.
5. **Prose.** Only for judgment that no check can make. Give one example of the mistake.

## Propose it

Keep it to four lines and wait for a yes:

- **Mistake:** what happened, with two places it happened.
- **Check:** the level, and the file it goes in.
- **Would have caught:** the commit or line.
- **Cost:** how many places break it today, and what correct code it might reject.

## Add it

1. **Watch it fail on the real mistake.** Use the old code from git history as the fixture. Then run it on correct code and see it pass.
2. **Write the error for an agent that sees only that line.** Name the function, component or file to use instead: "Import the wrapped control from packages/ui."
3. **Block new cases only.** If old code breaks the rule, record today's count and fail when it rises. Never raise the count to get a change through.
4. **Run the same command everywhere:** locally, in the hooks and in CI.
5. **Allow an exception on the line itself, with a reason.** If exceptions pile up, the rule is wrong. Fix or drop it.
6. Commit it alone. Delete the prose rule it replaces.

If the same mistake happens in another repository too, say so. The rule may belong in the shared plugin.
