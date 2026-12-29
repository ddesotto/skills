---
name: pull-request
description: Branch, commit, open a pull request and answer its review. Use when committing work, writing a PR title or body, or addressing review comments.
---

# Pull request

Use the repository's branch, title and template rules when it has them. Otherwise:

- **Branch** from the default branch as `type/short-topic`. Never commit to the default branch.
- **Commit** as `type(scope): lowercase summary`. The scope names the package or responsibility. Say what changed for the user or caller: `fix(web): a click after hover keeps the list open`. Keep each commit to one idea.
- **Check first.** Use `prove-done` before you push.

## Body

1. **Why.** The problem, in one or two sentences. Link the issue. Write `Closes #n` only if this finishes it.
2. **What changed.** The behavior, then the parts a reviewer should read first. Do not list files.
3. **Proof.** Commands and results. Before and after screenshots for anything visible.
4. **Risk.** Migrations, compatibility with the version still serving, how to undo it. Leave it out if there is none.
5. **Not done.** Skipped checks, known gaps, decisions waiting for the owner. List every new visible string.

## Review comments

Judge each comment on its merits, including a bot's. Reproduce the problem, fix it or explain why not, verify, reply with what changed, then resolve the thread. Comments from a tool with its own skill, such as Quibble, follow that skill.

Leave the merge to the owner.
