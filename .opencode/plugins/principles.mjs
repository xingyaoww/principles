// Principles OpenCode plugin: always-on system-prompt injection.

import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { getContext } = require('../../hooks/inject');

const skillsDir = path.resolve(__dirname, '../../skills');

export default async () => ({
  config: async (config) => {
    config.skills = config.skills || {};
    config.skills.paths = config.skills.paths || [];
    if (!config.skills.paths.includes(skillsDir)) {
      config.skills.paths.push(skillsDir);
    }
  },

  'experimental.chat.system.transform': async (_input, output) => {
    output.system.push(getContext());
  },
});
