/** Scoped write-ahead observation lets the image transaction record exact planned
 * bytes from existing domain persistence/registration before their atomic writes. */
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { mkdir, open, rename, rm } from "node:fs/promises";
import { dirname } from "node:path";

type WriteObserver = (input: { readonly path: string; readonly partial: string; readonly bytes: Buffer }) => Promise<void>;
const observers = new AsyncLocalStorage<WriteObserver>();
export function observeProjectDocumentWrites<T>(observer: WriteObserver, operation: () => Promise<T>): Promise<T> { return observers.run(observer, operation); }
export function withoutProjectDocumentObserver<T>(operation: () => Promise<T>): Promise<T> { return observers.exit(operation); }

export async function writeProjectDocument(path: string, content: string | Buffer): Promise<void> {
  const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content);
  const partial = `${path}.${randomUUID()}.partial`;
  await observers.getStore()?.({ path, partial, bytes });
  await mkdir(dirname(path), { recursive: true });
  try {
    const handle = await open(partial, "wx");
    try { await handle.writeFile(bytes); await handle.sync(); } finally { await handle.close(); }
    await rename(partial, path);
  } finally { await rm(partial, { force: true }); }
}
