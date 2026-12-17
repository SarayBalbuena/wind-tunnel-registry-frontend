# Validation rules

Read by `/ac-suite:spec-validator`. They apply to every feature in `docs/features/`.

## Where to run

- Use the **user's own Chrome**, already signed in, through the `mcp__claude-in-chrome__*` tools. Run the validator with `claude --chrome` and allow `mcp__claude-in-chrome__*`.
- Do not use Playwright, mocked APIs or fixtures for `layer: ac` criteria: the evidence must come from the real app with the real backend.
- Base URL: the **latest Vercel preview of the branch under validation**, or production (https://wind-tunnel-registry-frontend.vercel.app/) once merged. `localhost:5173` only counts if the user's dev server is already running there; never start another one.
- Every Vercel preview is a different origin, so the session does not carry over. If the page shows the login screen, stop and ask the user to sign in once on that preview. Never type credentials.
- If Chrome is not connected, mark the `layer: ac` criteria 👀 and say what was missing. Do not infer a pass from the tests.

## Widths, themes and languages

- Widths: **320, 390, 768 and 1440 px**. Light and dark for each.
- Languages: `fr` (longest texts) and `es` at least; `ca` and `en` when the criterion names them.

`resize_window` does not change the page viewport. Load the route in a same-origin `<iframe>` of the target width instead (scale it with a CSS `transform` if it does not fit the screen) and measure through `iframe.contentWindow`.

- Set the language with `localStorage.language` before loading the iframe, then reload it.
- Put `translate="no"` on the document and the iframe: otherwise Chrome Translate rewrites French into Spanish and changes `<html lang>`.
- Async results are not returned by the JavaScript tool: store them in `window.__result` and read them in a second call. Run one measurement at a time.

## Evidence

- Give **numbers**, not impressions: right edge of the element against its card, height of a title, `scrollWidth` against `clientWidth`, `<html lang>`, `localStorage.language`.
- Write them in the criterion's `verified` comment: URL host, width, theme, language and date.
- Keep screenshots **local** (the scratchpad or a temp folder) and cite the file name. Never commit them to the branch under validation. The repo is public: they are uploaded (to `ac-evidence/<feature>`) only if the user says yes when the validator asks at the end.
- The screenshots must not show the user's name or email. Crop or skip the user menu.

## `beforeFix` for `critical` criteria

A `critical` criterion needs proof that its check fails without the change:

1. `git worktree add <temp dir> $(git merge-base origin/main HEAD)` and run the same test there.
2. If it fails there and passes on the branch, record `beforeFix: failed→passed`.
3. If the merge-base already contains the feature, say so and keep `beforeFix: not-run`.
4. Remove the worktree afterwards.

## Never

- Mark `[x]` a criterion that only has the user's word, a test of a different layer, or a measurement at one width when the criterion names several.
- Edit anything other than the spec file under validation.
- Publish, upload or post anything outside the repository, except what the user chose in the validator's final question (PR comment, screenshots).
