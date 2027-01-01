import * as fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { assertSafePath, statMaybe } from './fs-safe.mjs';

const BUCKETS = ['reports', 'browser', 'cache', 'logs', 'tmp'];
const RUN_ID = /^\d{13}-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PROTECTED = /^(?:\.git|\.env|node_modules|vendor|\.venv|venv|data|datasets?|fixtures?|config|configuration|settings|databases?)(?:\..*)?$|(?:^|[.-])config(?:[.-]|$)|\.(?:db|sqlite\d?|sql|parquet|pkl|pickle|h5|hdf5|pt|pth|onnx|pem|key|toml|ini)$/i;
const json = value => JSON.stringify(value, null, 2) + '\n';

async function readJson(file) {
  await assertSafePath(file);
  const stat = await fs.lstat(file);
  if (!stat.isFile() || stat.nlink !== 1) throw new Error(`Metadata tidak aman: ${file}`);
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

async function writeExistingJson(file, value) {
  await assertSafePath(file);
  const handle = await fs.open(file, 'r+');
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.nlink !== 1) throw new Error('Metadata bukan file reguler tunggal');
    const text = json(value);
    await handle.writeFile(text);
    await handle.truncate(Buffer.byteLength(text));
  } finally { await handle.close(); }
}

export async function loadConfig(project) {
  project = path.resolve(project);
  await assertSafePath(project);
  const config = await readJson(path.join(project, '.pdk/artifacts.json'));
  const keys = ['schemaVersion', 'preset', 'buckets', 'retentionDays', 'keepLatestReports', 'targetBytes'];
  if (Object.keys(config).some(key => !keys.includes(key)) || config.schemaVersion !== 1 ||
      !Array.isArray(config.buckets) || !config.buckets.length || new Set(config.buckets).size !== config.buckets.length ||
      config.buckets.some(b => !BUCKETS.includes(b)) ||
      !Number.isInteger(config.retentionDays) || config.retentionDays < 1 || config.retentionDays > 365 ||
      !Number.isInteger(config.keepLatestReports) || config.keepLatestReports < 1 || config.keepLatestReports > 3 ||
      !Number.isSafeInteger(config.targetBytes) || config.targetBytes < 1) throw new Error('Konfigurasi artefak tidak valid');
  return { project, root: path.join(project, '.pdk-artifacts'), config };
}

function alive(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) throw new Error('PID lease tidak valid');
  try { process.kill(pid, 0); return true; }
  catch (error) { if (error.code === 'ESRCH') return false; throw new Error(`Status proses tidak pasti: ${error.code}`); }
}

async function rootCheck(context) {
  await assertSafePath(context.root);
  const stat = await statMaybe(context.root);
  if (!stat) return false;
  if (!stat.isDirectory()) throw new Error('Root artefak bukan direktori');
  const marker = await readJson(path.join(context.root, '.pdk-root.json'));
  if (marker.schemaVersion !== 1 || marker.owner !== 'pdk') throw new Error('Root bukan milik PDK');
  return true;
}

async function ensureRoot(context) {
  if (await statMaybe(context.root)) { await rootCheck(context); return; }
  await assertSafePath(context.root);
  await fs.mkdir(context.root); // No recursive creation across unverified ancestors.
  await fs.writeFile(path.join(context.root, '.pdk-root.json'), json({ schemaVersion: 1, owner: 'pdk' }), { flag: 'wx', mode: 0o600 });
}

async function locked(context, action) {
  const lock = path.join(context.root, '.operation.lock');
  await assertSafePath(lock);
  let handle;
  try { handle = await fs.open(lock, 'wx', 0o600); }
  catch (error) { if (error.code === 'EEXIST') throw new Error('Operasi artefak lain/lock tertinggal; hentikan dan periksa pemilik lock'); throw error; }
  try {
    await handle.writeFile(json({ pid: process.pid, createdAt: Date.now() }));
    return await action();
  } finally {
    const identity = await handle.stat();
    await handle.close();
    await assertSafePath(lock);
    const current = await fs.lstat(lock);
    if (current.dev !== identity.dev || current.ino !== identity.ino) throw new Error('Identitas lock berubah; dihentikan');
    await fs.unlink(lock);
  }
}

