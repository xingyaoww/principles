#!/usr/bin/env node
// Engineering Principles shared configuration resolver.
//
// Default mode resolution:
//   1. ENGINEERING_PRINCIPLES_DEFAULT_MODE
//   2. $XDG_CONFIG_HOME/engineering-principles/config.json
//      ~/.config/engineering-principles/config.json
//      %APPDATA%\engineering-principles\config.json
//   3. standard

const fs = require('fs');
const path = require('path');
const os = require('os');

const DEFAULT_MODE = 'standard';
const RUNTIME_MODES = ['off', 'light', 'standard', 'strict'];

function normalizeMode(mode) {
  if (typeof mode !== 'string') return null;
  const normalized = mode.trim().toLowerCase();
  return RUNTIME_MODES.includes(normalized) ? normalized : null;
}

function normalizePersistedMode(mode) {
  return normalizeMode(mode);
}

function isDeactivationCommand(text) {
  const t = String(text || '').trim().toLowerCase().replace(/[.!?\s]+$/, '');
  return t === 'stop engineering principles' ||
    t === 'stop engineering-principles' ||
    t === 'normal mode';
}

function isShellSafe(p) {
  return typeof p === 'string' && /^[A-Za-z0-9 _.\-:/\\~]+$/.test(p);
}

function getConfigDir() {
  if (process.env.XDG_CONFIG_HOME) {
    return path.join(process.env.XDG_CONFIG_HOME, 'engineering-principles');
  }
  if (process.platform === 'win32') {
    return path.join(
      process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
      'engineering-principles',
    );
  }
  return path.join(os.homedir(), '.config', 'engineering-principles');
}

function getConfigPath() {
  return path.join(getConfigDir(), 'config.json');
}

function getClaudeDir() {
  return process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
}

function getDefaultMode() {
  const envMode = normalizeMode(process.env.ENGINEERING_PRINCIPLES_DEFAULT_MODE);
  if (envMode) return envMode;

  try {
    const config = JSON.parse(fs.readFileSync(getConfigPath(), 'utf8'));
    const configured = normalizeMode(config.defaultMode);
    if (configured) return configured;
  } catch (e) {
    // Missing or invalid config falls back to the default.
  }

  return DEFAULT_MODE;
}

function writeDefaultMode(mode) {
  const normalized = normalizeMode(mode);
  if (!normalized) return null;

  const configPath = getConfigPath();
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify({ defaultMode: normalized }, null, 2), 'utf8');
  return normalized;
}

module.exports = {
  DEFAULT_MODE,
  RUNTIME_MODES,
  getDefaultMode,
  getConfigDir,
  getConfigPath,
  getClaudeDir,
  isShellSafe,
  normalizeMode,
  normalizePersistedMode,
  isDeactivationCommand,
  writeDefaultMode,
};
