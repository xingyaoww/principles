#!/usr/bin/env node

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { pathToFileURL } = require('url');

let loadPlugin;
test.before(async () => {
  const url = pathToFileURL(path.join(__dirname, '..', '.opencode', 'plugins', 'principles.mjs'));
  loadPlugin = (await import(url)).default;
});

test('system.transform injects the principles every request', async () => {
  const hooks = await loadPlugin();
  const output = { system: [] };
  await hooks['experimental.chat.system.transform']({ model: {} }, output);
  assert.equal(output.system.length, 1);
  assert.match(output.system[0], /PRINCIPLES ACTIVE/);
  assert.match(output.system[0], /Build verifiable changes/);
});

test('config registers the skills directory exactly once', async () => {
  const hooks = await loadPlugin();
  const config = {};
  await hooks.config(config);
  await hooks.config(config);
  const skillsDir = path.resolve(path.join(__dirname, '..', 'skills'));
  assert.deepEqual(config.skills.paths, [skillsDir]);
});
