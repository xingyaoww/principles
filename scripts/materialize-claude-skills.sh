#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

if [[ ! -d ".agents/skills" ]]; then
  echo "missing .agents/skills" >&2
  exit 1
fi

mkdir -p .claude
rm -rf .claude/skills
cp -R .agents/skills .claude/skills

echo "materialized .claude/skills from .agents/skills"
