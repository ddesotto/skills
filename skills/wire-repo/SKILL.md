---
name: wire-repo
description: Connect a repository to this plugin and find the local skills it can replace.
argument-hint: "Path to the repository (default: current)"
disable-model-invocation: true
---

# Wire a repository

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

Codex has no per-repository step. If `codex plugin list` does not show `desotto`, give the user the two Codex commands from this plugin's README.

## 2. Compare the local skills

Read every `SKILL.md` in `.claude/skills` and `.agents/skills`. The two folders may be symlinks or enforced copies, so find out which before you edit. Compare each with the plugin skill that covers the same work:

| Usual local name | Plugin skill |
| --- | --- |
| `write-test`, `write-tests` | `behavior-tests` |
| `verify` | `prove-done` |
| `build-ui`, `ux-flows` | `quiet-ui` |
| `sync-docs` | `record-decision` |
| `writing-guidelines` | `plain-writing` |

Sort every line of the local skill into one of three groups:

- **Shared**: the plugin already says it. Propose deleting it.
- **Local**: a path, a command, a tool, a domain term, an agreed exception. It stays.
- **Conflict**: it contradicts the plugin. It stays, and you report it.

If only shared lines remain, propose deleting the skill. If local lines remain, keep the skill under its own name.

## 3. Get approval, then edit

Show the table of proposed changes and wait. After approval, make the edits, add the line below to `AGENTS.md`, and run the repository's check command.

> General working rules come from the `desotto` plugin. This file and the repository's own skills win when they disagree.

Done when the settings file parses, the check command passes, and every link in `AGENTS.md` to a skill still resolves.
