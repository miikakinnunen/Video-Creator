import { afterEach, expect, it } from "vitest";
import { mkdtemp, rm, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createBoundaryReviewReader } from "../../src/timeline/boundary-review-reader.js";
import { boundaryReviewDocumentPath } from "../../src/shared/boundary-review-contracts.js";
import { canonicalIdentity } from "../../src/visual-materialization/scene-image-authority.js";
import { hashText } from "../../src/schemas/manifest-serialization.js";
const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });
it("reads missing and literal saved authority without initialization and independently hashes actual bytes", async () => {
  const root = await mkdtemp(join(tmpdir(), "review-reader-")); roots.push(root);
  const reader = createBoundaryReviewReader({ resolveProject: async id => id === "p" ? root : undefined });
  expect(await reader.read("p")).toEqual({ status: "read", document: undefined, documentBytesHash: undefined });
  expect(await reader.read("unknown")).toMatchObject({ status: "blocked", reason: "not-found" });
  const path = join(root, boundaryReviewDocumentPath);
  await expect(readFile(path)).rejects.toMatchObject({ code: "ENOENT" });
  for (const schemaVersion of [1, 2]) {
    const base = { schemaVersion, projectId: "p", revision: 0, history: [] };
    const document = { ...base, hash: hashText(canonicalIdentity(base)) };
    await mkdir(dirname(path), { recursive: true });
    const first = JSON.stringify(document);
    await writeFile(path, first);
    const a = await reader.read("p");
    expect(a).toMatchObject({ status: "read", document });
    await writeFile(path, first + "\n");
    const b = await reader.read("p");
    expect(b).toMatchObject({ status: "read", document });
    if (a.status !== "read" || b.status !== "read") throw new Error("Expected readable authority");
    expect(a.documentBytesHash).not.toBe(b.documentBytesHash);
    expect(await readFile(path, "utf8")).toBe(first + "\n");
  }
});
it("cancels before project lookup and leaves corrupt authority untouched", async () => {
  const root = await mkdtemp(join(tmpdir(), "review-reader-")); roots.push(root);
  let calls = 0;
  const reader = createBoundaryReviewReader({ resolveProject: async () => { calls++; return root; } });
  const controller = new AbortController(); controller.abort();
  expect(await reader.read("p", controller.signal)).toMatchObject({ status: "blocked", reason: "cancelled" });
  expect(calls).toBe(0);
  const path = join(root, boundaryReviewDocumentPath);
  await mkdir(dirname(path), { recursive: true }); await writeFile(path, "corrupt evidence");
  expect(await reader.read("p")).toMatchObject({ status: "blocked", reason: "unavailable" });
  expect(await readFile(path, "utf8")).toBe("corrupt evidence");
});
