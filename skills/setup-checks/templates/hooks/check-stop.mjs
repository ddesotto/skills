#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const command = ["pnpm", "check:fast"];

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0);

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
let root;
try {
  root = git(input.cwd ?? process.cwd(), "rev-parse", "--show-toplevel");
  if (!git(root, "status", "--porcelain")) process.exit(0);
} catch {
  process.exit(0);
}

const { status, stdout, stderr, error } = spawnSync(command[0], command.slice(1), { cwd: root, encoding: "utf8" });
if (status !== 0) {
  const output = `${stdout ?? ""}${stderr ?? ""}${error?.message ?? ""}`.trim().split("\n").slice(-40).join("\n");
  console.error(`${command.join(" ")} failed:\n${output}\n\nFix the cause. Do not loosen the rule, the baseline or the test. If you cannot fix it, stop and report this failure.`);
  process.exitCode = 2;
}
