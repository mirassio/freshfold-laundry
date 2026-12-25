// Dependency audit gate for CI (zero dependencies). Runs `npm audit --json` and fails when:
//  - an advisory of moderate severity or higher is not in security/audit-allowlist.json,
//  - an allowlisted advisory is reached through a direct dependency the entry doesn't name, or
//  - an allowlist entry is past its review date.
// Each exception is a documented risk decision, not a silencer: it names the advisory, the only
// direct dependency allowed to pull it in, the reason it can't affect visitors, and a review date.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const SEVERITY = ['info', 'low', 'moderate', 'high', 'critical'];
const THRESHOLD = SEVERITY.indexOf('moderate');
const allowlist = JSON.parse(readFileSync(new URL('../security/audit-allowlist.json', import.meta.url), 'utf8')).advisories;

let raw;
try {
  // Run via `npm run audit`: call npm's own CLI with node directly (no shell, works on Windows too).
  const npmCli = process.env.npm_execpath;
  if (!npmCli) throw new Error('Run this with: npm run audit');
  raw = execFileSync(process.execPath, [npmCli, 'audit', '--json'], { encoding: 'utf8', maxBuffer: 32 << 20 });
} catch (e) {
  if (!e.stdout) throw e;
  raw = e.stdout; // npm audit exits non-zero when it finds anything
}
const { vulnerabilities = {} } = JSON.parse(raw);

// Which direct dependencies lead to each package (walking the "via" chain from every direct one).
const rootsOf = {};
for (const [name, v] of Object.entries(vulnerabilities)) {
  if (!v.isDirect) continue;
  const seen = new Set();
  const walk = (pkg) => {
    if (seen.has(pkg)) return;
    seen.add(pkg);
    (rootsOf[pkg] ||= new Set()).add(name);
    for (const via of vulnerabilities[pkg]?.via || []) if (typeof via === 'string') walk(via);
  };
  walk(name);
}

const today = new Date().toISOString().slice(0, 10);
const problems = [];
const found = new Set();
for (const [name, v] of Object.entries(vulnerabilities)) {
  for (const adv of v.via) {
    if (typeof adv !== 'object' || SEVERITY.indexOf(adv.severity) < THRESHOLD) continue;
    const id = adv.url.split('/').pop();
    found.add(id);
    const entry = allowlist.find((a) => a.id === id && a.package === name);
    const roots = [...(rootsOf[name] || [name])];
    if (!entry) problems.push(`${adv.severity} ${id} in ${name} (via ${roots.join(', ')}): ${adv.title}`);
    else if (roots.some((r) => !entry.via.includes(r))) problems.push(`${id} in ${name} is now also reached via ${roots.join(', ')}; the allowlist only covers ${entry.via.join(', ')}`);
    else if (entry.reviewBy < today) problems.push(`${id} allowlist entry expired on ${entry.reviewBy}: re-check whether a fix exists`);
  }
}

const stale = allowlist.filter((a) => !found.has(a.id)).map((a) => a.id);
if (stale.length) console.log(`Fixed upstream, remove from the allowlist: ${stale.join(', ')}`);
if (problems.length) {
  console.error(`Dependency audit failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Dependency audit passed (${found.size} known advisories, all allowlisted with a reason and review date).`);
