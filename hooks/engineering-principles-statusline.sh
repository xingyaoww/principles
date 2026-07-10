#!/usr/bin/env bash
flag="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.engineering-principles-active"
[ -f "$flag" ] || exit 0

mode="$(head -n1 "$flag" | tr -d '[:space:]')"
[ "$mode" = "off" ] && exit 0

if [ -z "$mode" ] || [ "$mode" = "standard" ]; then
  printf '\033[38;5;108m[ENG]\033[0m'
else
  printf '\033[38;5;108m[ENG:%s]\033[0m' "$(printf '%s' "$mode" | tr '[:lower:]' '[:upper:]')"
fi
