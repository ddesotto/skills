import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { findProblems } from "../skills/setup-checks/templates/check-hygiene.mjs";

const templates = join(import.meta.dirname, "../skills/setup-checks/templates");
const rulesIn = (source, options, path = "src/a.tsx") => findProblems(path, source, options).map(({ rule, line }) => `${rule}:${line}`);

function repo(t, files) {
  const root = mkdtempSync(join(tmpdir(), "hygiene-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "core.hooksPath=/dev/null", ...args], { cwd: root });
  git("init", "-q");
  write(".gitignore", "node_modules\n");
  mkdirSync(join(root, "scripts"));
  copyFileSync(join(templates, "check-hygiene.mjs"), join(root, "scripts/check-hygiene.mjs"));
  symlinkSync(join(import.meta.dirname, "../node_modules"), join(root, "node_modules"));
  for (const [path, text] of Object.entries(files)) write(path, text);
  git("add", "-A");
  git("commit", "-qm", "start");
  const check = (...args) => {
    const { status, stdout, stderr } = spawnSync("node", ["scripts/check-hygiene.mjs", ...args], { cwd: root, encoding: "utf8" });
    return { status, output: stdout + stderr };
  };
  return { root, write, check };
}

test("a comment passes only with a marker, an issue or a link", () => {
  const source = `// adds one
const a = 1;
// Workaround: Safari drops the first event.
const b = 2;
/* See https://example.com/spec */
const c = 3;
// Kept for the old client, #42
const d = 4;
const url = "http://x.test // not a comment";
`;
  assert.deepEqual(rulesIn(source), ["comment:1"]);
});

test("consecutive comment lines count as one comment", () => {
  assert.deepEqual(rulesIn("// Workaround: the API sorts\n// by name, so we sort again.\nexport const a = 1;\n"), []);
  assert.deepEqual(rulesIn("// one\n// two\nexport const a = 1;\n"), ["comment:1"]);
});

test("the checker passes its own rules", () => {
  const source = readFileSync(join(templates, "check-hygiene.mjs"), "utf8");
  assert.deepEqual(rulesIn(source, {}, "scripts/check-hygiene.mjs"), []);
});

test("a disable needs a reason", () => {
  const source = `// biome-ignore lint/a/b: the list never reorders
// biome-ignore lint/a/b: <explanation>
// eslint-disable-next-line no-x -- the SDK needs it
// eslint-disable-next-line no-x
// @ts-expect-error the types miss this field
// @ts-ignore because
`;
  assert.deepEqual(rulesIn(source), ["bare-disable:2", "bare-disable:4", "bare-disable:6"]);
});

test("type escapes and swallowed errors are reported", () => {
  const source = `const a = x as unknown as Foo;
const b: any = 1;
const c = x as Foo;
try { go(); } catch {}
try { go(); } catch { /* Compatibility: old browsers throw here. */ }
try { go(); } catch (error) { report(error); }
`;
  assert.deepEqual(rulesIn(source), ["double-cast:1", "any:2", "empty-catch:4"]);
});

test("the design system rules apply only inside the listed paths", () => {
  const designSystem = { package: "@acme/ui", paths: ["apps/web/"], elements: ["div"], attributes: ["className"] };
  const source = `export const A = () => <div className="x"><Box color="#ff0000" /></div>;\n`;
  assert.deepEqual(rulesIn(source, { designSystem }, "apps/web/a.tsx"), Array(3).fill("design-system:1"));
  assert.deepEqual(rulesIn(source, { designSystem }, "packages/ui/a.tsx"), []);
});

test("a waiver covers its own rule on the next line", () => {
  assert.deepEqual(rulesIn("// hygiene-ignore any: the library types this as any\nconst a: any = 1;\nconst b: any = 1;\n"), ["any:3"]);
});

test("a file that does not parse is reported, not skipped", () => {
  assert.deepEqual(rulesIn("const = ;"), ["parse:1"]);
});

test("the baseline allows old problems and refuses new ones", (t) => {
  const { write, check } = repo(t, { "src/a.ts": "// old\nexport const a = 1;\n" });
  assert.equal(check().status, 1);
  assert.equal(check("--update").status, 0);
  assert.equal(check().status, 0);

  write("src/a.ts", "// old\nexport const a = 1;\n// new\nexport const b = 1;\n");
  const failed = check();
  assert.equal(failed.status, 1);
  assert.match(failed.output, /src\/a\.ts:3 comment/);
  assert.doesNotMatch(failed.output, /src\/a\.ts:1 /);
  assert.match(check("--update").output, /comment 1 to 2/);
  assert.equal(check("--update").status, 1);

  write("src/a.ts", "export const a = 1;\n");
  assert.match(check().output, /--update/);
  assert.equal(check("--update").status, 0);
  write("src/a.ts", "// back\nexport const a = 1;\n");
  assert.equal(check().status, 1);
});

test("the edit hook reports a bad file and ignores a good one", (t) => {
  const { root, write } = repo(t, {});
  const hook = readFileSync(join(templates, "hooks/check-edit.mjs"), "utf8").replace(/\n  \["node_modules.*\n/, "\n");
  write("hook.mjs", hook);
  const edit = (path) => spawnSync("node", ["hook.mjs"], { cwd: root, input: JSON.stringify({ tool_input: { file_path: join(root, path) } }), encoding: "utf8" });
  write("src/bad.ts", "// says nothing\nexport const a = 1;\n");
  write("src/good.ts", "export const a = 1;\n");
  assert.equal(edit("src/bad.ts").status, 2);
  assert.match(edit("src/bad.ts").stderr, /src\/bad\.ts:1 comment/);
  assert.equal(edit("src/good.ts").status, 0);
  assert.equal(edit("src/gone.ts").status, 0);
  rmSync(join(root, "scripts/check-hygiene.mjs"));
  assert.equal(edit("src/bad.ts").status, 0, "a repository without the checker is left alone");
});

test("the stop hook blocks once, then lets the agent report", (t) => {
  const { root, write } = repo(t, { "a.txt": "a" });
  const hook = (command, input) => {
    write("node_modules_hook.mjs", readFileSync(join(templates, "hooks/check-stop.mjs"), "utf8").replace('["pnpm", "check:fast"]', JSON.stringify(command)));
    return spawnSync("node", [join(root, "node_modules_hook.mjs")], { input: JSON.stringify({ cwd: root, ...input }), encoding: "utf8" }).status;
  };
  assert.equal(hook(["false"], {}), 2);
  assert.equal(hook(["false"], { stop_hook_active: true }), 0);
  assert.equal(hook(["true"], {}), 0);
});

test("the push hook checks a push and skips a branch deletion", (t) => {
  const { root } = repo(t, {});
  const bin = join(root, "bin");
  mkdirSync(bin);
  writeFileSync(join(bin, "pnpm"), "#!/bin/sh\nexit 7\n", { mode: 0o755 });
  const push = (sha) => spawnSync(join(templates, "hooks/pre-push"), { input: `refs/heads/a ${sha} refs/heads/a ${"0".repeat(40)}\n`, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } }).status;
  assert.equal(push("a1".repeat(20)), 7);
  assert.equal(push("0".repeat(40)), 0);
});
