#!/usr/bin/env bash
#
# PreToolUse hook (Bash): CLAUDE.md says never to commit on main. A prose rule
# is easy to forget; this blocks `git commit` while the branch is main/master.
# Exit 2 blocks the call and sends stderr to Claude.

set -uo pipefail

cmd=$(node -e '
  let s = ""
  process.stdin.on("data", (d) => (s += d)).on("end", () => {
    try { process.stdout.write(JSON.parse(s).tool_input?.command ?? "") } catch {}
  })
')

echo "$cmd" | grep -Eq '(^|[;&|[:space:]])git[[:space:]]+commit([[:space:]]|$)' || exit 0

branch=$(git -C "${CLAUDE_PROJECT_DIR:-.}" branch --show-current 2>/dev/null)
if [ "$branch" = "main" ] || [ "$branch" = "master" ]; then
  echo "Blocked: never commit on $branch. Create a branch first (git switch -c <type>/<kebab-desc>) or use the create-pull-request skill." >&2
  exit 2
fi
exit 0
