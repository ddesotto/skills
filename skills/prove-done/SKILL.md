---
name: prove-done
description: Check that a change works before calling it done. Use before reporting work as finished, before a commit or pull request, and after a refactor.
---

# Prove it is done

1. **Run the repository's full check.** Find it in `AGENTS.md`, `package.json` or CI. A subset does not count.
2. **Use the change.** For anything visible, open the running app with `agent-browser`, take the path a user takes, and look at the screen. Also trigger the failure and the empty state. For an API or a job, call it and read the stored result.
3. **Check what goes with it.** A schema change has its migration. A new variable is in `.env.example`. A removed control has no reader left waiting for its state. Docs that described the old behavior are updated.
4. **Read the diff.** Run `git status --short` and `git diff`. Remove debug code, unrelated edits, secrets, local databases and personal data.

## Say exactly what you know

| Word | Means |
| --- | --- |
| **tested** | An automated test covers it, or you ran it against the real service. |
| **written** | The code exists. Nobody has run it against the real thing. |
| **planned** | Not started. |

Give the commands and their results. Paste the output of a failure. If you skipped a step, name it and say why. "It compiles" is **written**.
