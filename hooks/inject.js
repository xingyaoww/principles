#!/usr/bin/env node
// Inject the principles skill into session and subagent context.
// Usage: node inject.js [session|subagent]
//
// Stateless and idempotent: SessionStart re-fires on resume/clear/compact and
// simply re-injects the same text. Host detection mirrors the hook manifests:
// Copilot sets COPILOT_PLUGIN_DATA, Codex sets PLUGIN_DATA, Claude sets neither.

const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.join(__dirname, '..', 'skills', 'principles');

function getContext() {
  let body;
  try {
    body = fs
      .readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8')
      .replace(/^---[\s\S]*?---\s*/, '');
  } catch (e) {
    // Fail loudly in-context: a silently missing ruleset is worse than none.
    body = 'WARNING: the principles skill could not be read from ' + SKILL_DIR +
      '. The install is broken - tell the user to reinstall the plugin.';
  }

  return 'PRINCIPLES ACTIVE (always-on operating principles for coding agents)\n\n' +
    body +
    '\n\nThis skill is installed at ' + SKILL_DIR +
    '. Resolve the roadmap references against that directory.';
}

function main() {
  const event = process.argv[2] === 'subagent' ? 'SubagentStart' : 'SessionStart';
  const context = getContext();

  const isCopilot = Boolean(process.env.COPILOT_PLUGIN_DATA);
  const isCodex = !isCopilot && Boolean(process.env.PLUGIN_DATA);

  if (isCopilot) {
    process.stdout.write(JSON.stringify({ additionalContext: context }));
    return;
  }

  if (isCodex || event === 'SubagentStart') {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: event, additionalContext: context },
    }));
    return;
  }

  process.stdout.write(context);
}

if (require.main === module) {
  try {
    main();
  } catch (e) {
    // Never block the host from starting a session.
  }
}

module.exports = { SKILL_DIR, getContext };
