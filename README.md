# skills

My working rules for coding agents, as a plugin for Claude Code and Codex. They come from the `AGENTS.md` files and skills I kept copying between projects.

## Install

Claude Code:

```bash
claude plugin marketplace add ddesotto/skills
claude plugin install desotto@ddesotto
```

Codex:

```bash
codex plugin marketplace add ddesotto/skills
codex plugin add desotto@ddesotto
```

This covers all your repositories. To share the plugin through one repository, or to trim its local skills, run `/desotto:setup-repo` there. It edits `.claude/settings.json` and shows which local skills the plugin can replace.

## Skills

Start a task with `/desotto:start`. It picks the others as the work needs them.

**You type these**

| Skill | What it does |
| --- | --- |
| [start](skills/start/SKILL.md) | Routes a task to the right skills and sets the standing rules. |
| [setup-repo](skills/setup-repo/SKILL.md) | Connects a repository and finds local skills to trim. |
| [setup-checks](skills/setup-checks/SKILL.md) | Adds the hygiene checks and hooks to a TypeScript repository. |

**The agent reaches for these**

| Skill | Use it when |
| --- | --- |
| [fix-bug](skills/fix-bug/SKILL.md) | Something is broken, a fix did not hold, or a check keeps failing. |
| [add-tests](skills/add-tests/SKILL.md) | Writing or repairing tests. |
| [prevent-repeat](skills/prevent-repeat/SKILL.md) | The same mistake came back and a check should stop it. |
| [parallel-work](skills/parallel-work/SKILL.md) | Several agents or sessions work at once. |
| [open-pr](skills/open-pr/SKILL.md) | Committing, opening a PR, answering review. |
| [design-ui](skills/design-ui/SKILL.md) | Building or reviewing an interface. |
| [write-plainly](skills/write-plainly/SKILL.md) | Writing docs, skills, PRs or interface copy. |

A repository's own `AGENTS.md` and skills win over these.

## Work on it

Try local changes without installing:

```bash
claude --plugin-dir ~/Code/skills
```

Run the checks with `npm install`, then `npm run check`.

[AGENTS.md](AGENTS.md) has the rules for changing a skill.

## Credits

The structure follows [Matt Pocock's skills](https://github.com/mattpocock/skills) and Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack). `prevent-repeat` adapts her `correct` skill. Both work alongside this plugin.

## License

MIT
