#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync } from "oxc-parser";

const defaults = {
  ignore: ["(^|/)(dist|build|generated|migrations|vendor)/", "\\.d\\.ts$", "\\.gen\\.[jt]sx?$"],
  tests: "(\\.(test|spec|pw)\\.[cm]?[jt]sx?$)|((^|/)(tests?|__tests__|e2e)/)",
  skipInTests: ["double-cast", "file-size", "design-system"],
  maxLines: 600,
  commentMarkers: ["Permission:", "Ordering:", "Compatibility:", "Workaround:"],
  commentReferences: ["#\\d+", "https?://"],
  designSystem: null,
};

const rules = [
  "comment",
  "any",
  "double-cast",
  "bare-disable",
  "empty-catch",
  "file-size",
  "design-system",
];

const directive =
  /^[\s*/!]*(eslint|oxlint|biome-|prettier-|v8 |c8 |istanbul |webpack|hygiene-ignore|#__|@ts-|@vite-|@__|@jsx|@type\b|@typedef|@satisfies|@deprecated|@license|@preserve|@public|@internal|@vitest-|@jest-|<reference|<amd)/;
const suppression =
  /^[\s*]*(@ts-ignore|@ts-nocheck|@ts-expect-error|biome-ignore(?:-all|-start)?|(?:eslint|oxlint)-disable(?:-next-line|-line)?)\b(.*)$/s;
const colorLiteral = /^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgba?|hsla?|oklch|oklab|lab|lch)\(.*\))$/i;

function hasReason(kind, rest) {
  if (kind === "@ts-ignore") return false;
  const reason = kind.startsWith("@ts-") ? rest : rest.split(kind.startsWith("biome") ? /:\s/ : /\s--\s/)[1];
  return /\w{3}/.test((reason ?? "").replace(/<explanation>/, ""));
}

function groupComments(comments, source) {
  const groups = [];
  for (const comment of comments) {
    const last = groups.at(-1);
    const gap = last && source.slice(last.end, comment.start);
    const joins =
      last?.type === "Line" &&
      comment.type === "Line" &&
      /^[^\S\n]*\r?\n[^\S\n]*$/.test(gap) &&
      !directive.test(last.value) &&
      !directive.test(comment.value);
    if (joins) Object.assign(last, { end: comment.end, value: `${last.value}\n${comment.value}` });
    else groups.push({ ...comment });
  }
  return groups;
}

export function findProblems(path, source, options = {}) {
  const config = { ...defaults, ...options };
  const isTest = new RegExp(config.tests).test(path);
  const parsed = parseSync(path, source, { preserveParens: false });
  if (parsed.errors.some((error) => error.severity === "Error")) {
    return [{ rule: "parse", line: 1, message: "This file does not parse, so nothing in it was checked." }];
  }

  const lineStarts = [0];
  for (let i = source.indexOf("\n"); i !== -1; i = source.indexOf("\n", i + 1)) lineStarts.push(i + 1);
  const lineOf = (offset) => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (lineStarts[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return low + 1;
  };

  const problems = [];
  const report = (rule, offset, message) => {
    if (!(isTest && config.skipInTests.includes(rule))) problems.push({ rule, line: lineOf(offset), message });
  };

  const comments = groupComments(parsed.comments.filter(({ start }) => !source.startsWith("#!", start)), source);
  const references = new RegExp(config.commentReferences.join("|"));
  const isJustified = ({ value }) => {
    const text = value.replace(/^[\s*]+/, "");
    return config.commentMarkers.some((marker) => text.startsWith(marker)) || references.test(text);
  };
  const waivers = new Set();

  for (const comment of comments) {
    const waiver = comment.value.match(/^[\s*]*hygiene-ignore ([\w-]+): .*\w{3}/);
    if (waiver) {
      waivers.add(`${waiver[1]}:${lineOf(comment.start)}`);
      waivers.add(`${waiver[1]}:${lineOf(comment.end) + 1}`);
      continue;
    }
    const disabled = comment.value.match(suppression);
    if (disabled && !hasReason(disabled[1], disabled[2])) {
      report("bare-disable", comment.start, "Fix the code. If the rule is wrong here, use @ts-expect-error or a disable that states the reason.");
    } else if (!directive.test(comment.value) && !isJustified(comment)) {
      report("comment", comment.start, `Delete it and let a name say it. If code cannot say it, start with ${config.commentMarkers.join(", ")} or cite an issue or link.`);
    }
  }

  const design = config.designSystem;
  const usesDesignSystem = design && design.paths.some((prefix) => path.startsWith(prefix));

  const visit = (node) => {
    switch (node.type) {
      case "TSAnyKeyword":
        report("any", node.start, "Use the real type, or `unknown` and narrow it.");
        break;
      case "TSAsExpression":
        if (node.expression.type === "TSAsExpression" && node.expression.typeAnnotation.type === "TSUnknownKeyword") {
          report("double-cast", node.start, "Parse the value or fix its type. A cast through unknown turns the type check off.");
        }
        break;
      case "CatchClause":
        if (
          node.body.body.length === 0 &&
          !comments.some((comment) => comment.start > node.body.start && comment.end < node.body.end && isJustified(comment))
        ) {
          report("empty-catch", node.start, "Handle the error, rethrow it, or say why it is safe to ignore in a comment the comment rule accepts.");
        }
        break;
      case "JSXOpeningElement":
        if (usesDesignSystem && node.name.type === "JSXIdentifier" && design.elements?.includes(node.name.name)) {
          report("design-system", node.start, `Use the ${design.package} component instead of <${node.name.name}>.`);
        }
        break;
      case "JSXAttribute":
        if (usesDesignSystem && design.attributes?.includes(node.name.name)) {
          report("design-system", node.start, `Use a ${design.package} variant instead of ${node.name.name}.`);
        }
        break;
      case "Literal":
        if (usesDesignSystem && typeof node.value === "string" && colorLiteral.test(node.value)) {
          report("design-system", node.start, `Use a color token from ${design.package} instead of ${node.value}.`);
        }
        break;
    }
    for (const key in node) {
      const child = node[key];
      if (Array.isArray(child)) {
        for (const item of child) if (item?.type) visit(item);
      } else if (child?.type) visit(child);
    }
  };
  visit(parsed.program);

  const lines = source.trimEnd().split("\n").length;
  if (lines > config.maxLines) {
    report("file-size", 0, `${lines} lines, and the limit is ${config.maxLines}. Move one responsibility to its own file.`);
  }
  return problems.filter(({ rule, line }) => !waivers.has(`${rule}:${line}`)).sort((a, b) => a.line - b.line);
}

const readJson = (path, fallback) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback);