async function inspectTree(root, relative = '') {
  const absolute = relative ? path.join(root, relative) : root;
  await assertSafePath(absolute);
  const stat = await fs.lstat(absolute);
  if (stat.isFile()) {
    if (stat.nlink !== 1) throw new Error(`Hardlink ditolak: ${absolute}`);
    return [{ relative, stat, type: 'file' }];
  }
  if (!stat.isDirectory()) throw new Error(`Tipe artefak ditolak: ${absolute}`);
  const entries = [{ relative, stat, type: 'dir' }];
  for (const name of await fs.readdir(absolute)) {
    if (PROTECTED.test(name)) throw new Error(`Data terlindungi di direktori run: ${name}; cleanup dihentikan`);
    entries.push(...await inspectTree(root, relative ? path.join(relative, name) : name));
  }
  return entries;
}

async function scan(context, { ownLock = false, recovering = false } = {}) {
  if (!await rootCheck(context)) return [];
  const runs = [];
  for (const name of await fs.readdir(context.root)) {
    if (name === '.pdk-root.json' || (name === '.operation.lock' && ownLock)) continue;
    if (name === '.operation.lock') throw new Error('Lock operasi ditemukan; cleanup dihentikan');
    if (!context.config.buckets.includes(name)) throw new Error(`Entry di luar allowlist: ${name}`);
    const bucket = path.join(context.root, name);
    await assertSafePath(bucket);
    if (!(await fs.lstat(bucket)).isDirectory()) throw new Error('Bucket bukan direktori');
    for (const id of await fs.readdir(bucket)) {
      if (!RUN_ID.test(id)) throw new Error(`Run tidak dikenal: ${id}`);
      const dir = path.join(bucket, id);
      await assertSafePath(dir);
      const marker = await readJson(path.join(dir, '.pdk-run.json'));
      if (marker.schemaVersion !== 1 || marker.owner !== 'pdk' || marker.id !== id || marker.bucket !== name ||
          !Number.isSafeInteger(marker.startedAt) || marker.startedAt <= 0 || !Number.isSafeInteger(marker.pid) || marker.pid <= 0 ||
          !['none', 'starting', 'running', 'finished'].includes(marker.childStatus) ||
          (['running', 'finished'].includes(marker.childStatus) ? !Number.isSafeInteger(marker.childPid) || marker.childPid <= 0 : marker.childPid !== null) ||
          !['active', 'complete'].includes(marker.state)) throw new Error(`Marker run tidak valid: ${id}`);
      if (marker.state === 'active' && !recovering) {
        const running = alive(marker.pid);
        throw new Error(`Run ${id} ${running ? 'aktif' : 'terputus; lakukan recover eksplisit'}; cleanup dihentikan`);
      }
      if (marker.state === 'complete' && (!Number.isSafeInteger(marker.completedAt) || marker.completedAt < marker.startedAt || !['none', 'finished'].includes(marker.childStatus))) throw new Error('Completion tidak valid');
      const tree = await inspectTree(dir);
      runs.push({ id, bucket: name, dir, marker, tree, bytes: tree.filter(i => i.type === 'file').reduce((sum, i) => sum + i.stat.size, 0) });
    }
  }
  return runs;
}

function candidates(runs, config, now) {
  const ordered = [...runs].sort((a, b) => b.marker.completedAt - a.marker.completedAt || b.id.localeCompare(a.id));
  const chosen = new Set();
  let reports = 0;
  for (const run of ordered) {
    if (run.marker.completedAt > now) throw new Error('Jam run berada di masa depan; cleanup dihentikan');
    const expired = now - run.marker.completedAt >= config.retentionDays * 86400000;
    const surplus = run.bucket === 'reports' && ++reports > config.keepLatestReports;
    if (expired || surplus) chosen.add(run);
  }
  let remaining = ordered.reduce((s, r) => s + r.bytes, 0) - [...chosen].reduce((s, r) => s + r.bytes, 0);
  for (const run of [...ordered].reverse()) {
    if (remaining <= config.targetBytes) break;
    if (!chosen.has(run)) { chosen.add(run); remaining -= run.bytes; }
  }
  return { chosen: [...chosen], totalBytes: ordered.reduce((s, r) => s + r.bytes, 0), remainingBytes: remaining };
}

function sameTree(before, after) {
  if (before.length !== after.length) return false;
  const current = new Map(after.map(entry => [entry.relative, entry]));
  return before.every(a => {
    const b = current.get(a.relative);
    return b && a.type === b.type && a.stat.dev === b.stat.dev && a.stat.ino === b.stat.ino &&
      a.stat.size === b.stat.size && a.stat.mtimeMs === b.stat.mtimeMs && a.stat.ctimeMs === b.stat.ctimeMs;
  });
}

