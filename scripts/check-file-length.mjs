import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const MAX_FILE_LINES = 500;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_EXTENSION = /\.(?:[cm]?js|jsx|ts|tsx|css|scss|html|ps1|sh|rules)$/i;
const GENERATED_PATH =
  /^(?:\.pdk(?:-artifacts)?\/|backend\/public\/)|(?:^|\/)(?:node_modules|dist|coverage)\//;

export function countLines(source) {
  if (!source) return 0;
  return source.split(/\r\n|\n|\r/).length - (/[\r\n]$/.test(source) ? 1 : 0);
}

export function isSourceFile(file) {
  const normalized = file.replaceAll("\\", "/");
  return SOURCE_EXTENSION.test(normalized) && !GENERATED_PATH.test(normalized);
}

export function inspectSourceFiles(root, files) {
  return [...new Set(files)]
    .filter(isSourceFile)
    .filter((file) => {
      const absolute = path.join(root, file);
      return fs.existsSync(absolute) && fs.lstatSync(absolute).isFile();
    })
    .map((file) => ({ file, lines: countLines(fs.readFileSync(path.join(root, file), "utf8")) }))
    .sort((a, b) => b.lines - a.lines || a.file.localeCompare(b.file));
}

export function checkProjectLines(root = ROOT) {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: root, encoding: "utf8" }
  )
    .split("\0")
    .filter(Boolean);
  const inspected = inspectSourceFiles(root, files);
  const oversized = inspected.filter(({ lines }) => lines > MAX_FILE_LINES);
  if (oversized.length) {
    for (const { file, lines } of oversized) console.error(file + ": " + lines + " baris");
    console.error(oversized.length + " file melebihi batas " + MAX_FILE_LINES + " baris.");
  } else {
    console.log(
      inspected.length + " file kode/style diperiksa; semuanya <= " + MAX_FILE_LINES + " baris."
    );
  }
  return oversized.length === 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = checkProjectLines() ? 0 : 1;
  } catch (error) {
    console.error("Pemeriksaan panjang file gagal: " + error.message);
    process.exitCode = 1;
  }
}
