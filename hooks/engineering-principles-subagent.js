#!/usr/bin/env node
// SubagentStart hook: inject the active principles into spawned agents.

const { getEngineeringPrinciplesInstructions } = require('./engineering-principles-instructions');
const { readMode, writeHookOutput } = require('./engineering-principles-runtime');

const mode = readMode();

if (!mode || mode === 'off') {
  process.exit(0);
}

try {
  writeHookOutput('SubagentStart', mode, getEngineeringPrinciplesInstructions(mode));
} catch (e) {
  // Keep lifecycle hooks non-blocking.
}
