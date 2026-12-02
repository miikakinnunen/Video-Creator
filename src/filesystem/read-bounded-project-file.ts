import { constants } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import { containedProjectFile } from "./contained-project-files.js";

export class ProjectFileTooLarge extends Error {}

/** Reads only a bounded regular file, from the same handle that was inspected. */
export async function readBoundedProjectFile(root: string, path: string, maximumBytes: number): Promise<Buffer | undefined> {
  try {
    const absolute = await containedProjectFile(root, path);
    const handle = await open(absolute, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const details = await handle.stat();
      const named = await lstat(absolute);
      if (!details.isFile() || !named.isFile() || named.dev !== details.dev || named.ino !== details.ino ||
          await realpath(absolute) !== absolute) throw new Error("Use a contained regular project file.");
      if (details.size > maximumBytes) throw new ProjectFileTooLarge();

      const bytes = Buffer.alloc(details.size + 1);
      let offset = 0;
      while (offset < bytes.length) {
        const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset);
        if (bytesRead === 0) break;
        offset += bytesRead;
      }
      if (offset > maximumBytes) throw new ProjectFileTooLarge();
      if (offset !== details.size) throw new Error("The project file changed during the read.");
      return bytes.subarray(0, offset);
    } finally {
      await handle.close();
    }
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return undefined;
    throw error;
  }
}
