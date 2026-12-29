---
name: fix-bug
description: Find the root cause of a bug and fix it there. Use when something is broken, crashes, throws an error, gives a wrong result, is flaky or has regressed, when a test fails unexpectedly, or when an earlier fix did not hold.
---

# Root cause

1. **Reproduce it.** Get the reported failure in front of you: a test, a request, a screen. Check that it is the same symptom, not a nearby one. Treat a cause or fix suggested in the report as a claim to test. If you cannot reproduce it, say what evidence is missing and collect that first.
2. **Trace it from the source.** Follow the real data from where it enters to where it goes wrong. The first wrong value marks the cause. The place that crashed often does not.
3. **Name the rule.** Write one sentence: "X should always Y, and Z breaks it." Before you fix it, make one observation that would come out differently if you are wrong. Undo any fix that did not work. If two fixes have already failed, write down the assumption they share and test that.
4. **Fix the owner.** See a test fail first. Then change the component that owns the rule and make every affected consumer use it. Search for the same mistake elsewhere.
5. **Test the rule.** The reported case is one example. Add an unrelated input, existing stored data and new data.

## Not a fix

- A special case for one customer, account, record or year.
- A guard that hides a state which should not exist.
- A retry added to a flaky test. Find the shared state, the clock or the ordering.
- A manual edit to production data. If stored data needs repair, write a repeatable migration or backfill that runs through the normal deployment.

Done when the reproduction passes, an unrelated case passes, and you can say why the defect happened. If the evidence only supports a guess, call it a guess. For a flaky failure, run the reproduction enough times that the old failure rate would have shown.
