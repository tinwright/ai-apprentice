#!/usr/bin/env bash
# Prints the House Rules for this session's repository, as hooks/register.ts last wrote them:
# Claude Code adds a SessionStart hook's output to the session's context. The repository root is
# found the way register.ts finds it: the session's cwd, then each folder above it, up to one
# holding .git.
input="$(cat)"
cwd="$(printf '%s' "$input" | sed -n 's/.*"cwd" *: *"\([^"]*\)".*/\1/p' | head -n 1)"
[ -n "$cwd" ] || cwd="$PWD"
root="$cwd"
dir="$cwd"
while [ -n "$dir" ]; do
  if [ -e "$dir/.git" ]; then
    root="$dir"
    break
  fi
  [ "$dir" = "/" ] && break
  dir="$(dirname "$dir")"
done
cache="${HOME}/.cache/house-rules/rules"
for file in "${cache}${root%/}/rules.md" "${cache}/default.md" "${CLAUDE_PLUGIN_ROOT}/guidance/first-run.md"; do
  if [ -f "$file" ]; then
    cat "$file"
    exit 0
  fi
done
