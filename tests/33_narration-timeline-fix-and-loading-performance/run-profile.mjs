/** Instrument a disposable source copy, never production modules. AST locations
 * count actual executions rather than inferring work from timing or V8 ranges. */
import ts from "typescript";
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
const root = resolve(import.meta.dirname, "../..");
const temporary = await mkdtemp(join(tmpdir(), "numeric-instrumented-"));
const names = new Set(["canonicalIdentity", "canonical", "numericAcousticGroupBinding", "resolveAcousticReferenceGroups",
  "prepareTimelineAcousticReferenceInputs", "prepareNumericAcousticGroupBinding", "prepareAcousticReferenceResolver", "readState", "revokeBinding", "plansFor", "validDocument", "reconcileScriptSpeechTiming", "resolveReconciledSpeechTiming"]);
const hit = name => `((globalThis as any).__numericProfileCounts[${JSON.stringify(name)}] = ((globalThis as any).__numericProfileCounts[${JSON.stringify(name)}] ?? 0) + 1)`;
try {
  await cp(join(root, "src"), join(temporary, "src"), { recursive: true });
  await cp(join(root, "tests"), join(temporary, "tests"), { recursive: true });
  await cp(join(root, "package.json"), join(temporary, "package.json"));
  await symlink(join(root, "node_modules"), join(temporary, "node_modules"));
  const files = ["visual-materialization/scene-image-authority.ts", "timeline/numeric-acoustic-references.ts",
    "timeline/timeline-acoustic-reference-groups.ts", "narration/numeric-speech-service.ts", "narration/script-word-reconciliation.ts"];
  if (process.argv.includes("--compare-original")) {
    // Frozen source revision predates this optimization. Run both readers over
    // the same generated document/source, so UUID/path differences cannot hide drift.
    const revision = "6a46a266add943fce2716224d4580010cad35938";
    for (const file of ["narration/numeric-speech-service.ts", "timeline/numeric-acoustic-references.ts"]) {
      let { stdout: original } = await promisify(execFile)("git", ["show", `${revision}:src/${file}`], { cwd: root, encoding: "utf8" });
      if (file.startsWith("narration/")) original = original.replaceAll("../timeline/numeric-acoustic-references.js", "../timeline/numeric-acoustic-references.oracle.js");
      const target = file.replace(".ts", ".oracle.ts");
      await writeFile(join(temporary, "src", target), original); files.push(target);
    }
  }
  for (const file of files) {
    const path = join(temporary, "src", file), source = await readFile(path, "utf8");
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const edits = [];
    const wrap = (node, name) => { edits.push([node.getStart(ast), `(${hit(name)}, `], [node.end, ")"]); };
    const visit = node => {
      if (file.includes("numeric-acoustic-references") && ts.isCallExpression(node) && node.expression.getText(ast) === "hashText") {
        let owner = node.parent;
        while (owner && !ts.isFunctionDeclaration(owner)) owner = owner.parent;
        if (owner?.name && ["numericAcousticGroupBinding", "prepareNumericAcousticGroupBinding"].includes(owner.name.text)) {
          const arg = node.arguments[0];
          edits.push([arg.getStart(ast), "((value: string) => { (globalThis as any).__numericProfileCounts.bindingPayloadBytes = ((globalThis as any).__numericProfileCounts.bindingPayloadBytes ?? 0) + Buffer.byteLength(value); return value; })("], [arg.end, ")"]);
        }
      }

      if (ts.isFunctionDeclaration(node) && node.name && node.body && names.has(node.name.text))
        edits.push([node.body.getStart(ast) + 1, `${hit(node.name.text)};`]);
      if (file.includes("numeric-acoustic-references")) {
        if (ts.isNewExpression(node) && node.expression.getText(ast) === "Set" && node.arguments?.[0]?.getText(ast) === "rawIds") wrap(node, "duplicateWordSet");
        if (ts.isCallExpression(node) && node.expression.getText(ast) === "rawIds.indexOf") wrap(node, "wordIndexScan");
        if (ts.isCallExpression(node) && node.expression.getText(ast) === "wordIndex.get") wrap(node, "wordIndexLookup");
        if (ts.isCallExpression(node) && node.expression.getText(ast) === "wordsByPhrase.get") wrap(node, "phraseIndexLookup");
        if (ts.isCallExpression(node) && node.expression.getText(ast) === "input.sourceWords.filter") wrap(node, "phraseWordScan");
        if (ts.isBinaryExpression(node) && node.left.getText(ast) === "w.phraseId" && node.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken)
          wrap(node, "phraseWordVisit");
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    let instrumented = source;
    for (const [offset, insert] of edits.sort((a, b) => b[0] - a[0])) instrumented = instrumented.slice(0, offset) + insert + instrumented.slice(offset);
    await writeFile(path, instrumented);
  }
  const child = spawn(process.execPath, ["--import", "tsx", join(temporary, "tests/33_narration-timeline-fix-and-loading-performance/profile-numeric-reads.ts"),
    resolve(process.argv[2] ?? "/tmp/numeric-read-profile"), process.argv[3] ?? "baseline", ...process.argv.slice(4)], {
    cwd: temporary, env: { ...process.env, NODE_ENV: "test" }, stdio: "inherit" });
  process.exitCode = await new Promise((resolve, reject) => { child.once("error", reject); child.once("exit", code => resolve(code ?? 1)); });
} finally { await rm(temporary, { recursive: true, force: true }); }
