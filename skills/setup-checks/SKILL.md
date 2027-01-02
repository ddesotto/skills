---
name: setup-checks
description: Add the shared hygiene checks and hooks to a TypeScript repository.
argument-hint: "Path to the repository (default: current)"
disable-model-invocation: true
---

# Set up the checks

The files are in [templates](templates). Copy them and adapt the copies, so the repository owns them and CI can run them. In a repository without TypeScript, set up only the hooks, with its own commands.

## 1. Look first

Read the linter config, the `check` scripts, `.claude/settings.json`, the git hooks and CI. Keep what already works. If the repository has its own token checker or hook, extend it instead of adding a second one.

Copy `check-hygiene.mjs` to `scripts/`, and run it before you change anything else. It needs `oxc-parser` as a dev dependency. Show the user:

- the count for each rule, with two examples
- the dev dependencies to add: `oxc-parser`, `knip`, and `oxlint-tsgolint` with Oxlint
- what each hook will run, and how long that takes here

Wait for a yes.

## 2. Hygiene

`check-hygiene.mjs` works beside any linter. It reports comments without a reason, `any`, casts through `unknown`, lint disables without a reason, empty catches, files over 600 lines, and code that bypasses the design system.

Put the repository's own settings in `hygiene.config.json`. Leave out any that match the defaults:

```json
{
  "commentReferences": ["#\\d+", "https?://", "\\bD\\d+\\b"],
  "designSystem": {
    "package": "@acme/ui",
    "paths": ["apps/web/src/"],
    "elements": ["div", "span", "button", "input"],
    "attributes": ["className", "style"]
  }
}
```

- `commentReferences` replaces the default list. Add the repository's own decision and issue ids.
- Set `designSystem` only if the repository has a UI package that covers those elements. If the linter already enforces this, leave it there.

Then run `node scripts/check-hygiene.mjs --update`. It writes `hygiene.baseline.json`, which allows today's problems and no more. Later runs of `--update` can only lower it. Commit both files.

For one exception, write `// hygiene-ignore <rule>: <reason>` on the line above.

## 3. Linter

Turn these on as errors:

| Rule | Oxlint | Biome |
| --- | --- | --- |
| Promises nobody awaits | `typescript/no-floating-promises`, with `--type-aware` | `nursery/noFloatingPromises` |
| Import cycles | `import/no-cycle` | `suspicious/noImportCycles` |

If existing files break one, turn it off for those files by name in `overrides`, so new files are still checked.

For unused files and exports, run `knip`. Configure its entry points until the results are true, then set `--max-issues` to today's count.

## 4. Commands

- `check:fast`: hygiene, lint and typecheck.
- `check`: `check:fast`, `knip`, then the full tests and whatever else the repository already ran.

CI runs `check`. It is the only one that cannot be skipped.

## 5. Hooks

| Template | Copy to | Runs |
| --- | --- | --- |
| `check-edit.mjs` | `.claude/hooks/` | hygiene and lint on the edited file |
| `check-stop.mjs` | `.claude/hooks/` | `check:fast`, if there are uncommitted changes |
| `pre-push` | the repository's git hooks folder | `check` |

Change the commands at the top of each to match the repository. Merge this into `.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/check-edit.mjs", "timeout": 30 }]
      }
    ],
    "Stop": [
      {
        "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/check-stop.mjs", "timeout": 120 }]
      }
    ]
  }
}
```

The stop hook blocks once, then lets the agent stop and report. Keep that: a hook that always blocks makes a loop. These two run only in Claude Code. In Codex, the push hook and CI do the work.

If git hooks are not on yet, add `"prepare": "git config core.hooksPath .githooks || true"` to `package.json`.

## 6. Prove it

Break each rule once in a scratch file and see the check fail. Feed each hook a bad file and a good one. Remove the scratch files and run `check`.

Then delete the lines in `AGENTS.md` that a check now enforces. Done when `check` passes locally and in CI, and the user has seen the baseline counts.
