---
name: write-plainly
description: Write, edit or review prose in short, plain sentences. Use when working on a README, docs, AGENTS.md, a skill, a PR description, release notes or interface copy.
---

# Plain writing

Match the repository's spelling and its terms. If it has a glossary, use those words.

- One idea per sentence. Split a sentence the reader must read twice.
- Say what the thing is or does. Name the mechanism, the file or the number.
- Use the imperative for instructions: "Run `pnpm check`".
- Put the condition first: "If the change adds a table, add a migration."
- Use one term for one thing, every time.
- Point to a file or section. Do not repeat it.
- Write numbers as digits. Write dates in full: 6 December 2026.
- Use sentence case in headings and interface copy.

## Cut

- Marketing words: seamless, powerful, robust, effortless.
- Filler: simply, just, basically, "it is important to note".
- Openers that announce the text and closers that repeat it.
- "Not just X, but Y". State Y.
- Lists of three where one item is padding.
- Em dashes. Use a period, a comma or a colon.

## For agents

`AGENTS.md` and the descriptions of agent-invoked skills load in every session. Keep a line only if an agent would do the wrong thing without it. Leave out repository overviews. If a lint rule or a test can enforce a line, propose that check, and delete the line once it exists. Put detail in a file that a pointer names.

## Review

When asked to review, change nothing. Read the files named, or the diff if none are. Report each problem as `file:line: rule → suggested text`. If nothing breaks a rule, say so.