async function removeRun(run) {
  // No recursive rm: inspect again, then unlink individual regular files and empty directories.
  const tree = await inspectTree(run.dir);
  if (!sameTree(run.tree, tree)) throw new Error(`Run berubah selama cleanup: ${run.id}`);
  const marker = await readJson(path.join(run.dir, '.pdk-run.json'));
  if (JSON.stringify(marker) !== JSON.stringify(run.marker) || marker.state !== 'complete') throw new Error('Lease/marker berubah');
  for (const item of tree.filter(i => i.type === 'file').sort((a, b) => Number(a.relative === '.pdk-run.json') - Number(b.relative === '.pdk-run.json'))) {
    const file = path.join(run.dir, item.relative);
    await assertSafePath(file);
    const current = await fs.lstat(file);
    if (!current.isFile() || current.nlink !== 1 || current.ino !== item.stat.ino || current.dev !== item.stat.dev || current.size !== item.stat.size || current.mtimeMs !== item.stat.mtimeMs) throw new Error('Identitas file berubah');
    await fs.unlink(file);
  }
  for (const item of tree.filter(i => i.type === 'dir').sort((a, b) => b.relative.length - a.relative.length)) {
    const dir = path.join(run.dir, item.relative);
    await assertSafePath(dir);
    const current = await fs.lstat(dir);
    if (current.ino !== item.stat.ino || current.dev !== item.stat.dev) throw new Error('Identitas direktori berubah');
    await fs.rmdir(dir);
  }
}

async function checkDeletePermissions(runs) {
  for (const run of runs) {
    for (const item of run.tree) {
      if (typeof process.getuid === 'function' && item.stat.uid !== process.getuid()) throw new Error('Ownership filesystem tidak cocok; cleanup dihentikan');
      if (item.type === 'dir') await fs.access(path.join(run.dir, item.relative), constants.R_OK | constants.W_OK | constants.X_OK);
      else await fs.access(path.join(run.dir, item.relative), constants.R_OK | constants.W_OK);
    }
    await fs.access(path.dirname(run.dir), constants.W_OK | constants.X_OK);
  }
}

export async function cleanup(project, { apply = false, now = Date.now() } = {}) {
  const context = await loadConfig(project);
  const perform = async ownLock => {
    const runs = await scan(context, { ownLock });
    const plan = candidates(runs, context.config, now);
    // All runs, including protected data and active leases, were checked before any deletion.
    if (apply) {
      await checkDeletePermissions(plan.chosen);
      for (const run of plan.chosen) await removeRun(run);
    }
    return { dryRun: !apply, totalBytes: plan.totalBytes, remainingBytes: plan.remainingBytes, targetBytes: context.config.targetBytes, runs: plan.chosen.map(r => ({ id: r.id, bucket: r.bucket, bytes: r.bytes, status: apply ? 'deleted' : 'would-delete' })) };
  };
  if (!await rootCheck(context)) return perform(false);
  return apply ? locked(context, () => perform(true)) : perform(false);
}

export async function beginRun(project, bucket) {
  const context = await loadConfig(project);
  if (!context.config.buckets.includes(bucket)) throw new Error('Bucket di luar allowlist project');
  await ensureRoot(context);
  return locked(context, async () => {
    await scan(context, { ownLock: true });
    const startedAt = Date.now();
    const id = `${startedAt}-${randomUUID()}`;
    const bucketDir = path.join(context.root, bucket);
    await assertSafePath(bucketDir);
    await fs.mkdir(bucketDir, { recursive: true });
    const dir = path.join(bucketDir, id);
    await fs.mkdir(dir);
    const marker = { schemaVersion: 1, owner: 'pdk', id, bucket, state: 'active', pid: process.pid, startedAt, childStatus: 'none', childPid: null };
    await fs.writeFile(path.join(dir, '.pdk-run.json'), json(marker), { flag: 'wx', mode: 0o600 });
    return { ...context, id, dir, marker };
  });
}

export async function finishRun(run) {
  return locked(run, async () => {
    const markerPath = path.join(run.dir, '.pdk-run.json');
    const marker = await readJson(markerPath);
    if (JSON.stringify(marker) !== JSON.stringify(run.marker) || marker.pid !== process.pid) throw new Error('Run bukan milik proses ini');
    if (marker.childStatus === 'starting') throw new Error('Status peluncuran child tidak pasti');
    await writeExistingJson(markerPath, { ...marker, state: 'complete', childStatus: marker.childStatus === 'running' ? 'finished' : marker.childStatus, completedAt: Date.now() });
  });
}

