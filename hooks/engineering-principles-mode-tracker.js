#!/usr/bin/env node
// UserPromptSubmit hook: track /engineering-principles mode switches.

const {
  DEFAULT_MODE,
  getDefaultMode,
  isDeactivationCommand,
  normalizeMode,
} = require('./engineering-principles-config');
const { getEngineeringPrinciplesInstructions } = require('./engineering-principles-instructions');
const { readMode, setMode, writeHookOutput } = require('./engineering-principles-runtime');

// Aliases only work on hosts that forward unrecognized slash text to hooks;
// the canonical command is the engineering-principles skill itself.
const COMMANDS = [
  '/engineering-principles',
  '/engineering-principles:engineering-principles',
  '/principles',
  '/ep',
];

function parseCommand(prompt) {
  const parts = String(prompt || '').trim().toLowerCase().split(/\s+/);
  const command = (parts[0] || '').replace(/^[@$]/, '/');
  if (!COMMANDS.includes(command)) return null;

  const arg = (parts[1] || '').replace(/[.,;:!?]+$/, '');
  if (!arg) return { mode: DEFAULT_MODE };

  const mode = normalizeMode(arg);
  return mode ? { mode } : { invalid: arg };
}

function switchOff() {
  // Persist "off" instead of deleting state, so resume/compact keeps it off.
  setMode('off');
  writeHookOutput('UserPromptSubmit', 'off', 'ENGINEERING PRINCIPLES OFF');
}

function switchTo(mode) {
  const previous = normalizeMode(readMode());
  setMode(mode);

  let context = 'ENGINEERING PRINCIPLES MODE CHANGED - mode: ' + mode;
  if (previous !== mode) {
    // The SessionStart injection was filtered to the previous mode, so the
    // model has never seen this mode's contract; deliver it now.
    context += '\n\n' + getEngineeringPrinciplesInstructions(mode);
  }
  writeHookOutput('UserPromptSubmit', mode, context);
}

let input = '';
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input.replace(/^\uFEFF/, ''));
    const prompt = data.prompt || '';

    const parsed = parseCommand(prompt);
    if (parsed && parsed.mode === 'off') {
      switchOff();
    } else if (parsed && parsed.mode) {
      switchTo(parsed.mode);
    } else if (parsed && parsed.invalid) {
      const current = normalizeMode(readMode()) || getDefaultMode();
      writeHookOutput(
        'UserPromptSubmit',
        current,
        'ENGINEERING PRINCIPLES: unrecognized mode "' + parsed.invalid +
          '" - expected light, standard, strict, or off. Keeping mode: ' + current +
          '. Tell the user.',
      );
    }

    if (isDeactivationCommand(prompt)) {
      switchOff();
    }
  } catch (e) {
    // Silent fail: malformed host input should not block the prompt.
  }
});
