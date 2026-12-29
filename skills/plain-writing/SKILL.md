---
name: plain-writing
description: Write or edit prose in short, plain sentences. Use for a README, docs, AGENTS.md, a skill, a PR description, release notes or interface copy.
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

Every line in `AGENTS.md` and every skill description is read on every task, so each must earn its place. Keep a line only if an agent would do the wrong thing without it. If a lint rule or a test can enforce it, write that and delete the line. Put detail in a file that a pointer names.

## Review

Read the files named, or the diff if none are. Report each problem as `file:line: rule → suggested text`. If nothing breaks a rule, say so.
