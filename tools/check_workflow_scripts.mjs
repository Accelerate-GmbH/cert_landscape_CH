// Compiles every inline script of an actions/github-script step in .github/workflows/*.yml
// with the parameters that github-script passes to it (github, context, core, glob, io,
// exec, require, fetch). A script that redeclares one of these names, or has any other
// syntax error, fails here instead of at the first workflow run. Also checks that every
// action is referenced by a full commit SHA (BL-018 of the pipeline repository).
//
//   node tools/check_workflow_scripts.mjs [workflow directory]
//
// No dependencies: the `script: |` block scalars are read by indentation.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const dir = process.argv[2] || ".github/workflows";
const PARAMS = ["github", "context", "core", "glob", "io", "exec", "require", "fetch"];
let problems = 0, checked = 0;

for (const f of fs.readdirSync(dir).filter((n) => /\.ya?ml$/.test(n))) {
  const lines = fs.readFileSync(path.join(dir, f), "utf8").split("\n");
  lines.forEach((line, i) => {
    const u = line.match(/^\s*(?:-\s*)?uses:\s*([^\s#]+)/);
    if (u && !u[1].startsWith("./") && !/@[0-9a-f]{40}$/.test(u[1])) {
      problems++;
      console.log(`✗ ${f}:${i + 1} action not pinned to a commit SHA: ${u[1]}`);
    }
  });
  lines.forEach((line, i) => {
    const m = line.match(/^(\s*)script:\s*\|[-+]?\s*$/);
    if (!m) return;
    const indent = m[1].length;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j];
      if (l.trim() && l.match(/^\s*/)[0].length <= indent) break;
      body.push(l);
    }
    checked++;
    try {
      new vm.Script(`(async function (${PARAMS.join(", ")}) {\n${body.join("\n")}\n})`, { filename: `${f}:${i + 2}` });
    } catch (e) {
      problems++;
      console.log(`✗ ${f}:${i + 1} github-script does not compile: ${e.message}`);
    }
  });
}
console.log(problems ? `${problems} problem(s) in ${checked} script(s)` : `${checked} github-script step(s) compile`);
process.exit(problems ? 1 : 0);
