// Checks that each skill is well formed, listed in the README, and invoked the same way in Claude Code and Codex.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");
const readme = read("README.md");
const errors = [];

const skills = readdirSync("skills", { withFileTypes: true }).filter((entry) => entry.isDirectory());
for (const { name } of skills) {
  const path = `skills/${name}/SKILL.md`;
  const frontmatter = read(path).match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (!frontmatter) {
    errors.push(`${path}: missing file or frontmatter`);
    continue;
  }
  const userOnly = /^disable-model-invocation: true$/m.test(frontmatter);
  const codexUserOnly = /allow_implicit_invocation: false/.test(read(`skills/${name}/agents/openai.yaml`));

  if (!frontmatter.split("\n").includes(`name: ${name}`)) errors.push(`${path}: name must be "${name}"`);
  if (!/^description: \S/m.test(frontmatter)) errors.push(`${path}: missing description`);
  if (userOnly !== codexUserOnly) errors.push(`${path}: SKILL.md and agents/openai.yaml disagree on who can invoke it`);
  if (!readme.includes(`(${path})`)) errors.push(`README.md: no link to ${path}`);
}

for (const error of errors) console.error(error);
console.log(`${skills.length} skills, ${errors.length} errors`);
process.exitCode = errors.length ? 1 : 0;
