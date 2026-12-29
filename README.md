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

To enable it for one repository, run `/desotto:wire-repo` there. It edits `.claude/settings.json` and shows which local skills the plugin can replace.

## Skills

Start a task with `/desotto:desotto-mode`. It picks the others as the work needs them.

**You type these**

| Skill | What it does |
| --- | --- |
| [desotto-mode](skills/desotto-mode/SKILL.md) | Routes a task to the right skills and sets the standing rules. |
| [wire-repo](skills/wire-repo/SKILL.md) | Connects a repository and finds local skills to trim. |

**The agent reaches for these**

| Skill | Use it when |
| --- | --- |
| [root-cause](skills/root-cause/SKILL.md) | Something is broken, or a fix did not hold. |
| [behavior-tests](skills/behavior-tests/SKILL.md) | Writing or repairing tests. |
| [prove-done](skills/prove-done/SKILL.md) | Before calling work finished. |
| [pull-request](skills/pull-request/SKILL.md) | Committing, opening a PR, answering review. |
| [record-decision](skills/record-decision/SKILL.md) | A decision changed, or code and docs disagree. |
| [quiet-ui](skills/quiet-ui/SKILL.md) | Building or reviewing an interface. |
| [plain-writing](skills/plain-writing/SKILL.md) | Writing docs, skills, PRs or interface copy. |

A repository's own `AGENTS.md` and skills win over these.

## Work on it

Try local changes without installing:

```bash
claude --plugin-dir ~/Code/skills
```

[AGENTS.md](AGENTS.md) has the rules for changing a skill.

## Credits

The structure follows [Matt Pocock's skills](https://github.com/mattpocock/skills) and Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack). Both work alongside this plugin.

## License

MIT
