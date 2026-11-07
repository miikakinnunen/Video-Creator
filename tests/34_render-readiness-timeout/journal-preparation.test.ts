import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, writeFile, mkdir, symlink, rename } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, expect, it, vi } from "vitest";
import { runReadInspection, freshInspectionPass } from "../../src/diagnostics/read-inspection-operation.js";
import { activateNarration, inspectNarrationWithoutRecovery, narrationActivationStamp, narrationTransactionsPath, recoverNarrationActivation } from "../../src/narration/narration-activation.js";

afterEach(() => vi.restoreAllMocks());

async function fixture() {
  const projectPath = await mkdtemp(join(tmpdir(), "readiness-journal-preparation-")), projectId = "journal-project";
  await writeFile(join(projectPath, "project.json"), JSON.stringify({ projectId }));
  const input = { projectPath, projectId };
  await activateNarration(input, async () => ({ status: "generated" }));
  const id = (await readdir(join(projectPath, narrationTransactionsPath)))[0];
  const directory = join(projectPath, narrationTransactionsPath, id), path = join(directory, "journal.json");
  const bytes = await readFile(path);
  return { input, directory, path, bytes, cleanup: () => rm(projectPath, { recursive: true, force: true }) };
}

it("reuses only byte-equal terminal backup validation while fresh recovery and stamps still read journals", async () => {
  const f = await fixture();
  const original = Buffer.from(JSON.parse(f.bytes.toString()).documents[0].original, "base64");
  const prototype = Object.getPrototypeOf(createHash("sha256")), update = prototype.update;
  let backups = 0;
  vi.spyOn(prototype, "update").mockImplementation(function (this: unknown, value: unknown, ...args: unknown[]) {
    if (Buffer.isBuffer(value) && value.equals(original)) backups++;
    return update.call(this, value, ...args);
  });
  try {
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "ready" });
      await freshInspectionPass(async () => expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "ready" }));
      expect(backups).toBe(1);
      expect(await readFile(f.path)).toEqual(f.bytes);
    }));
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "ready" });
      expect(backups).toBe(2);
    }));
    await runReadInspection(f.input.projectId, async () => {
      expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "ready" });
      expect(backups).toBe(4); // ordinary recovery never borrows inspection proof
    });
  } finally { await f.cleanup(); }
});

it.each(["corrupt", "pending", "staging", "lock", "project"])("byte reuse cannot conceal current %s recovery requirements", async change => {
  const f = await fixture();
  try {
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "ready" });
      const journal = JSON.parse(f.bytes.toString());
      if (change === "corrupt") { journal.documents[0].original = Buffer.from("evil").toString("base64"); await writeFile(f.path, JSON.stringify(journal)); }
      if (change === "pending") { journal.status = "pending"; await writeFile(f.path, JSON.stringify(journal)); }
      if (change === "staging") await mkdir(join(f.directory, "staging"));
      if (change === "lock") await mkdir(join(f.input.projectPath, ".narration-mutation.lock"));
      const before = await readFile(f.path);
      expect(await narrationActivationStamp({ ...f.input, ...(change === "project" ? { projectId: "other-project" } : {}) })).toMatchObject({ status: "blocked" });
      expect(await readFile(f.path)).toEqual(before);
    }));
    if (change === "pending" || change === "staging") {
      expect(await recoverNarrationActivation(f.input)).toBeUndefined();
      expect(JSON.parse(await readFile(f.path, "utf8")).status).toBe(change === "pending" ? "rolled-back" : "committed");
    }
  } finally { await f.cleanup(); }
});

it("fresh stamps see real committed/rolled-back transactions, new/deleted journals and changed terminal bytes", async () => {
  const f = await fixture();
  try {
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      const initial = await narrationActivationStamp(f.input);
      expect(initial.status).toBe("ready");
      for (const status of ["generated", "blocked"]) {
        // Normal mutation/recovery uses its full original lease path, even when
        // an inspection has already prepared terminal journal validation.
        expect(await activateNarration(f.input, async () => ({ status }))).toMatchObject({ status });
        const stamp = await narrationActivationStamp(f.input);
        expect(stamp.status).toBe("ready"); expect(stamp).not.toEqual(initial);
      }
      const beforeDelete = await narrationActivationStamp(f.input);
      await rm(f.directory, { recursive: true });
      expect(await narrationActivationStamp(f.input)).not.toEqual(beforeDelete);
    }));
  } finally { await f.cleanup(); }
});

it("revalidates same-size corrupt backups and resolves symlink containment even after a successful terminal validation", async () => {
  const f = await fixture();
  try {
    await inspectNarrationWithoutRecovery(() => runReadInspection(f.input.projectId, async () => {
      const initial = await narrationActivationStamp(f.input);
      expect(initial.status).toBe("ready");
      const journal = JSON.parse(f.bytes.toString());
      const backup = journal.documents[0].original;
      journal.documents[0].original = (backup[0] === "A" ? "B" : "A") + backup.slice(1);
      const tampered = Buffer.from(JSON.stringify(journal));
      expect(tampered.length).toBe(f.bytes.length);
      await writeFile(f.path, tampered);
      expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "blocked" });
      await writeFile(f.path, f.bytes);
      expect(await narrationActivationStamp(f.input)).toEqual(initial);
      const external = join(f.input.projectPath, "..", `outside-${f.input.projectPath.split("/").at(-1)}.json`);
      await rename(f.path, external);
      try {
        await symlink(external, f.path);
        expect(await narrationActivationStamp(f.input)).toMatchObject({ status: "blocked" });
        expect(await readFile(external)).toEqual(f.bytes);
      } finally { await rm(f.path, { force: true }); await rename(external, f.path); }
    }));
  } finally { await f.cleanup(); }
});
