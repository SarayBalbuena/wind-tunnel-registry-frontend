#!/usr/bin/env bash
#
# Stop hook: before Claude declares the work done, typecheck and run the tests
# related to the files changed since HEAD. If something fails, exit 2 feeds the
# output back to Claude so it fixes it instead of stopping on a red tree.
#
# Cheap by design: skipped when no src/ file changed, tests are limited with
# `vitest related`, and a second stop in a row is never blocked (no loops).

set -uo pipefail
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

input=$(cat)
# Already continued once because of this hook: let it stop
echo "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true' && exit 0

changed=$( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } 2>/dev/null | grep -E '^src/.*\.(ts|tsx|css)$' | sort -u)
[ -n "$changed" ] || exit 0

fail=0
report=""

if ! out=$(pnpm exec tsc -b 2>&1); then
  fail=1
  report+=$'\n## tsc -b\n'"$out"$'\n'
fi

code=$(echo "$changed" | grep -E '\.(ts|tsx)$' || true)
if [ -n "$code" ]; then
  # shellcheck disable=SC2086
  if ! out=$(pnpm exec vitest related --run --passWithNoTests $code 2>&1); then
    fail=1
    report+=$'\n## vitest related\n'"$(echo "$out" | tail -60)"$'\n'
  fi
fi

if [ "$fail" -ne 0 ]; then
  {
    echo "Verification failed on the files you changed. Fix it before finishing:"
    echo "$report"
  } >&2
  exit 2
fi
exit 0
