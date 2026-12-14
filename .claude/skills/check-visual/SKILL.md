---
name: check-visual
description: Use after creating or refactoring UI (markup, CSS modules, Chakra components, dark mode, responsive layout) to look at it in the browser at mobile and desktop widths, in light and dark. Tests and tsc do not see layout breaks. Use when asked to "check it visually", "screenshot it", "does it look right", or before a PR with visual changes.
---

# Check the UI visually

Unit tests and `tsc` do not see spacing, overflow, wrapping, contrast or dark-mode breakage. After a change to markup, a `.module.css` file or a Chakra component, **look at it** and report what you actually saw. Never say "looks fine" without having seen it; if you could not view it, say so plainly.

## 1. Dev server on 5173

Reuse what is already on `http://localhost:5173` (`lsof -i :5173`). Start `pnpm dev` only if nothing is listening, and confirm it bound to 5173 (not 5174). Never kill the user's server.

## 2. Get past the login

The app needs a Google session cookie from the backend, so a fresh browser only sees the login screen. In order of preference:

1. **The user's own Chrome** through the `claude-in-chrome` skill: it is already signed in.
2. **Playwright** with a saved session: ask the user to sign in once in a Playwright-launched browser and save `storageState` to the scratchpad directory (never commit it). Run Playwright from a throwaway script outside the repo.
3. If neither is possible, tell the user and ask for screenshots instead.

## 3. What to look at

Open the route of the thing you changed (`/dashboard`, `/log`, `/stats`, `/payments`, `/data`) and cover the states it can be in: loading, empty, error, with data, a dialog open.

| Name | Width × height |
|---|---|
| mobile | 390 × 844 (the CSS breakpoint is `max-width: 480px`) |
| tablet | 768 × 1024 |
| desktop | 1440 × 900 |

Take each one in **light and dark** mode (the theme toggle is in the user menu). Compare with the previous state when you refactored: `git stash` or check out `main` for the "before".

## 4. Report

For each width and theme: what you saw, and any problem with where it is (text cut off, horizontal scroll, overlapping, low contrast, a dialog taller than the screen). Put the result in the PR's UI/UX section; attach the screenshots when you have them.
