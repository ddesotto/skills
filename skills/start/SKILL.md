---
name: start
description: Work the way ddesotto works. Type it at the start of any task that is not trivial.
argument-hint: "What do you want done?"
disable-model-invocation: true
---

# Start

Read the repository's `AGENTS.md` first. Its rules and its own skills win over anything here.

Open with one line: the goal, and the smallest change that meets it. Then work the matching path. Call the Skill tool once for each skill named, when you reach that step.

| Task | Path |
| --- | --- |
| Something is broken | `fix-bug`, then `add-tests` |
| New or changed behavior | find the feature that owns it, `add-tests`, build |
| Anything a user sees | `design-ui` before the first line of markup |
| Docs, skills, interface copy | `write-plainly` |
| Several agents or sessions at once | `parallel-work` |
| Corrected for something twice | finish the task, then `prevent-repeat` |
| Ready for review | `open-pr` |

## Always

- **Look it up.** Read the docs for the installed version before using a library: `node_modules` first, then the project's `llms.txt`. Memory is out of date.
- **Trace before you write.** Start at the normal entry point and follow the existing caller. Reuse the control, fixture or helper that already does it.
- **Keep the stack.** Adding or swapping a library is the owner's call.
- **Keep the diff on the goal.** Report unrelated problems. Do not fix them here.
- **Let names explain.** A comment is usually an excuse for unclear code. Write one only for what code cannot say, and start it with `Permission:`, `Ordering:`, `Compatibility:` or `Workaround:`, or cite an issue.
- **Check before you say done.** Run the repository's full check and use the change yourself. Name anything you skipped.
- **Validate at the boundary.** Parse network input, stored data and model output once, where it enters.
- **Missing is not zero.** An unrecorded value stays null through storage, logic and display.

## Ask first

Force pushes, pushes to the default branch, merges, history rewrites, production data, billing and account settings. Do reversible work without asking.
