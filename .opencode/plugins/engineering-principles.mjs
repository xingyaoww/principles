// Engineering Principles OpenCode plugin.

import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { getEngineeringPrinciplesInstructions } = require('../../hooks/engineering-principles-instructions');
const { DEFAULT_MODE, getDefaultMode, normalizeMode } = require('../../hooks/engineering-principles-config');

const statePath = path.join(
  process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'),
  'opencode',
  '.engineering-principles-active',
);

function readMode() {
  try {
    return normalizeMode(fs.readFileSync(statePath, 'utf8').trim()) || getDefaultMode();
  } catch (e) {
    return getDefaultMode();
  }
}

function writeMode(mode) {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, mode);
}

export function parseCommandFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return null;
  const description = match[1].match(/description:\s*(.+)/)?.[1]?.trim();
  return { description, template: match[2].trim() };
}

export default async ({ client } = {}) => {
  const log = (level, message) => {
    try {
      client?.app?.log({ body: { service: 'engineering-principles', level, message } });
    } catch (e) {}
  };

  const skillsDir = path.resolve(__dirname, '../../skills');

  return {
    config: async (config) => {
      config.command = config.command || {};
      const commandDir = path.join(__dirname, '..', 'command');
      try {
        for (const file of fs.readdirSync(commandDir).filter((f) => f.endsWith('.md'))) {
          const name = path.basename(file, '.md');
          const parsed = parseCommandFile(path.join(commandDir, file));
          if (parsed) config.command[name] = parsed;
        }
      } catch (e) {
        log('warn', 'engineering-principles: failed to register commands from ' +
          commandDir + ': ' + (e && e.message));
      }

      config.skills = config.skills || {};
      config.skills.paths = config.skills.paths || [];
      if (!config.skills.paths.includes(skillsDir)) {
        config.skills.paths.push(skillsDir);
      }
    },

    'experimental.chat.system.transform': async (_input, output) => {
      const mode = readMode();
      if (mode === 'off') return;
      // OpenCode has no prompt hook, so the natural-language deactivation
      // phrases the skill text promises are not handled here.
      output.system.push(getEngineeringPrinciplesInstructions(mode).replace(
        'Disable with `stop engineering principles` or `normal mode`.',
        'Disable with `/engineering-principles off`.',
      ));
    },

    'command.execute.before': async (input) => {
      if (!input || input.command !== 'engineering-principles') return;
      const arg = String(input.arguments || '').trim().toLowerCase().replace(/[.,;:!?]+$/, '');
      const mode = arg ? normalizeMode(arg) : DEFAULT_MODE;
      if (!mode) {
        log('warn', 'engineering-principles: unrecognized mode "' + arg +
          '" - expected light, standard, strict, or off; keeping ' + readMode());
        return;
      }
      writeMode(mode);
      log('info', 'engineering-principles ' + mode);
    },
  };
};
