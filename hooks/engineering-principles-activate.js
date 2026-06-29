#!/usr/bin/env node
// Engineering Principles SessionStart activation hook.

const fs = require('fs');
const path = require('path');
const { getDefaultMode, getClaudeDir, isShellSafe } = require('./engineering-principles-config');
const { getEngineeringPrinciplesInstructions } = require('./engineering-principles-instructions');
const {
  clearMode,
  isCodex,
  isCopilot,
  setMode,
  writeHookOutput,
} = require('./engineering-principles-runtime');

const claudeDir = getClaudeDir();
const settingsPath = path.join(claudeDir, 'settings.json');
const mode = getDefaultMode();

if (mode === 'off') {
  clearMode();
  writeHookOutput('SessionStart', 'off', isCodex || isCopilot ? '' : 'OK');
  process.exit(0);
}

try {
  setMode(mode);
} catch (e) {
  // Best effort only: hook state must not block the host.
}

let output = getEngineeringPrinciplesInstructions(mode);

if (!isCodex && !isCopilot) try {
  let hasStatusline = false;
  if (fs.existsSync(settingsPath)) {
    const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
    const settings = JSON.parse(raw);
    hasStatusline = Boolean(settings.statusLine);
  }

  if (!hasStatusline) {
    const isWindows = process.platform === 'win32';
    const scriptName = isWindows
      ? 'engineering-principles-statusline.ps1'
      : 'engineering-principles-statusline.sh';
    const scriptPath = path.join(__dirname, scriptName);

    if (isShellSafe(scriptPath)) {
      const command = isWindows
        ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`
        : `bash "${scriptPath}"`;
      const snippet = '"statusLine": { "type": "command", "command": ' +
        JSON.stringify(command) + ' }';
      output += '\n\n' +
        'STATUSLINE SETUP NEEDED: Engineering Principles includes a statusline badge ' +
        'showing the active mode, for example [ENG] or [ENG:STRICT]. ' +
        'To enable it, add this to ~/.claude/settings.json: ' + snippet + ' ' +
        'Offer to set this up for the user on first interaction.';
    } else {
      output += '\n\n' +
        'STATUSLINE SETUP NEEDED: Engineering Principles includes a statusline badge, ' +
        'but the install path contains shell metacharacters. Configure a statusLine ' +
        'command manually that runs ' + scriptName + ' from the hooks directory.';
    }
  }
} catch (e) {
  // Keep activation non-blocking.
}

try {
  writeHookOutput('SessionStart', mode, output);
} catch (e) {
  // Ignore EPIPE or closed stdout at hook exit.
}
