import assert from "node:assert/strict";
import test from "node:test";
import { countLines, isSourceFile, MAX_FILE_LINES } from "../check-file-length.mjs";

test("line limit counts empty files and a final newline correctly", () => {
  assert.equal(countLines(""), 0);
  assert.equal(countLines("const value = 1;"), 1);
  assert.equal(countLines("const value = 1;\n"), 1);
  assert.equal(countLines("\n"), 1);
});

test("500 lines pass and 501 lines fail for LF, CRLF and CR", () => {
  for (const newline of ["\n", "\r\n", "\r"]) {
    for (const trailing of ["", newline]) {
      const atLimit = Array(MAX_FILE_LINES).fill("source").join(newline) + trailing;
      const overLimit =
        Array(MAX_FILE_LINES + 1)
          .fill("source")
          .join(newline) + trailing;
      assert.equal(countLines(atLimit), MAX_FILE_LINES);
      assert.ok(countLines(overLimit) > MAX_FILE_LINES);
    }
  }
});

test("source selection excludes generated and managed code", () => {
  for (const file of [
    "frontend/src/App.jsx",
    "backend/src/server.js",
    "scripts/check.mjs",
    "firebase/firestore.rules",
    "scripts/local.ps1",
    "frontend\\src\\index.css",
  ])
    assert.equal(isSourceFile(file), true, file);
  for (const file of [
    "README.md",
    "package-lock.json",
    ".pdk/runtime/artifacts.mjs",
    ".pdk-artifacts/tmp/run/output.js",
    "frontend/dist/assets/app.js",
    "backend/public/assets/app.js",
    "node_modules/library/index.js",
    "frontend/coverage/report.html",
  ])
    assert.equal(isSourceFile(file), false, file);
});
