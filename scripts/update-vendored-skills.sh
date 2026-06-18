#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

cd "$root"

git clone --depth 1 https://github.com/DietrichGebert/ponytail.git "$tmpdir/ponytail"
git clone --depth 1 https://github.com/xingyaoww/show-me.git "$tmpdir/show-me"
git clone --depth 1 https://github.com/JuliusBrussee/caveman.git "$tmpdir/caveman"

rm -rf \
  .agents/skills/ponytail \
  .agents/skills/ponytail-review \
  .agents/skills/show-me \
  .agents/skills/caveman \
  .agents/skills/caveman-review \
  .agents/skills/caveman-commit

cp -R "$tmpdir/ponytail/skills/ponytail" .agents/skills/ponytail
cp -R "$tmpdir/ponytail/skills/ponytail-review" .agents/skills/ponytail-review
cp -R "$tmpdir/show-me/skills/show-me" .agents/skills/show-me
cp -R "$tmpdir/caveman/skills/caveman" .agents/skills/caveman
cp -R "$tmpdir/caveman/skills/caveman-review" .agents/skills/caveman-review
cp -R "$tmpdir/caveman/skills/caveman-commit" .agents/skills/caveman-commit

echo "Updated vendored skills."
echo "Refresh THIRD_PARTY_NOTICES.md commit SHAs if upstream changed."
