import { randomUUID } from "node:crypto";
import { open, rename, unlink } from "node:fs/promises";
import { containedProjectFile } from "./contained-project-files.js";

/** Publishes a complete file with a sibling rename inside the selected project. */
export async function writeProjectFileAtomically(root: string, path: string, data: Buffer | string): Promise<void> {
  const destination = await containedProjectFile(root, path, true);
  const temporary = `${destination}.${randomUUID()}.partial`;
  const handle = await open(temporary, "wx", 0o600);
  try {
    try {
      await handle.writeFile(data);
      await handle.sync();
    } finally { await handle.close(); }
    await rename(temporary, destination);
  } catch (error) {
    await unlink(temporary).catch(() => undefined);
    throw error;
  }
}
