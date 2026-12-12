#!/usr/bin/env node
// node check-split.mjs <repo> <ref-before> [CLAUDE.md] [--plan moves.json] [--show]
// Checks the staged tree. A plan binds line numbers to specific files and approved globs.
// Without it, only the line inventory and dead pattern check run.
import { checkGitReads } from './git-read-guard.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load } from './vendor/js-yaml-5.6.0/js-yaml.esm.min.mjs';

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
  const normalized = text.replaceAll('\r\n', '\n');
  if (!normalized.startsWith('---\n')) return [];
  const fm = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!fm) throw Error('Unclosed rule frontmatter.');
  let metadata;
  try { metadata = load(fm[1], { maxAliases: 0, maxDepth: 32 }); }
  catch { throw Error('Invalid rule frontmatter.'); }
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) throw Error('Invalid rule metadata.');
  if (!Object.hasOwn(metadata, 'paths')) return [];
  const paths = Array.isArray(metadata.paths) ? metadata.paths : [metadata.paths];
  if (!paths.length || paths.some(p => typeof p !== 'string' || !p.trim())) throw Error('Invalid rule paths.');
  return paths;
}

export function body(text) {
  return text.replaceAll('\r\n', '\n').replace(/^---\n[\s\S]*?\n---\n?/, '');
}

const norm = (l) => l.trim().replace(/\s+/g, ' ');

/** Lines of before (with their line numbers) that now has fewer copies of. Whole lines, counted. */
export function lostLines(before, now) {
  const have = new Map();
  for (const t of now) for (const l of body(t).split('\n')) { const k = norm(l); if (k) have.set(k, (have.get(k) || 0) + 1); }
  const lost = [];
  before.split('\n').forEach((l, i) => {
    const k = norm(l);
    if (!k || k === '---') return;
    const n = have.get(k) || 0;
    if (n > 0) have.set(k, n - 1);
    else lost.push({ line: i + 1, text: k });
  });
  return lost;
}

const list = text => text.split('\0').filter(Boolean);
// Approval is stricter than the legacy line inventory. Preserve indentation and code spacing.
const nonempty = text => text.replaceAll('\r\n', '\n').split('\n').filter(line => line.trim());
const mayImport = line => /(^|[^\w])@\S/.test(line);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function verifyPlan(plan, root, before, after, rules, oldRules) {
  if (!['CLAUDE.md', '.claude/CLAUDE.md'].includes(root)) {
    throw Error('Claude rules cannot replace shared or Codex instructions.');
  }
  if (!Array.isArray(plan) || !plan.length) throw Error('Expected an approved move list.');
  const lines = before.split('\n');
  const moved = new Set();
  const targets = new Set();
  for (const move of plan) {
    const file = move.file;
    if (!rules.has(file) || targets.has(file)) throw Error('Missing or duplicate rule target.');
    targets.add(file);
    const rule = rules.get(file);
    if (!Array.isArray(move.paths) || !move.paths.length || !same(pathsOf(rule), move.paths)) {
      throw Error('Rule paths differ from approved scope.');
    }
    if (!Array.isArray(move.lines) || !move.lines.length) throw Error('No lines specified.');
    const selected = move.lines.map(n => {
      if (!Number.isInteger(n) || n < 1 || n > lines.length || moved.has(n)) throw Error('Invalid source line.');
      moved.add(n);
      return lines[n - 1];
    });
    if (selected.some(mayImport)) throw Error('Keep imports in place. Their paths are relative to the source file.');
    if (!nonempty(selected.join('\n')).length) throw Error('No instruction selected.');
    // Existing rules keep their old scope and text. Append moved lines in plan order.
    const old = oldRules.get(file);
    if (old !== undefined && !same(pathsOf(old), move.paths)) throw Error('Existing rule scope changed.');
    if (!same(nonempty(body(rule)), nonempty([body(old ?? ''), ...selected].join('\n')))) {
      throw Error('Rule content differs from approved move.');
    }
  }
  if (!same(nonempty(after), nonempty(lines.filter((_, i) => !moved.has(i + 1)).join('\n')))) {
    throw Error('Source changes differ from approved move.');
  }
  for (const file of new Set([...rules.keys(), ...oldRules.keys()])) {
    if (!targets.has(file) && rules.get(file) !== oldRules.get(file)) throw Error('Unplanned rule change.');
  }
}

