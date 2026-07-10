#!/usr/bin/env node

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'engineering-principles-opencode-'));
process.env.XDG_CONFIG_HOME = tmp;
delete process.env.ENGINEERING_PRINCIPLES_DEFAULT_MODE;
const statePath = path.join(tmp, 'opencode', '.engineering-principles-active');

let loadPlugin, parseCommandFile;
test.before(async () => {
  const url = pathToFileURL(path.join(__dirname, '..', '.opencode', 'plugins', 'engineering-principles.mjs'));
  const mod = await import(url);
  loadPlugin = mod.default;
  parseCommandFile = mod.parseCommandFile;
});

function transform(hooks) {
  const output = { system: [] };
  return hooks['experimental.chat.system.transform']({ model: {} }, output).then(() => output.system);
}

test('system.transform injects the ruleset at standard mode', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  const system = await transform(hooks);
  assert.equal(system.length, 1);
  assert.match(system[0], /ENGINEERING PRINCIPLES ACTIVE - mode: standard/);
  assert.match(system[0], /Build verifiable changes/);
});

test('injected text only promises the deactivation path OpenCode handles', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  const system = await transform(hooks);
  assert.doesNotMatch(
    system[0],
    /stop engineering principles/,
    'OpenCode has no prompt hook, so natural-language deactivation must not be promised',
  );
  assert.match(system[0], /Disable with `\/engineering-principles off`/);
});

test('command.execute.before persists strict, transform follows it', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'engineering-principles', arguments: 'strict', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'strict');
  const system = await transform(hooks);
  assert.match(system[0], /ENGINEERING PRINCIPLES ACTIVE - mode: strict/);
});

test('off persists off and transform injects nothing', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'engineering-principles', arguments: 'off', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'off');
  const system = await transform(hooks);
  assert.deepEqual(system, []);
});

test('unrelated commands do not touch the flag', async () => {
  try { fs.unlinkSync(statePath); } catch (e) {}
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'commit', arguments: 'x', sessionID: 's' });
  assert.equal(fs.existsSync(statePath), false);
});

test('an unrecognized mode argument keeps the current state', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'engineering-principles', arguments: 'strict', sessionID: 's' });
  await hooks['command.execute.before']({ command: 'engineering-principles', arguments: 'bananas', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'strict', 'a typo must not silently change the mode');
});

test('the bare command switches to standard, matching the command template', async () => {
  const hooks = await loadPlugin({});
  await hooks['command.execute.before']({ command: 'engineering-principles', arguments: '', sessionID: 's' });
  assert.equal(fs.readFileSync(statePath, 'utf8'), 'standard');
});

test('parseCommandFile reads frontmatter description + body, LF and CRLF', () => {
  const lf = path.join(tmp, 'cmd-lf.md');
  fs.writeFileSync(lf, '---\ndescription: do a thing\n---\n\nthe template body\n');
  assert.deepEqual(parseCommandFile(lf), { description: 'do a thing', template: 'the template body' });

  const crlf = path.join(tmp, 'cmd-crlf.md');
  fs.writeFileSync(crlf, '---\r\ndescription: do a thing\r\n---\r\n\r\nthe template body\r\n');
  assert.deepEqual(parseCommandFile(crlf), { description: 'do a thing', template: 'the template body' });
});

test('parseCommandFile returns null when there is no frontmatter', () => {
  const bare = path.join(tmp, 'cmd-bare.md');
  fs.writeFileSync(bare, 'no frontmatter here\n');
  assert.equal(parseCommandFile(bare), null);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