function changedLines(root, path) {
  const lines = new Set();
  try {
    const diff = execFileSync("git", ["diff", "-U0", "HEAD", "--", path], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    for (const [, start, count = "1"] of diff.matchAll(/^@@ \S+ \+(\d+)(?:,(\d+))? @@/gm)) {
      for (let i = 0; i < Number(count); i++) lines.add(Number(start) + i);
    }
  } catch {
    return lines;
  }
  return lines;
}

function run(args) {
  const update = args.includes("--update");
  const wanted = args.filter((arg) => !arg.startsWith("--"));
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  const config = { ...defaults, ...readJson(join(root, "hygiene.config.json"), {}) };
  const baselinePath = join(root, "hygiene.baseline.json");
  const baseline = readJson(baselinePath, {});

  const ignored = new RegExp(config.ignore.join("|"));
  const selected = new Set(wanted.map((path) => relative(root, resolve(path))));
  const paths = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\0")
    .filter((path) => /\.[cm]?[jt]sx?$/.test(path) && !ignored.test(path) && existsSync(join(root, path)))
    .filter((path) => selected.size === 0 || selected.has(path));

  const found = new Map();
  const counts = Object.fromEntries(rules.map((rule) => [rule, {}]));
  for (const path of [...new Set(paths)].sort()) {
    const problems = findProblems(path, readFileSync(join(root, path), "utf8"), config);
    found.set(path, problems);
    for (const { rule } of problems) if (counts[rule]) counts[rule][path] = (counts[rule][path] ?? 0) + 1;
  }
  const total = (files) => Object.values(files ?? {}).reduce((sum, count) => sum + count, 0);

  if (update) {
    if (selected.size > 0) throw new Error("--update covers the whole repository. Run it without paths.");
    const raised = rules.filter((rule) => baseline[rule] && total(counts[rule]) > total(baseline[rule]));
    if (raised.length > 0) {
      console.error(`Not updated. These would rise: ${raised.map((rule) => `${rule} ${total(baseline[rule])} to ${total(counts[rule])}`).join(", ")}.`);
      return 1;
    }
    writeFileSync(baselinePath, `${JSON.stringify(counts, null, 2)}\n`);
    console.log(`Baseline: ${rules.map((rule) => `${rule} ${total(counts[rule])}`).join(", ")}.`);
    return 0;
  }

  let failures = 0;
  for (const [path, problems] of found) {
    for (const rule of ["parse", ...rules]) {
      const matches = problems.filter((problem) => problem.rule === rule);
      const allowed = baseline[rule]?.[path] ?? 0;
      if (matches.length <= allowed) continue;
      failures += matches.length - allowed;
      const changed = changedLines(root, path);
      const recent = matches.filter(({ line }) => changed.has(line));
      for (const { line, message } of (recent.length > 0 ? recent : matches).slice(0, 10)) {
        console.error(`${path}:${line} ${rule}: ${message}`);
      }
      if (allowed > 0) console.error(`${path} has ${matches.length} ${rule} problems and its baseline allows ${allowed}.`);
    }
  }
  if (failures === 0) {
    const fixed = rules.some((rule) => Object.entries(baseline[rule] ?? {}).some(([path, allowed]) => found.has(path) && (counts[rule][path] ?? 0) < allowed));
    console.log(`Hygiene: ${found.size} files, nothing new.${fixed ? " Some old problems are gone: run with --update to lock that in." : ""}`);
    return 0;
  }
  console.error(`Hygiene: ${failures} new problems.`);
  return 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = run(process.argv.slice(2));
}
