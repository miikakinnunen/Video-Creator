/** Shared production reference parsing for startup and isolated read inspection. */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { RenderPackageReferenceInspection } from "./index.js";

export async function inspectRenderPackageReferences(
  member: { readonly path: string; readonly resolvedProjectPath: string }
): Promise<RenderPackageReferenceInspection> {
  if (!/\.(?:html?|css|js|mjs|cjs|json)$/i.test(member.path)) {
    return { sourcePath: member.path, localReferences: [], remoteReferences: [] };
  }
  const source = await readFile(member.resolvedProjectPath, "utf8");
  const references = [...source.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^"')]+)|(?:import|from)\s*["']([^"']+)["']/g)]
    .map((match) => match[1] ?? match[2] ?? match[3])
    .filter((value): value is string => value !== undefined && value.length > 0 && !value.startsWith("#"));
  const remoteReferences = references.filter(value => /^(?:https?:|data:|\/\/)/i.test(value));
  const localReferences = references.filter(value => !remoteReferences.includes(value)).map(value =>
    value.startsWith("/") ? value : join(dirname(member.path), value));
  return { sourcePath: member.path, localReferences, remoteReferences };
}
