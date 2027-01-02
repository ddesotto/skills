#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";

const checks = [
  ["scripts/check-hygiene.mjs"],
  ["node_modules/.bin/oxlint", "--quiet"],
];

const path = JSON.parse(readFileSync(0, "utf8")).tool_input?.file_path;
if (!path || !existsSync(path) || !/\.[cm]?[jt]sx?$/.test(path)) process.exit(0);

const file = realpathSync(path);
let root;
try {
  root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dirname(file), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch {
  process.exit(0);
}

const failures = checks
  .filter(([command]) => existsSync(join(root, command)))
  .map(([command, ...args]) => spawnSync(join(root, command), [...args, file], { cwd: root, encoding: "utf8" }))
  .filter(({ status }) => status !== 0)
  .map(({ stdout, stderr, error }) => `${stdout ?? ""}${stderr ?? ""}${error?.message ?? ""}`.trim());

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 2;
}
