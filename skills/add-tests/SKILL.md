---
name: add-tests
description: Write, review or speed up tests that describe behavior. Use when adding or changing behavior, covering existing code or a regression, or repairing a brittle test or slow suite.
---

# Behavior tests

Read the repository's `TESTING.md` if it has one. It decides the runner, the layers and the commands.

## Write one

1. Start with the failure a user or API caller would notice. State the rule that must still hold after a rewrite.
2. Find the nearest existing test. Extend it if it can already show the failure.
3. Pick the cheapest layer that can show it. Use a real browser only when the failure needs one: layout, focus, a service worker.
4. Name the behavior: "sends one message when the run resumes after a crash".
5. **Watch it fail for the expected reason.** A test that passes before the change does not cover the change. If the code already works, break the rule in the code, see the test fail, then restore it.
6. Write the smallest code that passes. Run the file, then the suite.

## Rules

- Put input permutations beside the rule that owns them. Give each caller one wiring test.
- Use the real database, disposable. Fake only what leaves the system: model providers, email, third-party APIs. Copy each fake's response from a recorded one or the provider's docs.
- Never call a live model in a test. If the test needs one, it is an eval.
- Pass time, ids and randomness in when they affect the result.
- For access control, add a second user who must be refused, at every layer that claims to refuse them.
- For overlap, hold both operations at the point where they compete, then release them. For a retry, count the external side effects.
- Assert visible text, accessible names, returned values and stored rows. Do not assert class names, whole snapshots or incidental wording.
- Take expected values from the requirement, the fixture or a worked example, never from the code or its output.
- Use synthetic data. No real names, ids or files.

## Repair one

- **Failing after your change:** decide from the requirement whether the code or the test is wrong. Edit the test only if the requirement changed, and say so in the report. If the test and the requirement conflict, stop and ask. Do not bend the code to fit.
- **Brittle:** replace the assertion with an observable result. Check that a harmless edit passes and a real defect fails.
- **Slow:** run it alone and time setup and execution separately. Try a smaller case that still separates broken from fixed. Keep scale only when scale is the risk.
- **Flaky:** treat it as a bug and use `fix-bug`.

Report the commands you ran, what is covered and what you skipped.
