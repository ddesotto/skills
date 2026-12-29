---
name: root-cause
description: Trace a defect to the rule that caused it and fix it there. Use when something is broken, wrong, flaky or failing in production, or when an earlier fix did not hold.
---

# Root cause

1. **Reproduce it.** Get the failure in front of you: a test, a request, a screen. If you cannot, say what evidence is missing and collect that first.
2. **Trace it from the source.** Follow the real data from where it enters to where it goes wrong. The first wrong value marks the cause. The place that crashed often does not.
3. **Name the rule.** Write one sentence: "X should always Y, and Z breaks it." If two fixes have already failed, write down the assumption they share and test that.
4. **Fix the owner.** Change the component that owns the rule and make every affected consumer use it. Search for the same mistake elsewhere.
5. **Test the rule.** The reported case is one example. Add an unrelated input, existing stored data and new data. See the test fail before the fix.

## Not a fix

- A special case for one customer, account, record or year.
- A guard that hides a state which should not exist.
- A retry added to a flaky test. Find the shared state, the clock or the ordering.
- A manual edit to production data. If stored data needs repair, write a repeatable migration or backfill that runs through the normal deployment.

Done when the reproduction passes, an unrelated case passes, and you can say why the defect happened. If the evidence only supports a guess, call it a guess.