function main() {
  const args = process.argv.slice(2).filter(a => a !== '--show');
  const flag = args.indexOf('--plan');
  const plan = flag < 0 ? null : args.splice(flag, 2)[1];
  const [repo, ref, root = 'CLAUDE.md'] = args;
  if (!ref || args.length > 3 || plan === undefined) throw Error('Expected repo, ref, optional root file and --plan file.');
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  Object.assign(env, {
    GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_OPTIONAL_LOCKS: '0',
    GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: '',
  });
  const g = (...args) => execFileSync('git', ['-C', repo, '-c', 'core.fsmonitor=false', ...args],
    { env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const base = g('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
  const tracked = list(g('ls-files', '-z'));
  const modes = checkGitReads(g);
  const rule = path => path.startsWith('.claude/rules/') && path.endsWith('.md');
  if (g('rev-parse', '--show-prefix').trim() || !tracked.includes(root) || g('ls-files', '-u')) {
    throw Error('Run at the repo root with a tracked instruction file and resolved index.');
  }
  for (const entry of modes) {
    const path = entry.slice(entry.indexOf('\t') + 1);
    if ((path === root || rule(path)) && !entry.startsWith('100')) throw Error('Expected regular instruction files.');
  }
  const dirty = list(g('diff', '--no-ext-diff', '--name-only', '-z')).filter(p => p === root || rule(p));
  // Without --exclude-standard this includes ignored files too.
  if (dirty.length || list(g('ls-files', '--others', '-z', '--', '.claude/rules')).some(rule)) {
    throw Error('Unstaged, ignored or untracked instruction changes cannot count as delivered.');
  }
  const before = g('show', base + ':' + root);
  const after = g('show', ':' + root);
  const rules = new Map(tracked.filter(rule).map(file => [file, g('show', ':' + file)]));
  if (lostLines(before, [after]).some(line => mayImport(line.text))) {
    throw Error('Cannot verify a moved import. Leave it in the source file.');
  }
  const lost = lostLines(before, [after, ...rules.values()]);
  const unmatched = [];
  for (const [file, text] of rules) for (const p of pathsOf(text)) {
    if (p.length > 512 || p.split('*').length > 12) throw Error('Complex glob requires independent verification.');
    const glob = globToRegExp(p);
    if (!tracked.some(t => !rule(t) && t !== root && glob.test(t))) unmatched.push(file + ': ' + p);
  }
  console.log('Lines in ' + root + '@' + ref + ' missing now: ' + lost.length);
  const show = process.argv.includes('--show');
  for (const l of lost) console.log('  - line ' + l.line + (show ? ': ' + l.text.slice(0, 160) : ''));
  console.log('paths: patterns matching no tracked file: ' + unmatched.length);
  for (const u of unmatched) console.log('  - ' + u);
  if (lost.length || unmatched.length) throw Error('Missing lines or unmatched paths.');
  if (plan !== null) {
    const old = list(g('ls-tree', '-rz', '--name-only', base, '--', '.claude/rules')).filter(rule);
    verifyPlan(JSON.parse(readFileSync(plan, 'utf8')), root, before, after, rules,
      new Map(old.map(file => [file, g('show', base + ':' + file)])));
    console.log('Approved move and scope passed in the Git index. Runtime loading remains unverified.');
  } else {
    if (!['CLAUDE.md', '.claude/CLAUDE.md'].includes(root) && lostLines(before, [after]).length) {
      throw Error('Claude rules cannot replace shared or Codex instructions.');
    }
    console.log('Scope skipped. Supply --plan for an approved move check.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (error) {
    console.error('Split check failed.', error.status || error instanceof SyntaxError ? 'Could not read Git state or plan.' : error.message);
    process.exitCode = 1;
  }
}
