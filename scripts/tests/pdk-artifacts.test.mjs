import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { beginRun, cleanup, finishRun } from "../../.pdk/runtime/artifacts.mjs";

const cli = fileURLToPath(new URL("../../.pdk/artifacts.mjs", import.meta.url));
const future = () => Date.now() + 8 * 86400000;

async function fixture(options = {}) {
  const project = await fs.mkdtemp(path.join(os.tmpdir(), "morgen-pdk-check-"));
  await fs.mkdir(path.join(project, ".pdk"));
  await fs.writeFile(
    path.join(project, ".pdk/artifacts.json"),
    JSON.stringify({
      schemaVersion: 1,
      preset: "react",
      buckets: ["reports", "tmp"],
      retentionDays: 7,
      keepLatestReports: 3,
      targetBytes: 524288000,
      ...options,
    })
  );
  return project;
}

// Dispose only this synthetic project's marked runs through the real runtime.
// Unexpected files/links stop teardown rather than widening deletion scope.
async function dispose(project) {
  const root = path.join(project, ".pdk-artifacts");
  try {
    await fs.access(root);
    await cleanup(project, { now: future() });
    await cleanup(project, { apply: true, now: future() });
    for (const bucket of await fs.readdir(root)) {
      if (bucket === ".pdk-root.json") await fs.unlink(path.join(root, bucket));
      else await fs.rmdir(path.join(root, bucket));
    }
    await fs.rmdir(root);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await fs.unlink(path.join(project, ".pdk/artifacts.json"));
  await fs.rmdir(path.join(project, ".pdk"));
  await fs.rmdir(project);
}

test("dry-run preserves runs; retention keeps at most three reports and expires them after seven days", async () => {
  const project = await fixture();
  try {
    for (let index = 0; index < 4; index++) {
      const run = await beginRun(project, "reports");
      await fs.writeFile(path.join(run.dir, "report.txt"), "synthetic report");
      await finishRun(run);
    }
    const plan = await cleanup(project);
    assert.equal(plan.dryRun, true);
    assert.equal(plan.runs.length, 1);
    assert.equal((await fs.readdir(path.join(project, ".pdk-artifacts/reports"))).length, 4);
    await cleanup(project, { apply: true });
    assert.equal((await fs.readdir(path.join(project, ".pdk-artifacts/reports"))).length, 3);
    const expired = await cleanup(project, { now: future() });
    assert.equal(expired.runs.length, 3);
  } finally {
    await dispose(project);
  }
});

test("storage budget can remove even the latest completed report", async () => {
  const project = await fixture({ targetBytes: 1 });
  try {
    const run = await beginRun(project, "reports");
    await finishRun(run);
    const plan = await cleanup(project);
    assert.equal(plan.runs.length, 1);
    assert.equal(plan.remainingBytes, 0);
    await cleanup(project, { apply: true });
  } finally {
    await dispose(project);
  }
});

test("active leases block cleanup and traversal buckets are rejected", async () => {
  const project = await fixture();
  try {
    await assert.rejects(beginRun(project, "../outside"), /allowlist/);
    const run = await beginRun(project, "reports");
    try {
      await assert.rejects(cleanup(project, { apply: true }), /aktif/);
    } finally {
      await finishRun(run);
    }
  } finally {
    await dispose(project);
  }
});

test("protected files stop the entire cleanup before any report is deleted", async () => {
  const project = await fixture({ targetBytes: 1 });
  let protectedFile;
  try {
    const run = await beginRun(project, "reports");
    protectedFile = path.join(run.dir, "synthetic.key");
    await fs.writeFile(protectedFile, "synthetic sentinel, not a real key");
    await fs.writeFile(path.join(run.dir, "report.txt"), "keep until review");
    await finishRun(run);
    await assert.rejects(cleanup(project, { apply: true }), /terlindungi/);
    assert.equal(await fs.readFile(path.join(run.dir, "report.txt"), "utf8"), "keep until review");
  } finally {
    if (protectedFile) await fs.unlink(protectedFile);
    await dispose(project);
  }
});

test("hardlinks and junctions cannot widen managed cleanup", async () => {
  const project = await fixture();
  let hardlink, junction;
  try {
    const run = await beginRun(project, "reports");
    const source = path.join(run.dir, "synthetic.txt");
    await fs.writeFile(source, "synthetic");
    await finishRun(run);
    hardlink = path.join(run.dir, "linked.txt");
    await fs.link(source, hardlink);
    await assert.rejects(cleanup(project), /Hardlink/);
    await fs.unlink(hardlink);
    hardlink = null;
    junction = path.join(run.dir, "outside-link");
    await fs.symlink(
      path.join(project, ".pdk"),
      junction,
      process.platform === "win32" ? "junction" : "dir"
    );
    await assert.rejects(cleanup(project), /Link\/junction/);
  } finally {
    if (hardlink) await fs.unlink(hardlink);
    if (junction) await fs.unlink(junction);
    await dispose(project);
  }
});

for (const code of [0, 7]) {
  test(`post-test cleanup failure preserves child exit code ${code}`, async () => {
    const project = await fixture();
    let protectedFile;
    try {
      const child = spawnSync(
        process.execPath,
        [
          cli,
          "run",
          "reports",
          "--",
          process.execPath,
          "-e",
          `require('node:fs').writeFileSync(require('node:path').join(process.env.PDK_ARTIFACT_DIR,'synthetic.key'),'synthetic sentinel');process.exit(${code});`,
        ],
        { cwd: project, shell: false, encoding: "utf8" }
      );
      const [id] = await fs.readdir(path.join(project, ".pdk-artifacts/reports"));
      protectedFile = path.join(project, ".pdk-artifacts/reports", id, "synthetic.key");
      assert.equal(child.status, code, child.stderr);
      assert.match(child.stderr, /PDK post-test cleanup/);
      assert.match(child.stdout, /cleanupError/);
      await assert.rejects(cleanup(project), /terlindungi/);
    } finally {
      if (protectedFile) await fs.unlink(protectedFile);
      await dispose(project);
    }
  });
}
