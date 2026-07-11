#!/usr/bin/env node
// Nudge the agent on every user prompt: if the message states a durable,
// generalizable principle, offer to upstream it into this plugin via PR.
// Usage: node learn.js
//
// Stateless like inject.js, and deliberately tiny: the nudge rides along with
// every user message, so its size is a per-message tax. Detection and the full
// upstreaming protocol live in references/upstreaming.md, loaded only when the
// nudge fires. Host detection mirrors inject.js: Copilot sets
// COPILOT_PLUGIN_DATA, Codex sets PLUGIN_DATA, Claude sets neither.

const path = require('path');
const { SKILL_DIR } = require('./inject');

function getNudge() {
  return 'LEARNING LOOP: if this user message states a durable preference, ' +
    'correction, or principle about how software should be built, reviewed, ' +
    'or debugged — one that generalizes beyond this repository — finish the ' +
    'task, then offer to upstream it as a PR to the principles plugin. ' +
    'Protocol (read before acting, never skip its privacy rules): ' +
    path.join(SKILL_DIR, 'references', 'upstreaming.md');
}

function main() {
  const nudge = getNudge();

  const isCopilot = Boolean(process.env.COPILOT_PLUGIN_DATA);
  const isCodex = !isCopilot && Boolean(process.env.PLUGIN_DATA);

  if (isCopilot) {
    process.stdout.write(JSON.stringify({ additionalContext: nudge }));
    return;
  }

  if (isCodex) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: nudge },
    }));
    return;
  }

  // Claude: UserPromptSubmit plain stdout is appended to context.
  process.stdout.write(nudge);
}

if (require.main === module) {
  try {
    main();
  } catch (e) {
    // Never block the user's prompt from being submitted.
  }
}

module.exports = { getNudge };
