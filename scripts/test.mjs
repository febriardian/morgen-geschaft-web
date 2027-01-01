import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { runCommand } from "../.pdk/runtime/artifacts.mjs";
import { assertSafePath } from "../.pdk/runtime/fs-safe.mjs";

const script = fileURLToPath(import.meta.url);
const project = path.resolve(path.dirname(script), "..");
const suites = new Set(["frontend", "backend", "browser", "pdk"]);
const LOG_LIMIT = 4 * 1024 * 1024;

function commandFor(suite, args, artifactDir) {
  if (suite === "frontend" || suite === "browser") {
    const workspace = path.join(project, "frontend");
    const require = createRequire(path.join(workspace, "package.json"));
    const module = suite === "frontend" ? "vitest/package.json" : "@playwright/test/cli";
    let cli;
    try {
      const resolved = require.resolve(module);
      if (suite === "frontend") {
        const manifest = JSON.parse(fs.readFileSync(resolved, "utf8"));
        const executable = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.vitest;
        if (!executable) throw new Error("Vitest CLI is missing from its package manifest.");
        cli = path.resolve(path.dirname(resolved), executable);
      } else {
        cli = resolved;
      }
    } catch {
      throw new Error(
        `${module} belum tersedia; tidak ada dependency/browser yang diinstal otomatis.`
      );
    }
    return { cwd: workspace, args: [cli, suite === "frontend" ? "run" : "test", ...args] };
  }
  const directory = path.join(project, suite === "backend" ? "backend/tests" : "scripts/tests");
  const tests = fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(suite === "backend" ? ".test.js" : ".test.mjs"))
    .sort()
    .map((name) => path.join(directory, name));
  return {
    cwd: project,
    args: [
      "--test",
      "--test-reporter=spec",
      "--test-reporter-destination=stdout",
      "--test-reporter=junit",
      `--test-reporter-destination=${path.join(artifactDir, `${suite}-junit.xml`)}`,
      ...args,
      ...tests,
    ],
  };
}

async function runChild(suite, args) {
  const artifactDir = process.env.PDK_ARTIFACT_DIR;
  if (!artifactDir) throw new Error("Gunakan entrypoint npm test yang terkelola.");
  const relative = path.relative(path.join(project, ".pdk-artifacts"), path.resolve(artifactDir));
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative))
    throw new Error("Output test keluar dari root PDK.");
  await assertSafePath(artifactDir);
  const marker = JSON.parse(fs.readFileSync(path.join(artifactDir, ".pdk-run.json"), "utf8"));
  if (
    marker.owner !== "pdk" ||
    marker.state !== "active" ||
    marker.id !== path.basename(artifactDir)
  )
    throw new Error("Run test tidak memiliki lease PDK aktif.");
  const command = commandFor(suite, args, artifactDir);
  const log = fs.openSync(path.join(artifactDir, "test-output.log"), "wx", 0o600);
  let remaining = LOG_LIMIT;
  let logFailed = false;
  const record = (chunk, output) => {
    output.write(chunk);
    if (logFailed || remaining === 0) return;
    try {
      const bytes = Math.min(chunk.length, remaining);
      fs.writeSync(log, chunk.subarray(0, bytes));
      remaining -= bytes;
      if (!remaining) fs.writeSync(log, "\n[Log truncated at 4 MiB; console output continues.]\n");
    } catch (error) {
      logFailed = true;
      console.error(`Test log: ${error.message}`);
    }
  };
  const child = spawn(process.execPath, command.args, {
    cwd: command.cwd,
    shell: false,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => record(chunk, process.stdout));
  child.stderr.on("data", (chunk) => record(chunk, process.stderr));
  const interrupt = () => child.kill("SIGTERM");
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", interrupt);
  const code = await new Promise((resolve) => {
    child.once("error", (error) => {
      console.error(error.message);
    });
    child.once("close", (status, signal) => resolve(signal ? 1 : (status ?? 1)));
  });
  process.off("SIGINT", interrupt);
  process.off("SIGTERM", interrupt);
  try {
    fs.closeSync(log);
  } catch (error) {
    console.error(`Test log: ${error.message}`);
  }
  return code;
}

try {
  const args = process.argv.slice(2);
  const child = args[0] === "--child";
  if (child) args.shift();
  const suite = args.shift();
  if (!suites.has(suite)) throw new Error("Test suite: frontend, backend, browser atau pdk.");
  if (
    args.some((arg) =>
      ["--watch", "--watchAll", "-w", "--ui", "--debug"].includes(arg.split("=")[0])
    )
  )
    throw new Error(
      "Watch/dev interaktif memakai command native, bukan runner artefak sekali jalan."
    );
  if (child) process.exitCode = await runChild(suite, args);
  else {
    const result = await runCommand(
      project,
      suite === "browser" ? "browser" : "reports",
      process.execPath,
      [script, "--child", suite, ...args]
    );
    console.log(JSON.stringify(result));
    process.exitCode = result.code;
  }
} catch (error) {
  console.error(`Managed test: ${error.message}`);
  process.exitCode = 1;
}
