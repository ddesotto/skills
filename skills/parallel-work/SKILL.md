---
name: parallel-work
description: Keep agents and sessions that work at the same time out of each other's way. Use before starting subagents that edit files, working in or creating a git worktree, rebasing or cleaning up branches, or when files change that you did not touch.
---

# Parallel work

Assume another session is working in this repository now. If its rules forbid worktrees, follow them, and run one writer at a time.

## One worktree per writer

- Each agent that edits gets its own worktree and its own branch, cut from a freshly fetched default branch. Agents that only read can share a checkout.
- Leave the user's checkout on the commit and branch you found it on. A dev server may be serving it, so checking out an old commit there changes the running app.
- Give each running app its own port, and each test run its own database.
- Run one plain git command per call, as `git -C <worktree> <command>`. Claude Code refuses chained or computed git commands from an isolated agent.

## Never touch what is not yours

- No `git stash`, `reset`, `checkout .` or `clean` in a shared checkout. They take other agents' edits with them.
- Stage files by name. If a file changed and you did not change it, leave it and say so.
- Stop only the servers and processes you started.

## Brief each writer

Give it the goal, the files it owns, the files it must not edit, the command that proves it is done, and a length for its report. Tell it not to start subagents. Run at most 4 writers at once: more has hit rate and spending limits.

Shared files have one owner: the lockfile, migrations, generated files, translations. Everyone else asks for the change.

## Migrations

- Before you renumber, rewrite or delete one, fetch and check whether it reached the default branch: `git branch -r --contains <commit>`. If it did, treat it as applied in production and add a new one on top.
- Do not apply a draft migration to the user's local database. Use a disposable one.

## Bring it together

Merge one branch at a time. After each, run the full check on the combined result, because two green branches can break each other. Read each diff yourself: an agent's report is a claim.

Before you remove a worktree, check that its branch is merged and that `git status` is clean in it. List anything unmerged or uncommitted, and leave it for the user.
