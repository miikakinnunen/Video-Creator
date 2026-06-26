/**
 * Verifies source-specific test fixtures and temporary project helpers. These
 * tests do not define production source behavior; they keep later source
 * service tests concise and filesystem-isolated.
 */
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { createSourceCollectionFixture } from "./fixtures/source-fixtures.js";
import { createTempSourceProject } from "./helpers/temp-source-project.js";

describe("source test fixtures", () => {
  it("creates source collections and captured artifacts inside an isolated project", async () => {
    const collection = createSourceCollectionFixture({
      projectId: "project-source-test"
    });
    const project = await createTempSourceProject({
      collection,
      artifacts: [
        {
          path: "sources/content/source-1.md",
          content: "# Captured Source\n\nReadable text."
        },
        {
          path: "sources/metadata/source-1.json",
          content: JSON.stringify({ title: "Captured Source" }, null, 2)
        }
      ]
    });

    try {
      const sourceListPath = join(project.projectPath, "sources", "source-list.json");

      await expect(access(sourceListPath)).resolves.toBeUndefined();
      await expect(readFile(join(project.projectPath, "sources", "content", "source-1.md"), "utf8")).resolves.toContain(
        "Readable text."
      );
      expect(project.collection.sources["source-1"]?.status).toBe("pending");
    } finally {
      await project.cleanup();
    }
  });
});