async function updateChild(run, childStatus, childPid = null) {
  return locked(run, async () => {
    const file = path.join(run.dir, '.pdk-run.json');
    const current = await readJson(file);
    if (JSON.stringify(current) !== JSON.stringify(run.marker) || current.state !== 'active') throw new Error('Lease child berubah');
    const marker = { ...current, childStatus, childPid };
    await writeExistingJson(file, marker);
    run.marker = marker;
  });
}

export async function recoverRun(project, id, { apply = false } = {}) {
  if (!RUN_ID.test(id ?? '')) throw new Error('Run ID tidak valid');
  const context = await loadConfig(project);
  if (!await rootCheck(context)) throw new Error('Root artefak tidak ada');
  const perform = async ownLock => {
    const runs = await scan(context, { ownLock, recovering: true });
    const run = runs.find(r => r.id === id);
    if (!run || run.marker.state !== 'active') throw new Error('Run aktif tidak ditemukan');
    if (alive(run.marker.pid)) throw new Error('Pemilik lease masih aktif; recovery ditolak');
    if (run.marker.childStatus === 'starting') throw new Error('Status peluncuran child tidak pasti; recovery otomatis ditolak, perlu inspeksi manual');
    if (run.marker.childStatus === 'running' && alive(run.marker.childPid)) throw new Error('Child process masih aktif; recovery ditolak');
    if (apply) await writeExistingJson(path.join(run.dir, '.pdk-run.json'), { ...run.marker, state: 'complete', childStatus: run.marker.childStatus === 'running' ? 'finished' : run.marker.childStatus, completedAt: Date.now(), recovered: true });
    return { id, status: apply ? 'recovered' : 'would-recover' };
  };
  return apply ? locked(context, () => perform(true)) : perform(false);
}

export async function runCommand(project, bucket, command, args = []) {
  if (!command) throw new Error('Command diperlukan setelah --');
  // Windows .cmd/.bat require a shell; avoid implicit shell interpretation of caller input.
  if (process.platform === 'win32' && /\.(cmd|bat)$/i.test(command)) throw new Error('Gunakan executable node/python/php langsung, bukan .cmd/.bat');
  const before = await cleanup(project);
  console.log(JSON.stringify({ phase: 'before-test', cleanup: before }));
  await cleanup(project, { apply: true });
  const run = await beginRun(project, bucket);
  let child;
  let interrupted = false;
  const onSignal = () => { interrupted = true; if (child) child.kill('SIGTERM'); };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);
  try {
    // Persist uncertainty before spawn; a crash in the spawn/registration gap must never authorize cleanup.
    await updateChild(run, 'starting');
    if (interrupted) throw new Error('Run dihentikan sebelum child diluncurkan; lease dipertahankan');
    const closed = new Promise(resolve => {
      child = spawn(command, args, { cwd: run.project, shell: false, stdio: 'inherit', env: {
        ...process.env, PDK_ARTIFACT_DIR: run.dir, TMPDIR: run.dir, TMP: run.dir, TEMP: run.dir,
        XDG_CACHE_HOME: run.dir, PYTHONPYCACHEPREFIX: path.join(run.dir, 'pycache')
      } });
      child.once('error', error => resolve({ error }));
      child.once('close', (exitCode, signal) => resolve({ code: signal ? 1 : exitCode ?? 1 }));
    });
    if (child.pid) await updateChild(run, 'running', child.pid);
    const outcome = await closed;
    if (outcome.error) {
      if (!child.pid) await updateChild(run, 'none');
      throw outcome.error;
    }
    if (interrupted) throw new Error('Run dihentikan; lease dipertahankan sampai seluruh child diverifikasi berhenti');
    // Project adapter: cleanup diagnostics must never replace the test result.
    // A failed finish keeps its lease; a blocked cleanup keeps its evidence.
    try {
      await finishRun(run);
      const after = await cleanup(project);
      console.log(JSON.stringify({ phase: 'after-test', cleanup: after }));
      await cleanup(project, { apply: true });
    } catch (error) {
      console.error(`PDK post-test cleanup: ${error.message}`);
      return { code: outcome.code, id: run.id, directory: run.dir, cleanupError: error.message };
    }
    return { code: outcome.code, id: run.id, directory: run.dir };
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
  }
}
