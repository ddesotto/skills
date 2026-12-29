---
name: quiet-ui
description: Build or review an interface with few words, clear states and shared controls. Use when adding or changing a screen, component, control, icon, table, form or empty, loading or error state.
---

# Quiet UI

Read the repository's `DESIGN.md` or UI package README, then find an existing screen that solves something close. Use its controls and tokens. If a token is missing, add it to the tokens and say so. Do not invent a value at the call site.

## Words

Before adding a visible string, stop at the first of these that works:

1. A visual state: dimmed, ticked, pressed, moved.
2. An icon the product already uses for that idea.
3. An icon with a tooltip.
4. Words.

- No subtitles, helper text or section labels that repeat what the screen shows.
- List and table rows are one line with a short label. No secondary text under a row title.
- Buttons name the action: "Save board", not "OK". Use sentence case.
- Every control has an accessible name, even when nothing is written on it.

## Controls

- One icon means one idea. One action looks and behaves the same everywhere.
- An enabled control does something. Do not draw an answer as a disabled button.
- A tooltip is never the only place a state or a reason lives. Touch has no hover.
- A gesture or a shortcut also has a visible control, and obeys the same rule as that control.

## States

- Loading, nothing found, failed, timed out and out of allowance are different states. Draw each one. Never show a failed request as an empty screen.
- A loading screen keeps the layout of the loaded one, so nothing jumps.
- Every change shows that it is pending. A failure appears where the user acted and stays until they retry or dismiss it.
- Deleting stored data can be undone or is confirmed, the same way everywhere, and says what else it removes.
- An invalid field says so and does not block the others.
- Every screen has a way out, including the failed and empty ones.

## Check it

Open it in the running app with `agent-browser` at every width the product supports. Walk the flow as someone who sees only what is drawn, and ask at each step: what does this do, what just happened, how do I get back? Then use only the keyboard. List every visible string you added so the owner can strike it.
