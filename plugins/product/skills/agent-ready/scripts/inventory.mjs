#!/usr/bin/env node
// Step 1 inventory for the agent-ready skill. Read-only: never opens a secret file,
// never writes. Usage: node inventory.mjs <repo>   (prints Markdown)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const SECRET_NAME = /(^|\/)(\.env(\..+)?|.*\.(pem|key|p12|pfx)|id_rsa.*|.*service-?account.*\.json|.*credentials.*\.json|.*secrets?\.(json|ya?ml))$/i;
const MODEL = /\b(claude-(?:opus|sonnet|haiku|fable|instant)-[a-z0-9.-]*[a-z0-9]|claude-[0-9](?:[.-][0-9])?-(?:opus|sonnet|haiku|instant)[a-z0-9.-]*|gpt-[0-9][a-z0-9.-]*[a-z0-9])\b/gi;
const PATHISH = /`([^`\s]+)`/g;

export function git(repo, args) {
  try {
    return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return '';
  }
}

export function isInstructionFile(f) {
  return /(^|\/)(CLAUDE|AGENTS|CLAUDE\.local|GEMINI)\.md$/.test(f) || /^\.claude\/rules\/.+\.md$/.test(f) || /^\.cursor\/rules\//.test(f);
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
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  return m ? m[1] : '';
}

function lines(text) {
  return text.split('\n').length;
}

function main() {
  const repo = resolve(process.argv[2] || '.');
  const tracked = git(repo, ['ls-files']).split('\n').filter(Boolean);
  if (!tracked.length) {
    console.log(`No tracked files found in ${repo} (not a git repo, or empty).`);
    process.exit(1);
  }
  const out = [`# Agent-ready inventory: ${basename(repo)}`, '', `Tracked files: ${tracked.length}`, ''];

  // 1. Instruction files
  out.push('## Instruction files', '', 'Dead references are candidates: a shorthand path, a sibling repo or a local-only file also shows here. Check each before calling it stale.', '', '| File | Lines | Chars | paths: | Dead references |', '|---|---|---|---|---|');
  const instr = tracked.filter(isInstructionFile);
  for (const f of instr) {
    const text = readFileSync(join(repo, f), 'utf8');
    const fm = frontmatter(text);
    const dead = deadReferences(repo, f, text);
    const scoped = f.startsWith('.claude/rules/') ? (/\bpaths:/.test(fm) ? 'yes' : 'no (loads always)') : '';
    out.push(`| \`${f}\` | ${lines(text)} | ${text.length} | ${scoped} | ${dead.length ? dead.map((d) => `\`${d}\``).join(', ') : 'none'} |`);
  }
  if (!instr.length) out.push('| (none) | | | | |');
  const always = instr.filter((f) => !f.startsWith('.claude/rules/') || !/\bpaths:/.test(frontmatter(readFileSync(join(repo, f), 'utf8'))));
  const alwaysChars = always.reduce((n, f) => n + readFileSync(join(repo, f), 'utf8').length, 0);
  out.push('', `Always-loaded total (root files and rules without paths:): ${alwaysChars} chars. Claude Code warns per file over 40,000.`, '');

  // 2. Helpers
  const agents = tracked.filter((f) => /^\.claude\/agents\/.+\.md$/.test(f));
  out.push('## Subagents', '');
  if (!agents.length) out.push('None.');
  else {
    out.push('| Agent | Description chars | tools: line |', '|---|---|---|');
    for (const f of agents) {
      const fm = frontmatter(readFileSync(join(repo, f), 'utf8'));
      const d = (fm.match(/^description:\s*([\s\S]*?)(?=\n[a-z_-]+:|$)/m) || [, ''])[1];
      const tools = (fm.match(/^tools:\s*(.*)$/m) || [, ''])[1];
      out.push(`| ${basename(f, '.md')} | ${d.length} | ${tools || 'none (inherits every tool)'} |`);
    }
  }
  const agentNames = agents.map((f) => basename(f, '.md'));
  const commands = tracked.filter((f) => /^\.claude\/commands\/.+\.md$/.test(f));
  const skills = tracked.filter((f) => /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(f));
  out.push('', '## Commands and skills', '');
  for (const f of [...commands, ...skills]) {
    const text = readFileSync(join(repo, f), 'utf8');
    const fm = frontmatter(text);
    const name = f.includes('/skills/') ? basename(dirname(f)) : basename(f, '.md');
    const notes = [];
    if (/\bgit push\b|\bdeploy\b|gh pr merge|\bpublish\b/i.test(text) && !/disable-model-invocation:\s*true/.test(fm)) notes.push('mentions push/merge/deploy/publish and the model can start it');
    const twin = agentNames.find((a) => a.includes(name) || name.includes(a.split('-')[0]));
    if (twin) notes.push(`may duplicate subagent ${twin}`);
    if (!fm) notes.push('no frontmatter');
    out.push(`- \`${f}\`${notes.length ? ': ' + notes.join('; ') : ''}`);
  }
  if (!commands.length && !skills.length) out.push('None.');

  // 3. Settings
  out.push('', '## Settings', '');
  for (const f of ['.claude/settings.json', '.mcp.json']) {
    if (!existsSync(join(repo, f))) { out.push(`- \`${f}\`: absent`); continue; }
    let j;
    try { j = JSON.parse(readFileSync(join(repo, f), 'utf8')); } catch { out.push(`- \`${f}\`: not valid JSON`); continue; }
    if (f === '.mcp.json') { out.push(`- \`.mcp.json\`: ${Object.keys(j.mcpServers || {}).join(', ') || 'no servers'}`); continue; }
    const p = j.permissions || {};
    const risky = (p.allow || []).filter((r) => /push|merge|deploy|publish|Bash\(\*\)|^Bash$/.test(r));
    out.push(`- defaultMode: ${p.defaultMode || 'not set'}`);
    out.push(`- allow rules: ${(p.allow || []).length}${risky.length ? ` (worth a look: ${risky.join(', ')})` : ''}`);
    out.push(`- deny rules: ${(p.deny || []).length}; Read denies: ${(p.deny || []).filter((r) => r.startsWith('Read(')).join(', ') || 'none'}`);
    out.push(`- hooks: ${Object.entries(j.hooks || {}).map(([k, v]) => `${k} x${v.length}`).join(', ') || 'none'}`);
  }
  const gi = existsSync(join(repo, '.gitignore')) ? readFileSync(join(repo, '.gitignore'), 'utf8') : '';
  for (const f of ['CLAUDE.local.md', '.claude/settings.local.json']) {
    out.push(`- \`${f}\` in the repo's .gitignore: ${gi.includes(basename(f)) ? 'yes' : 'no'}${tracked.includes(f) ? ' (and it is TRACKED)' : ''}`);
  }

  // 4. Secret-looking files (names only, never opened)
  out.push('', '## Secret-looking files (names only; contents not read)', '');
  const others = git(repo, ['ls-files', '--others', '--ignored', '--exclude-standard']).split('\n').filter(Boolean)
    .filter((f) => !/(^|\/)(node_modules|\.git|dist|build|\.output|\.next)\//.test(f));
  const secretish = [...tracked.map((f) => [f, true]), ...others.map((f) => [f, false])].filter(([f]) => SECRET_NAME.test(f) && !/\.(example|sample|template)$/.test(f));
  if (!secretish.length) out.push('None found by name.');
  for (const [f, isTracked] of secretish) out.push(`- \`${f}\`: ${isTracked ? 'TRACKED by git' : 'not tracked'}`);

  // 5. AI model names in workflows and scripts
  out.push('', '## AI model names in workflows, scripts and config', '', 'Check each against the provider\'s model retirement page.', '');
  const scan = tracked.filter((f) => /^(\.github\/|scripts\/|bin\/|\.claude\/)/.test(f) || /\.(ya?ml|toml)$/.test(f))
    .filter((f) => !/\.(png|jpe?g|gif|pdf|zip|lock)$/i.test(f) && !/(^|\/)package-lock\.json$/.test(f));
  const hits = new Map();
  for (const f of scan) {
    let text;
    try { if (statSync(join(repo, f)).size > 2_000_000) continue; text = readFileSync(join(repo, f), 'utf8'); } catch { continue; }
    text.split('\n').forEach((line, i) => {
      for (const m of line.matchAll(MODEL)) {
        const k = m[1].toLowerCase();
        if (!hits.has(k)) hits.set(k, []);
        if (hits.get(k).length < 4) hits.get(k).push(`${f}:${i + 1}`);
      }
    });
  }
  if (!hits.size) out.push('None found.');
  for (const [k, where] of [...hits].sort()) out.push(`- \`${k}\`: ${where.join(', ')}`);

  // 6. What a push to the default branch sets off
  out.push('', '## Workflows that run on a push to the default branch', '');
  const wfs = tracked.filter((f) => /^\.github\/workflows\/.+\.ya?ml$/.test(f));
  let any = false;
  for (const f of wfs) {
    const text = readFileSync(join(repo, f), 'utf8');
    const onPush = /^\s*push:/m.test(text) && /(main|master)/.test(text.split(/^jobs:/m)[0]);
    if (!onPush) continue;
    any = true;
    const deploy = /deploy|gcloud run|vercel|netlify|wrangler|fly deploy|firebase deploy|kubectl|terraform apply/i.test(text);
    out.push(`- \`${f}\`${deploy ? ': mentions a deploy tool: read it, a merge may ship to production' : ''}`);
  }
  if (!any) out.push('None found.');

  // 7. Worktrees
  const wt = git(repo, ['worktree', 'list']).split('\n').filter(Boolean);
  out.push('', '## Worktrees', '', `${wt.length} (including the main checkout)`);
  if (wt.length > 1) for (const w of wt.slice(1, 30)) out.push(`- ${w.replace(repo, '.')}`);

  console.log(out.join('\n'));
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) main();
