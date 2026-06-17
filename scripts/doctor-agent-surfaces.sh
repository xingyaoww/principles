#!/usr/bin/env bash
set -euo pipefail

failures=0

check_exists() {
  local path="$1"
  if [[ -e "$path" ]]; then
    printf "ok: %s exists\n" "$path"
  else
    printf "missing: %s\n" "$path"
    failures=$((failures + 1))
  fi
}

check_symlink() {
  local path="$1"
  local expected="$2"
  if [[ -L "$path" ]]; then
    local target
    target="$(readlink "$path")"
    if [[ "$target" == "$expected" ]]; then
      printf "ok: %s -> %s\n" "$path" "$target"
    else
      printf "mismatch: %s -> %s, expected %s\n" "$path" "$target" "$expected"
      failures=$((failures + 1))
    fi
  else
    printf "not-symlink: %s\n" "$path"
    failures=$((failures + 1))
  fi
}

check_exists "AGENTS.md"
check_symlink "CLAUDE.md" "AGENTS.md"
check_exists ".agents/skills"
check_symlink ".claude/skills" "../.agents/skills"

for skill in .agents/skills/*; do
  [[ -d "$skill" ]] || continue
  check_exists "$skill/SKILL.md"
done

if [[ "$failures" -gt 0 ]]; then
  printf "\n%d check(s) failed.\n" "$failures"
  exit 1
fi

printf "\nAll agent surfaces look consistent.\n"
