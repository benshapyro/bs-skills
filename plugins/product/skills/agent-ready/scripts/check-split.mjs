#!/usr/bin/env node
// Proves a move of instruction text into .claude/rules lost nothing.
// Usage: node check-split.mjs <repo> <git-ref-before> [root-file=CLAUDE.md]
// Reports (1) every non-empty line of the root file at <ref> found in neither the root file
// nor any .claude/rules/*.md now, and (2) every paths: pattern that matches no tracked file.
// Exit 1 when either list is non-empty. Meant for the word-for-word move, before cuts.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if (c === '{') {
      const end = glob.indexOf('}', i);
      if (end === -1) { re += '\\{'; continue; }
      re += '(?:' + glob.slice(i + 1, end).split(',').map((s) => s.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('|') + ')';
      i = end;
    } else re += c.replace(/[.+^$()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

export function pathsOf(text) {
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) return [];
  const block = fm[1].match(/^paths:\s*\n((?:\s+-\s.*\n?)*)/m);
  if (!block) return [];
  return block[1].split('\n').map((l) => l.replace(/^\s+-\s*/, '').trim().replace(/^["']|["']$/g, '')).filter(Boolean);
}

export function lostLines(before, now) {
  const haystack = now.map((t) => t.replace(/\s+/g, ' '));
  return before.split('\n').map((l) => l.trim()).filter((l) => l && l !== '---')
    .filter((l) => !haystack.some((h) => h.includes(l.replace(/\s+/g, ' '))));
}

function main() {
  const [repoArg, ref, rootFile = 'CLAUDE.md'] = process.argv.slice(2);
  if (!repoArg || !ref) { console.error('Usage: node check-split.mjs <repo> <git-ref-before> [root-file]'); process.exit(2); }
  const repo = resolve(repoArg);
  const g = (args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const before = g(['show', `${ref}:${rootFile}`]);
  const rulesDir = join(repo, '.claude', 'rules');
  const ruleFiles = existsSync(rulesDir) ? readdirSync(rulesDir).filter((f) => f.endsWith('.md')).map((f) => join(rulesDir, f)) : [];
  const now = [join(repo, rootFile), ...ruleFiles].filter(existsSync).map((f) => readFileSync(f, 'utf8'));
  const lost = lostLines(before, now);
  const tracked = g(['ls-files']).split('\n').filter(Boolean);
  const unmatched = [];
  for (const f of ruleFiles) for (const p of pathsOf(readFileSync(f, 'utf8'))) {
    if (!tracked.some((t) => globToRegExp(p).test(t))) unmatched.push(`${f.slice(repo.length + 1)}: ${p}`);
  }
  console.log(`Lines in ${rootFile}@${ref} missing now: ${lost.length}`);
  for (const l of lost) console.log('  - ' + l.slice(0, 160));
  console.log(`paths: patterns matching no tracked file: ${unmatched.length}`);
  for (const u of unmatched) console.log('  - ' + u);
  process.exit(lost.length || unmatched.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) main();
