#!/usr/bin/env bash
#
# PostToolUse hook: run Biome on the single file Claude just edited.
# Exit 2 reports what Biome could not fix back to Claude (the edit already
# happened, so this warns rather than blocks). Reads the path with node, so it
# does not depend on jq being installed.

set -uo pipefail

file=$(node -e '
  let s = ""
  process.stdin.on("data", (d) => (s += d)).on("end", () => {
    try { process.stdout.write(JSON.parse(s).tool_input?.file_path ?? "") } catch {}
  })
')

[ -n "$file" ] && [ -f "$file" ] || exit 0

case "$file" in
  *.ts | *.tsx | *.js | *.jsx | *.mjs | *.cjs | *.json | *.jsonc | *.css) ;;
  *) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if ! output=$(pnpm exec biome check --write --no-errors-on-unmatched "$file" 2>&1); then
  {
    echo "biome could not fully fix $file, the remaining issues need a manual edit:"
    echo "$output"
  } >&2
  exit 2
fi
exit 0
