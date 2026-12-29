---
name: setup-repo
description: Connect a repository to this plugin and find the local skills it can replace.
argument-hint: "Path to the repository (default: current)"
disable-model-invocation: true
---

# Set up a repository

## 1. Enable the plugin

Merge these keys into `.claude/settings.json`. Keep every existing key, marketplace and plugin.

```json
{
  "extraKnownMarketplaces": {
    "ddesotto": { "source": { "source": "github", "repo": "ddesotto/skills" } }
  },
  "enabledPlugins": { "desotto@ddesotto": true }
}
```

These keys do not install the plugin. If `claude plugin list` does not show `desotto`, give the user `claude plugin install desotto@ddesotto --scope project`. Each clone needs it once, unless it is installed at user scope.

In Codex, a user install covers every repository. If `codex plugin list --marketplace ddesotto` does not show `desotto` as installed, give the user the two Codex commands from this plugin's README.

## 2. Compare the local skills

Read every `SKILL.md` in `.claude/skills` and `.agents/skills`. The two folders may be symlinks or enforced copies, so find out which before you edit. Compare each with the plugin skill that covers the same work:

| Usual local name | Plugin skill |
| --- | --- |
| `write-test`, `write-tests` | `add-tests` |
| `build-ui`, `ux-flows` | `design-ui` |
| `writing-guidelines` | `write-plainly` |

Sort every line of the local skill into one of three groups:

- **Shared**: the plugin already says it. Propose deleting it.
- **Local**: a path, a command, a tool, a domain term, an agreed exception. It stays.
- **Conflict**: it contradicts the plugin. It stays, and you report it.

If only shared lines remain, propose deleting the skill. If local lines remain, keep the skill under its own name.

## 3. Get approval, then edit

Show the table of proposed changes and wait. After approval, make the edits, add the line below to `AGENTS.md` (or to `CLAUDE.md`, if that exists and does not import `AGENTS.md`), and run the repository's check command.

> General working rules come from the `desotto` plugin. This file and the repository's own skills win when they disagree.

Done when the settings file parses, the check command passes, and every link in `AGENTS.md` to a skill still resolves.
