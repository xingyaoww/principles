#!/usr/bin/env node
// UserPromptSubmit hook: track /engineering-principles mode switches.

const { getDefaultMode, isDeactivationCommand, normalizeMode } = require('./engineering-principles-config');
const { clearMode, setMode, writeHookOutput } = require('./engineering-principles-runtime');

function parseMode(prompt) {
  const parts = String(prompt || '').trim().toLowerCase().split(/\s+/);
  const command = (parts[0] || '').replace(/^[@$]/, '/');
  const arg = parts[1] || '';

  if (![
    '/engineering-principles',
    '/engineering-principles:engineering-principles',
    '/principles',
    '/ep',
  ].includes(command)) {
    return null;
  }

  return normalizeMode(arg) || getDefaultMode();
}

let input = '';
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input.replace(/^\uFEFF/, ''));
    const prompt = data.prompt || '';

    const mode = parseMode(prompt);
    if (mode && mode !== 'off') {
      setMode(mode);
      writeHookOutput(
        'UserPromptSubmit',
        mode,
        'ENGINEERING PRINCIPLES MODE CHANGED - mode: ' + mode,
      );
    } else if (mode === 'off') {
      clearMode();
      writeHookOutput('UserPromptSubmit', 'off', 'ENGINEERING PRINCIPLES OFF');
    }

    if (isDeactivationCommand(prompt)) {
      clearMode();
      writeHookOutput('UserPromptSubmit', 'off', 'ENGINEERING PRINCIPLES OFF');
    }
  } catch (e) {
    // Silent fail: malformed host input should not block the prompt.
  }
});
