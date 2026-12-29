# Changing these skills

- **What belongs here.** A rule that holds in more than one repository. Paths, commands and product terms stay in the repository they describe.
- **What earns a skill.** Something went wrong in a real session, more than once. Extend an existing skill before adding one.
- **Who invokes it.** Either the agent can reach for it (the default) or only the user can type it. For user-only, set `disable-model-invocation: true` in `SKILL.md` and `allow_implicit_invocation: false` in `agents/openai.yaml`.
- **Descriptions.** An agent-invoked description says what the skill does, then "Use when". A user-only description is one line for a person.
- **Calling another skill.** Name it. An agent-invoked skill never depends on a user-only one.
- **Writing.** Follow `skills/write-plainly/SKILL.md`.
- **After adding, renaming or removing a skill.** Update the README table and the paths in `skills/start/SKILL.md`.
- **Before committing.** Run `node scripts/check.mjs` and `claude plugin validate . --strict`.
- **Releasing.** Raise `version` in `.claude-plugin/plugin.json`. Installed copies update only when it changes, and only when the user updates or has auto-update on.
