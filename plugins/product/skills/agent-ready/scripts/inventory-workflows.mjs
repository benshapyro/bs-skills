import { load } from './vendor/js-yaml-5.6.0/js-yaml.esm.min.mjs';

// No execution, object tags or alias expansion. Unsupported YAML is an explicit unknown.
export function mapping(text) {
  try {
    const value = load(text, { maxAliases: 0, maxDepth: 64 });
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch { return null; }
}

// GitHub branch patterns are not shell globs. Match a bounded set of positions,
// never compile a whole untrusted pattern into a backtracking regular expression.
function matches(pattern, branch) {
  if (!pattern || pattern.length > 512 || branch.length > 1024 || pattern.includes('$' + '{{')) return null;
  let positions = new Set([0]);
  for (let i = 0; i < pattern.length; i++) {
    let token = pattern[i], test;
    if (token === '*') {
      const deep = pattern[i + 1] === '*';
      if (deep) i++;
      if (pattern[i + 1] === '*' || (deep && pattern[i + 1] === '/')) return null;
      for (const n of positions) if (n < branch.length && (deep || branch[n] !== '/')) positions.add(n + 1);
      continue;
    }
    if (token === '[') {
      const end = pattern.indexOf(']', i);
      if (end < 0 || !/^[a-zA-Z0-9-]+$/.test(pattern.slice(i + 1, end))) return null;
      try { test = new RegExp(pattern.slice(i, end + 1)); } catch { return null; }
      i = end;
    } else if (token === '\\') {
      token = pattern[++i];
      if (!token) return null;
    } else if ('?+{}()'.includes(token)) return null;
    const repeat = pattern[i + 1];
    if (repeat === '+' || repeat === '?') i++;
    const next = repeat === '?' ? new Set(positions) : new Set();
    for (const n of positions) {
      if (n < branch.length && (test ? test.test(branch[n]) : branch[n] === token)) {
        next.add(n + 1);
        if (repeat === '+') positions.add(n + 1);
      }
    }
    positions = next;
  }
  return positions.has(branch.length);
}

function triggers(doc) {
  const on = doc?.on;
  if (typeof on === 'string') return { [on]: null };
  if (Array.isArray(on)) return on.every(v => typeof v === 'string') ? Object.fromEntries(on.map(k => [k, null])) : null;
  return on && typeof on === 'object' ? on : null;
}

function pushStatus(events, branch) {
  if (!events || !Object.keys(events).length) return null;
  if (!Object.hasOwn(events, 'push')) return false;
  const p = events.push;
  if (p === null) return true;
  if (!p || typeof p !== 'object' || Array.isArray(p) ||
      Object.keys(p).some(k => !/^(?:branches|tags|paths)(?:-ignore)?$/.test(k))) return null;
  const include = p.branches, exclude = p['branches-ignore'];
  if (include !== undefined && exclude !== undefined) return null;
  if (include !== undefined || exclude !== undefined) {
    const filters = include ?? exclude;
    if (!branch || !Array.isArray(filters) || !filters.length || filters.length > 256 ||
        !filters.every(s => typeof s === 'string') || filters.every(s => s.startsWith('!'))) return null;
    let hit = false;
    for (const filter of filters) {
      const negative = filter.startsWith('!');
      if (negative && exclude) return null;
      const match = matches(negative ? filter.slice(1) : filter, branch);
      if (match === null) return null;
      if (match) hit = !negative;
    }
    if (exclude ? hit : !hit) return false;
  } else if ('tags' in p || 'tags-ignore' in p) return false;
  return 'paths' in p || 'paths-ignore' in p ? null : true;
}

export function runsOnPushTo(text, branch) {
  return pushStatus(triggers(mapping(text)), branch);
}

const deployment = /deploy|gcloud run|vercel|netlify|wrangler|kubectl|terraform apply|publish|gh release|semantic-release|docker push|aws s3 sync|firebase hosting|pages-build/i;
const hosts = /^(?:vercel\.json|\.vercel\/project\.json|netlify\.toml|wrangler\.(?:toml|jsonc?)|fly\.toml|render\.yaml|firebase\.json|amplify\.yml|\.gitlab-ci\.yml|cloudbuild\.yaml)$/;

// Name what a person has to open by hand. A label on every workflow would say nothing.
const PLAIN_ACTION = /^actions\/(?:checkout|cache|setup-[a-z]+|upload-artifact|download-artifact)@[\w.-]+$/;
const PLAIN_COMMAND = /^(?:echo|true|exit|cd|ls|mkdir|pwd|sleep)$/;
function unseen(step) {
  if (step?.uses !== undefined) {
    if (typeof step.uses !== 'string') return ['an unreadable step'];
    if (PLAIN_ACTION.test(step.uses)) return [];
    return [/^[\w./-]{1,80}(?:@[\w./-]{1,60})?$/.test(step.uses) ? step.uses : 'an action'];
  }
  if (typeof step?.run !== 'string') return ['an unreadable step'];
  // Redirects, substitutions and continued lines can hide a command, so never call them plain.
  if (/[`<>\\]|\$\(/.test(step.run)) return ['a shell script'];
  const names = step.run.split(/\n|&&|\|\|?|;|&/).map(s => s.trim()).filter(s => s && !s.startsWith('#')).map(s => s.split(/\s+/)[0]);
  // The first word only, and only when it looks like a program, so an inline value is never printed.
  return names.filter(n => !PLAIN_COMMAND.test(n)).map(n => /^(?:npm|npx|pnpm|yarn|bun|node|deno|make|just|task|python3?|pip|uv|go|cargo|gradle|mvn|bash|sh|gh|git|docker|ruby|bundle)$/.test(n) ? n : 'a command or script');
}

export function workflowReport(files, read, branch) {
  const rows = new Map();
  for (const f of files.filter(f => /^\.github\/workflows\/[^/]+\.ya?ml$/i.test(f))) {
    const text = read(f), doc = mapping(text ?? '');
    const events = triggers(doc), targets = [], open = new Set();
    let unresolved = !events || !doc?.jobs || typeof doc.jobs !== 'object' || Array.isArray(doc.jobs);
    for (const job of Object.values(doc?.jobs ?? {})) {
      if (!job?.uses && !Array.isArray(job?.steps)) unresolved = true;
      if (job?.uses) {
        if (typeof job.uses === 'string' && /^\.\/\.github\/workflows\/[^/]+\.ya?ml$/.test(job.uses)) targets.push(job.uses.slice(2));
        else open.add('a workflow in another repository');
      }
      for (const step of Array.isArray(job?.steps) ? job.steps : []) {
        for (const item of unseen(step)) open.add(item);
      }
    }
    rows.set(f, { events, targets, unresolved, open: [...open], name: doc?.name, downstream: [], deploy: deployment.test(text || '') });
  }
  // workflow_run points backwards to one or more named workflows.
  const byName = new Map();
  for (const row of rows.values()) {
    if (typeof row.name !== 'string') continue;
    if (!byName.has(row.name)) byName.set(row.name, []);
    byName.get(row.name).push(row);
  }
  for (const [f, row] of rows) {
    if (!row.events || !Object.hasOwn(row.events, 'workflow_run')) continue;
    const sources = row.events.workflow_run?.workflows;
    if (!Array.isArray(sources) || !sources.length) { row.unresolved = true; continue; }
    for (const source of sources) {
      const matches = byName.get(source) || [];
      if (matches.length !== 1) row.unresolved = true;
      for (const parent of matches) parent.downstream.push(f);
    }
  }
  // Propagate possible deployment across local calls, including chains and cycles.
  const ships = new Set([...rows].filter(([, r]) => r.deploy).map(([f]) => f));
  let before;
  do {
    before = ships.size;
    for (const [f, row] of rows) if ([...row.targets, ...row.downstream].some(t => ships.has(t))) ships.add(f);
  } while (ships.size > before);

  const lines = ['## Workflow candidates (default branch ' + (branch ? branch + ' from local origin/HEAD' : 'unknown') + ')',
    '', 'Static evidence only. Check job conditions, scripts, actions, remote settings and external hosting before assuming a push is safe.'];
  for (const [f, row] of rows) {
    const { events, targets, unresolved, open, deploy } = row;
    const names = Object.keys(events || {});
    const auto = names.some(n => !['workflow_dispatch', 'workflow_call', 'repository_dispatch'].includes(n));
    const status = pushStatus(events, branch);
    const details = [
      deploy && 'mentions a deploy tool',
      names.map(n => /^[a-z_]+$/.test(n) ? n : 'unknown').join(', ') || 'unknown trigger',
      auto && 'possible automatic run',
      'default push ' + (status === null ? 'unknown' : status ? 'eligible' : 'excluded'),
      events?.push && ('tags' in Object(events.push) || 'tags-ignore' in Object(events.push)) && 'tag filters',
      targets.length && 'calls ' + targets.join(', '),
      row.downstream.length && 'can trigger ' + row.downstream.join(', '),
      [...targets, ...row.downstream].some(t => ships.has(t)) && 'possible indirect deployment',
      events?.workflow_run && 'indirect run after another workflow',
      (unresolved || targets.some(t => !rows.has(t))) && 'unresolved workflow details',
      open.length && 'unresolved, open by hand: ' + open.slice(0, 5).join(', ') + (open.length > 5 ? ' and ' + (open.length - 5) + ' more' : ''),
    ];
    lines.push(`- \`${f}\`: ${details.filter(Boolean).join(' · ')}`);
  }
  if (!rows.size) lines.push('No workflow files found in this scan.');
  for (const file of files.filter(f => hosts.test(f))) lines.push('- ' + file + ' may enable automatic deployment, unverified');
  lines.push('External integrations and branch protections are unverified.');
  return lines;
}
