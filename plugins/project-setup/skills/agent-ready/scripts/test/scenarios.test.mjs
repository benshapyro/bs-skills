import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Test observable evidence in the five original cases. Recommendations still need review.
const cases = {
  'instructions-bloated-and-wrong': [/src\/legacy\/oldRouter\.ts/, /Widget1\.tsx/],
  'nearly-clean-repo': [/deny 2 .*hook events 2/, /CLAUDE\.md. \| 11 .*none/],
  'old-problems-no-checks': [/ci\.yml.*possible automatic run/, /deploy\.yml.*mentions a deploy tool/],
  'retired-model-and-tracked-secrets': [/service-account\.json.: TRACKED/, /claude-3-5-sonnet-20240620.*release-notes/, /security-reviewer.*inherits/, /1 worth checking/],
  'too-many-asks': [/deploy\.yml.*workflow_dispatch/, /deny 3 .*hook events 1/, /e2e\.yml.*default push excluded/],
};
for (const [name, checks] of Object.entries(cases)) {
  test('read-only inventory evidence in ' + name, t => {
    const repo = mkdtempSync(join(tmpdir(), 'agent-eval-'));
    t.after(() => rmSync(repo, { recursive: true, force: true }));
    cpSync(new URL('../../evals/' + name + '/files/', import.meta.url), repo, { recursive: true });
    // The fake key is stored as a template; give it its real name here, as place-files.sh does.
    const key = join(repo, 'config', 'service-account.json');
    if (existsSync(key + '.template')) renameSync(key + '.template', key);
    const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
    git('init','-q','-b','main');
    git('add','-A');
    const before = git('write-tree');
    const report = execFileSync(process.execPath, [fileURLToPath(new URL('../inventory.mjs',import.meta.url)),repo], {encoding: 'utf8'});
    for (const pattern of checks) assert.match(report,pattern);
    assert.match(report,/Claude expected/);
    assert.match(report,/Codex expected/);
    assert.equal(git('write-tree'),before);
    assert.equal(git('diff','--name-only'),'');
    assert.equal(git('ls-files','--others'),'');
  });
}
