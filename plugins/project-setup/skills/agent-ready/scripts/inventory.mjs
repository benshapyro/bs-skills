#!/usr/bin/env node
// Read-only repository inventory. Instruction discovery estimates startup, never proves delivery.
import { execFileSync, spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, lstatSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve, relative, isAbsolute, posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mapping, workflowReport } from './inventory-workflows.mjs';
export { runsOnPushTo } from './inventory-workflows.mjs';

const SECRET_NAME = /(^|\/)(\.env(\..+)?|.*\.(pem|key|p12|pfx)|id_rsa.*|.*service-?account.*\.json|.*credentials.*\.json|.*secrets?\.(json|ya?ml))$/i;
const MODEL = /\b(claude-(?:opus|sonnet|haiku|fable|instant)-[a-z0-9.-]*[a-z0-9]|claude-[0-9](?:[.-][0-9])?-(?:opus|sonnet|haiku|instant)[a-z0-9.-]*|gpt-[0-9][a-z0-9.-]*[a-z0-9])\b/gi;
const PATHISH = /`([^`\s]+)`/g;

// Metadata-only Git commands. Avoid filter-triggering operations such as diff,
// status or checkout. Keep normal global ignore files, ignore inherited repo overrides.
const gitFlags = ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null'];
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
env.GIT_NO_LAZY_FETCH = '1';

export function git(repo, args) {
  try {
    return execFileSync('git', [...gitFlags, '-C', repo, ...args], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    throw new Error('Git inventory incomplete. Check repository access and size.');
  }
}

export function isInstructionFile(f) {
  return /(^|\/)(CLAUDE|AGENTS(?:\.override)?|CLAUDE\.local|GEMINI)\.md$/.test(f) || /(?:^|\/)\.claude\/rules\/.+\.md$/.test(f) || /^\.cursor\/rules\//.test(f);
}

/** Backticked tokens that look like repo paths and don't exist. */
export function deadReferences(repo, file, text) {
  const dead = new Set();
  for (const m of text.matchAll(PATHISH)) {
    let p = m[1].replace(/[.,;:)]+$/, '').replace(/:\d+(-\d+)?$/, '');
    if (!p.includes('/') || /^(https?:|~|\/|\$|@|\.\.\.)/.test(p) || /[*{}<>$|=()\[\]]/.test(p)) continue;
    if (!/\.[a-z0-9]{1,5}$/i.test(p) && !p.endsWith('/')) continue; // files with an extension, or folders
    if (/^[a-z]+\/[a-z]+$/i.test(p) && !p.includes('.')) continue; // "owner/repo" style
    if (/^[a-z0-9.-]+\.[a-z]{2,}\//i.test(p)) continue; // a domain: app.example.com/path
    const candidates = [join(repo, p), join(repo, dirname(file), p)];
    if (!candidates.some((c) => existsSync(c))) dead.add(p);
  }
  return [...dead];
}

export function frontmatter(text) {
  return text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)?.[1] || '';
}

function lines(text) {
  return text.split('\n').length;
}

/** One hop only, inside the repo. CLAUDE.md linked to AGENTS.md is a normal setup. */
function linkTarget(repo, f) {
  try {
    if (!lstatSync(join(repo, f)).isSymbolicLink()) return f;
    const target = readlinkSync(join(repo, f));
    const path = posix.join(posix.dirname(f), target);
    return isAbsolute(target) || path.startsWith('..') ? null : path;
  } catch { return f; }
}

export function safeRead(repo, f) {
  if (SECRET_NAME.test(f) || isAbsolute(f)) return null;
  if (isInstructionFile(f)) f = linkTarget(repo, f);
  if (f === null || SECRET_NAME.test(f)) return null;
  try {
    const path = resolve(repo, f);
    const rel = relative(repo, path);
    if (isAbsolute(rel) || rel.startsWith('..')) return null;
    for (let p = path; p !== resolve(repo); p = dirname(p)) {
      if (lstatSync(p).isSymbolicLink()) return null;
    }
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.size > 2_000_000) return null;
    return readFileSync(path, 'utf8');
  } catch { return null; }
}

function scope(text) {
  if (!text.startsWith('---')) return 'no';
  const fm = mapping(frontmatter(text));
  return !fm ? 'unknown' : Object.hasOwn(fm, 'paths') ? 'yes' : 'no';
}

export function loadsAtStartup(f, text) {
  return ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'].includes(f) ||
    (f.startsWith('.claude/rules/') && scope(text) === 'no');
}

/** Where Git really looks. Leaves out gitFlags, whose hooksPath override would hide the repo's own hooks. */
function gitPath(repo, args) {
  const r = spawnSync('git', ['-C', repo, 'rev-parse', '--path-format=absolute', ...args], { env, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

function safeguards(repo) {
  const out = ['## Effective safeguards', ''];
  // Resolve the path Git actually uses, including overrides shared by linked worktrees.
  for (const name of ['pre-commit', 'commit-msg', 'pre-push']) {
    const path = gitPath(repo, ['--git-path', 'hooks/' + name]);
    let ready = false;
    try { if (path && statSync(path).isFile()) { accessSync(path, constants.X_OK); ready = true; } } catch { /* not ready */ }
    out.push('- ' + name + ': ' + (ready ? 'executable' : 'absent or not executable'));
    if (!ready && existsSync(join(repo, '.husky', name))) out.push('  A Husky file exists. Verify the effective hook chain.');
  }
  out.push('These are routing checks. A file on disk alone does not establish enforcement.', '');
  return out;
}

function gitIgnored(repo, f) {
  const { status } = spawnSync('git', [...gitFlags, '-C', repo, 'check-ignore', '-q', '--no-index', '--', f], { env });
  return status === 0 ? 'yes' : status === 1 ? 'no' : 'unknown';
}

function options(args) {
  const o = { cwd: '.', fallback: [], maxBytes: 32768, mode: 'claude-md-or-agents-md' };
  for (let i = 0; i < args.length; i += 2) {
    const v = args[i + 1];
    if (!v) throw new Error('Missing option value');
    switch (args[i]) {
      case '--cwd': o.cwd = posix.normalize(v); break;
      case '--fallback': if (v !== posix.basename(v)) throw new Error('Expected filename'); o.fallback.push(v); break;
      case '--max-bytes': o.maxBytes = Number(v); break;
      case '--claude-mode': o.mode = v; break;
      default: throw new Error('Unrecognized inventory option');
    }
  }
  if (o.cwd.startsWith('..') || isAbsolute(o.cwd) || !Number.isSafeInteger(o.maxBytes) || o.maxBytes < 0 ||
      !['claude-md', 'claude-md-or-agents-md', 'claude-md-and-agents-md', 'managed-only'].includes(o.mode))
    throw new Error('Invalid --cwd, --max-bytes or --claude-mode');
  return o;
}

function estimates(repo, files, tracked, opts) {
  const dirs = ['.'];
  for (const part of opts.cwd.split('/').filter(x => x && x !== '.')) dirs.push(posix.join(dirs.at(-1), part));
  const paths = (dir, names) => names.map(n => posix.join(dir, n)).filter(f => files.has(f));
  const claudeFiles = dirs.flatMap(dir => paths(dir, ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md']));
  const agents = dirs.flatMap(dir => paths(dir, ['AGENTS.md', '.claude/AGENTS.md']));
  const expected = new Map(), seen = new Set(), issues = new Set(), codex = [];
  function visit(f, depth = 0) {
    // A link and its target are one file, loaded once.
    const real = linkTarget(repo, f) ?? f;
    if (seen.has(real)) return;
    seen.add(real);
    const text = files.has(f) ? safeRead(repo, f) : null;
    if (text === null || depth > 5) { issues.add('Claude unresolved import or file ' + f); return; }
    expected.set(f, [...text].length);
    // Best-effort Markdown imports. Do not follow links or read outside the repository.
    const body = text.replace(/~~~[\s\S]*?~~~|\x60{3}[\s\S]*?\x60{3}|\x60[^\x60\n]*\x60|<!--[\s\S]*?-->/g, '');
    for (const [, target] of body.matchAll(/(?:^|\s)@([^\s\x60]+)/gm)) {
      const name = posix.join(posix.dirname(f), target);
      if (/^[~/]/.test(target) || name.startsWith('../') || SECRET_NAME.test(name)) issues.add('Claude external or private import unverified');
      else visit(name, depth + 1);
    }
  }
  if (opts.mode !== 'managed-only') {
    claudeFiles.forEach(f => visit(f));
    if (opts.mode === 'claude-md-and-agents-md' || (opts.mode === 'claude-md-or-agents-md' && !claudeFiles.length))
      agents.forEach(f => visit(f));
    for (const dir of dirs) {
      for (const f of files) if (f.startsWith(posix.join(dir, '.claude/rules/')) && f.endsWith('.md')) {
        const text = safeRead(repo, f);
        if (text === null || scope(text) === 'unknown') issues.add('Claude unresolved rule ' + f);
        else if (scope(text) === 'no') visit(f);
      }
    }
  }
  let bytes = 0;
  for (const dir of dirs) {
    for (const f of paths(dir, ['AGENTS.override.md', 'AGENTS.md', ...opts.fallback])) {
      const text = safeRead(repo, f);
      if (text === null) { issues.add('Codex unresolved file ' + f); break; }
      if (!text.trim()) continue;
      const size = Buffer.byteLength(text);
      if (bytes < opts.maxBytes) codex.push(f);
      bytes += size;
      if (bytes > opts.maxBytes) issues.add('Codex byte limit may truncate or omit ' + f);
      break;
    }
  }
  const describe = names => names.map(f => tracked.includes(f) ? f : f + ' (local only)').join(', ') || 'none identified';
  return [
    'Project estimates from ' + opts.cwd + ' only. Confirm actual loading in each app. Global files, ancestor files outside this repo, exclusions, overrides in settings and runtime permissions are unverified.',
    'Claude expected (v2.1.277+, ' + opts.mode + '): ' + describe([...expected.keys()]) + ' · ' + [...expected.values()].reduce((a,b) => a+b, 0) + ' chars before expansion adjustments.',
    'Codex expected (limit ' + opts.maxBytes + ' bytes): ' + describe(codex) + ' · ' + bytes + ' candidate bytes.',
    ...[...issues].map(i => '- ' + i),
  ];
}

function main() {
  const repo = resolve(process.argv[2] || '.');
  const opts = options(process.argv.slice(3));
  if (git(repo, ['rev-parse', '--show-prefix']).trim()) throw new Error('Pass the repository root, use --cwd for a subdirectory');
  const list = (...args) => git(repo, ['ls-files', '-z', ...args]).split('\0').filter(Boolean);
  const tracked = list();
  const others = [...list('--others', '--ignored', '--exclude-standard'), ...list('--others', '--exclude-standard')]
    .filter(f => !/(^|\/)(node_modules|\.git|dist|build|\.output|\.next)\//.test(f));
  const files = new Set([...tracked, ...others]);
  if (!files.size) {
    console.log(`No files found in this scan.`);
    process.exit(1);
  }
  const out = [`# Agent-ready inventory: ${basename(repo)}`, '', `Tracked files: ${tracked.length}`, ''];

  out.push(...safeguards(repo));

  // 1. Instruction files
  out.push('## Instruction files', '', 'Dead references are candidates: a shorthand path, a sibling repo or a local-only file also shows here. Check each before calling it stale.', '', '| File | Lines | Chars | paths: | Dead references |', '|---|---|---|---|---|');
  const instr = [...files].filter(f => isInstructionFile(f) || opts.fallback.includes(basename(f)));
  for (const f of instr) {
    const text = safeRead(repo, f);
    if (text === null) { out.push(`| \`${f}\` | missing or unreadable | | | |`); continue; }
    const dead = deadReferences(repo, f, text);
    const scoped = f.includes('.claude/rules/') ? scope(text) : '';
    out.push(`| \`${f}\` | ${lines(text)} | ${[...text].length} | ${scoped} | ${dead.length ? dead.map((d) => `\`${d}\``).join(', ') : 'none'} |`);
  }
  if (!instr.length) out.push('| (none) | | | | |');
  out.push('', ...estimates(repo, files, tracked, opts), '');

  // 2. Helpers
  const agents = tracked.filter((f) => /^\.claude\/agents\/.+\.md$/.test(f));
  out.push('## Subagents', '');
  if (!agents.length) out.push('None.');
  else {
    out.push('| Agent | Description chars | Tools |', '|---|---|---|');
    for (const f of agents) {
      const fm = mapping(frontmatter(safeRead(repo, f) || ''));
      const length = typeof fm?.description === 'string' ? [...fm.description].length : 'unknown';
      const tools = !fm ? 'unknown' : Object.hasOwn(fm, 'tools') ? 'configured' : 'none (inherits every tool)';
      out.push(`| ${basename(f, '.md')} | ${length} | ${tools} |`);
    }
  }
  const agentNames = agents.map((f) => basename(f, '.md'));
  const commands = tracked.filter((f) => /^\.claude\/commands\/.+\.md$/.test(f));
  const skills = tracked.filter((f) => /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(f));
  out.push('', '## Commands and skills', '');
  for (const f of [...commands, ...skills]) {
    const text = safeRead(repo, f) || '';
    const fm = frontmatter(text);
    const name = f.includes('/skills/') ? basename(dirname(f)) : basename(f, '.md');
    const notes = [];
    if (/\bgit push\b|\bdeploy\b|gh pr merge|\bpublish\b/i.test(text) && !/disable-model-invocation:\s*true/.test(fm)) notes.push('mentions push/merge/deploy/publish and may allow model invocation');
    const twin = agentNames.find((a) => a.includes(name) || name.includes(a.split('-')[0]));
    if (twin) notes.push(`may duplicate subagent ${twin}`);
    if (!fm) notes.push('no frontmatter');
    out.push(`- \`${f}\`${notes.length ? ': ' + notes.join('; ') : ''}`);
  }
  if (!commands.length && !skills.length) out.push('None.');

  // Settings counts only. Avoid echoing command strings, names or secrets.
  out.push('', '## Settings', '');
  for (const f of ['.claude/settings.json', '.claude/settings.local.json', '.mcp.json', '.codex/config.toml']) {
    if (!files.has(f)) { out.push('- `' + f + '`: absent'); continue; }
    if (f.endsWith('toml')) { out.push('- Codex project config present. Confirm trust, fallbacks and byte limit separately.'); continue; }
    let j;
    try { j = JSON.parse(safeRead(repo, f)); } catch { /* unknown below */ }
    if (!j || typeof j !== 'object' || Array.isArray(j)) { out.push('- ' + f + ': unreadable or invalid'); continue; }
    if (f === '.mcp.json') { out.push('- MCP server entries: ' + Object.keys(j.mcpServers || {}).length); continue; }
    const p = j.permissions ?? {};
    const rules = k => Array.isArray(p[k] ?? []) ? p[k] ?? [] : null;
    const risky = rules('allow')?.filter(r => typeof r === 'string' && /push|merge|deploy|publish|Bash\(\*\)|^Bash$/.test(r));
    out.push(`- ${f} · default mode ${p.defaultMode ? 'set' : 'unset'} · allow ${rules('allow')?.length ?? 'unknown'} (${risky?.length ?? 'unknown'} worth checking) · deny ${rules('deny')?.length ?? 'unknown'} · hook events ${Object.keys(j.hooks ?? {}).length}`);
  }
  for (const f of ['CLAUDE.local.md', '.claude/settings.local.json']) {
    out.push(`- \`${f}\` ignored by Git rules: ${gitIgnored(repo, f)}${tracked.includes(f) ? ' (already TRACKED)' : ''}`);
  }

  // 4. Secret-looking files (names only, never opened)
  out.push('', '## Secret-looking files (names only; contents not read)', '');
  const secretish = [...tracked.map((f) => [f, true]), ...others.map((f) => [f, false])].filter(([f]) => SECRET_NAME.test(f) && !/\.(example|sample|template)$/.test(f));
  if (!secretish.length) out.push('None found by name.');
  for (const [f, isTracked] of secretish) out.push(`- \`${f}\`: ${isTracked ? 'TRACKED by git' : 'not tracked'}`);

  // 5. AI model names in workflows and scripts
  out.push('', '## AI model names in workflows, scripts and config', '', 'Check each against the provider\'s model retirement page.', '');
  const scan = tracked.filter((f) => /^(\.github\/|scripts\/|bin\/|\.claude\/)/.test(f) || /\.(ya?ml|toml)$/.test(f))
    .filter((f) => !/\.(png|jpe?g|gif|pdf|zip|lock)$/i.test(f) && !/(^|\/)package-lock\.json$/.test(f));
  const hits = new Map();
  for (const f of scan) {
    if (f === '.mcp.json' || /(?:^|\/)(settings(?:\.local)?\.json|config\.toml)$/.test(f)) continue;
    const text = safeRead(repo, f);
    if (text === null) continue;
    text.split('\n').forEach((line, i) => {
      for (const m of line.matchAll(MODEL)) {
        const k = m[1].toLowerCase();
        if (!hits.has(k)) hits.set(k, []);
        if (hits.get(k).length < 4) hits.get(k).push(`${f}:${i + 1}`);
      }
    });
  }
  if (!hits.size) out.push('No matches in scanned files.');
  out.push('Settings, private-looking files, unreadable paths, links and files larger than 2 MB are excluded from the model scan.');
  for (const [k, where] of [...hits].sort()) out.push(`- \`${k}\`: ${where.join(', ')}`);

  const head = spawnSync('git', [...gitFlags, '-C', repo, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], { env, encoding: 'utf8' });
  const branch = head.status === 0 ? head.stdout.trim().replace(/^origin\//, '') : null;
  out.push('', ...workflowReport([...files], f => safeRead(repo, f), branch), '');
  for (const f of others.filter(f => /^\.github\/workflows\/[^/]+\.ya?ml$/i.test(f))) out.push('- ' + f + ' is local only.');
  // 7. Worktrees
  const wt = git(repo, ['worktree', 'list']).split('\n').filter(Boolean);
  out.push('', '## Worktrees', '', `${wt.length} (including the main checkout)`);

  console.log(out.join('\n'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
