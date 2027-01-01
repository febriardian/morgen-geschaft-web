import * as fs from 'node:fs/promises';
import path from 'node:path';

export async function statMaybe(target) {
  try { return await fs.lstat(target); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

// Inspect every existing component, including Windows junctions (reported as links).
export async function assertSafePath(target) {
  const absolute = path.resolve(target);
  const root = path.parse(absolute).root;
  let current = root;
  const parts = absolute.slice(root.length).split(path.sep).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    current = path.join(current, parts[i]);
    const stat = await statMaybe(current);
    if (!stat) continue;
    if (stat.isSymbolicLink()) throw new Error(`Link/junction ditolak: ${current}`);
    if (!stat.isDirectory() && (i < parts.length - 1 || !stat.isFile())) {
      throw new Error(`Tipe filesystem tidak aman: ${current}`);
    }
  }
  return absolute;
}

export function inside(root, relative) {
  if (!relative || path.isAbsolute(relative) || relative.includes('\\') || relative.includes(':')) {
    throw new Error(`Path relatif tidak valid: ${relative}`);
  }
  const parts = relative.split('/');
  if (parts.some(p => !p || p === '.' || p === '..')) throw new Error(`Path traversal ditolak: ${relative}`);
  const target = path.resolve(root, ...parts);
  const rel = path.relative(path.resolve(root), target);
  if (!rel || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) throw new Error('Path keluar root');
  return target;
}

export async function readTree(root, prefix = '') {
  await assertSafePath(root);
  const files = new Map();
  for (const entry of await fs.readdir(root, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const absolute = path.join(root, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Link pada template ditolak: ${absolute}`);
    if (entry.isDirectory()) {
      for (const [key, value] of await readTree(absolute, relative)) files.set(key, value);
    } else if (entry.isFile()) files.set(relative, await fs.readFile(absolute, 'utf8'));
    else throw new Error(`File template tidak reguler: ${absolute}`);
  }
  return files;
}

export async function planFiles(root, files) {
  await assertSafePath(root);
  const rootStat = await statMaybe(root);
  if (rootStat && !rootStat.isDirectory()) throw new Error('Target harus direktori');
  const plan = [];
  for (const [relative, content] of files) {
    const target = inside(root, relative);
    await assertSafePath(target);
    const stat = await statMaybe(target);
    if (stat && !stat.isFile()) throw new Error(`Target bukan file reguler: ${target}`);
    const status = stat ? ((await fs.readFile(target, 'utf8')) === content ? 'unchanged' : 'conflict') : 'create';
    plan.push({ relative, target, content, status });
  }
  return plan;
}

export async function applyFiles(plan) {
  const result = [];
  // Complete preflight before writing anything. Exclusive open still protects collisions after planning.
  for (const item of plan) await assertSafePath(item.target);
  for (const item of plan) {
    let status = item.status;
    if (status === 'create') {
      await assertSafePath(path.dirname(item.target));
      await fs.mkdir(path.dirname(item.target), { recursive: true });
      await assertSafePath(item.target);
      try { await fs.writeFile(item.target, item.content, { flag: 'wx', mode: 0o600 }); status = 'created'; }
      catch (error) { if (error.code === 'EEXIST') status = 'conflict'; else throw error; }
    }
    result.push({ path: item.target, status });
  }
  return result;
}
