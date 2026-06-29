#!/usr/bin/env node
// Shared Engineering Principles instruction builder for lifecycle hooks.

const fs = require('fs');
const path = require('path');
const { DEFAULT_MODE, normalizeMode, normalizePersistedMode } = require('./engineering-principles-config');

const SKILL_PATH = path.join(__dirname, '..', 'skills', 'engineering-principles', 'SKILL.md');

function filterSkillBodyForMode(body, mode) {
  const effectiveMode = normalizeMode(mode) || DEFAULT_MODE;
  const withoutFrontmatter = String(body || '').replace(/^---[\s\S]*?---\s*/, '');

  return withoutFrontmatter
    .split(/\r?\n/)
    .filter((line) => {
      const tableLabel = line.match(/^\|\s*\*\*(.+?)\*\*\s*\|/);
      if (tableLabel) {
        const labelMode = normalizeMode(tableLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      const exampleLabel = line.match(/^-\s*([^:]+):\s*/);
      if (exampleLabel) {
        const labelMode = normalizeMode(exampleLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      return true;
    })
    .join('\n');
}

function getFallbackInstructions(mode) {
  return 'ENGINEERING PRINCIPLES ACTIVE - mode: ' + mode + '\n\n' +
    'Build verifiable changes. Before editing, define observable done, read the nearest existing path, identify data flow and owner, preserve compatibility, choose the smallest coherent change, verify on the closest real path, and report evidence plus residual risk.\n\n' +
    'Core principles: observable done; existing path first; data shape before control flow; branch and surface area as contracts; immutable carrier data; raw durable artifacts before summaries; hypothesis before patch; preview and rollback for irreversible risk.\n\n' +
    'Switch: `/engineering-principles light|standard|strict|off`. Off: "stop engineering principles" or "normal mode".';
}

function getEngineeringPrinciplesInstructions(mode) {
  const effectiveMode = normalizePersistedMode(mode) || DEFAULT_MODE;
  if (effectiveMode === 'off') return '';

  try {
    return 'ENGINEERING PRINCIPLES ACTIVE - mode: ' + effectiveMode + '\n\n' +
      filterSkillBodyForMode(fs.readFileSync(SKILL_PATH, 'utf8'), effectiveMode);
  } catch (e) {
    return getFallbackInstructions(effectiveMode);
  }
}

module.exports = {
  filterSkillBodyForMode,
  getFallbackInstructions,
  getEngineeringPrinciplesInstructions,
};
