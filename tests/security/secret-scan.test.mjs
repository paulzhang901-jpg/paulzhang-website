import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { findingsInText, scanTrackedFiles } from "./secret-scan.mjs";

test("secret patterns detect representative credentials", () => {
  assert.deepEqual(findingsInText("safe fixture"), []);
  assert.ok(findingsInText("-----BEGIN " + "PRIVATE KEY-----").includes("private key"));
  assert.ok(findingsInText("gh" + "p_abcdefghijklmnopqrstuvwxyz").includes("GitHub token"));
  assert.ok(findingsInText("AKIA" + "ABCDEFGHIJKLMNOP").includes("AWS access key"));
});

test("tracked repository files contain no high-confidence secrets", () => {
  assert.deepEqual(scanTrackedFiles(), []);
});

test("the scanner reaches the end of a tracked file list over 2 MiB", (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "tracked-secret-list-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  git("init", "-q");
  const prefix = Array.from({ length: 6 }, (_, i) => String(i).repeat(110)).join("/");
  fs.mkdirSync(path.join(cwd, prefix), { recursive: true });
  for (let i = 0; i < 3200; i++) {
    fs.writeFileSync(path.join(cwd, prefix, String(i).padStart(4, "0")), "fixture");
  }
  fs.writeFileSync(path.join(cwd, "zz-last.txt"), "-----BEGIN " + "PRIVATE KEY-----");
  git("add", ".");
  assert.ok(Buffer.byteLength(git("ls-files", "-z")) > 2 * 1024 * 1024);
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("./secret-scan.mjs", import.meta.url))], {
    cwd, encoding: "utf8",
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /zz-last\.txt: private key/);
});
