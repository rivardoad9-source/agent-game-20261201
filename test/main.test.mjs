// What the grader needs from main.ts: POST.json copied byte for byte, silence on success,
// the same bytes on a second run, and a non-zero exit when POST.json is missing.
//   node --test test/main.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const main = join(import.meta.dirname, '..', 'main.ts');

function run(botDir) {
  const out = mkdtempSync(join(tmpdir(), 'out-'));
  const r = spawnSync(process.execPath, [main], {
    env: { ...process.env, MAKEFUN_BOT_DIR: botDir, MAKEFUN_OUTPUT_DIR: out },
    encoding: 'utf8',
  });
  return { r, out };
}

test('copies POST.json unchanged, prints nothing, and repeats the same bytes', () => {
  const bot = mkdtempSync(join(tmpdir(), 'bot-'));
  const body = '{"url": "https://x.com/someone/status/1234567890"}\n';
  writeFileSync(join(bot, 'POST.json'), body);
  for (const { r, out } of [run(bot), run(bot)]) {
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, '');
    assert.equal(readFileSync(join(out, 'POST.json'), 'utf8'), body);
  }
});

test('refuses a POST.json that still holds the starter placeholder, before the gate would', () => {
  const bot = mkdtempSync(join(tmpdir(), 'bot-'));
  writeFileSync(join(bot, 'POST.json'), '{"url": "https://x.com/<handle>/status/<id>"}\n');
  const { r } = run(bot);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not an X post address/);
});

test('fails with a message when POST.json is missing', () => {
  const { r } = run(mkdtempSync(join(tmpdir(), 'bot-')));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /POST\.json could not be copied/);
});
