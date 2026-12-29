---
name: record-decision
description: Record a decision and bring the docs back in line with the code. Use when a decision is made or reversed, when the architecture, stack or scope changes, or when code and docs disagree.
---

# Record a decision

Find the source of truth named in `AGENTS.md`. It may be a published artifact, `DECISIONS.md` or a PRD. Read it before you change architecture. If the repository names none, ask where decisions live. Do not start a second log.

1. **Add a row.** Give it the next id, the date, the decision, the reason and the option you rejected.
2. **Never rewrite an old row.** Mark it superseded and name the new one.
3. **Update what follows from it** in the same change: the spec, the `AGENTS.md` rules, the status page, the open question it answers. Update the date and commit where the document shows them.
4. **Respect who edits.** If the owner accepts changes to the document, leave a suggestion and mention it in the pull request.

When code and docs disagree, find out which one is wrong and correct that one. Do not assume it is the docs.

A decision is worth a row if someone could reasonably undo it without knowing why. A bug fix or a rename is not. If a lint rule, a type or a test can enforce the decision, add that too.
