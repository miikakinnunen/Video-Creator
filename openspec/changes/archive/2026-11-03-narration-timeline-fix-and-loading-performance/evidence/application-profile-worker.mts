/** Measurement child: unchanged default services, with transparent timing around
 * image recovery. IPC controls profiling and operation-scoped journal workloads. */
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { Session } from 'node:inspector/promises';
import { writeFile } from 'node:fs/promises';
const [source, workspace, projectId] = process.argv.slice(2);
const importedAt = performance.now();
const { createLocalShellServerDependencies } = await import(pathToFileURL(join(source, 'src/backend/start.ts')).href);
const { createLocalShellServer } = await import(pathToFileURL(join(source, 'src/backend/server.ts')).href);
const importedMs = performance.now() - importedAt;
const constructionAt = performance.now();
const dependencies = createLocalShellServerDependencies({ workspaceRoot: workspace });
const constructionMs = performance.now() - constructionAt;
const recovery: { projectId: string; milliseconds: number; status: string }[] = [];
const original = dependencies.sceneImages.recover.bind(dependencies.sceneImages);
dependencies.sceneImages.recover = async input => {
  const start = performance.now(); const result = await original(input);
  recovery.push({ projectId: input.projectId, milliseconds: performance.now() - start, status: result.status });
  return result;
};
const server = createLocalShellServer(dependencies);
const listenAt = performance.now();
const address = await server.listen({ host: '127.0.0.1', port: 0 });
process.send!({ event: 'ready', address, importedMs, constructionMs, listenRecoveryMs: performance.now() - listenAt, recovery });
const session = new Session(); session.connect();
await session.post('Profiler.enable');
process.on('message', async (message: { id: number; action: string; path?: string }) => {
  try {
    let result: unknown;
    if (message.action === 'profile-start') await session.post('Profiler.start');
    if (message.action === 'profile-stop') { const { profile } = await session.post('Profiler.stop'); await writeFile(message.path!, JSON.stringify(profile)); }
    if (message.action === 'current') {
      const start = performance.now(); const value = await dependencies.numericSpeech.readCurrent({ projectId });
      result = { milliseconds: performance.now() - start, status: value.status };
    }
    if (message.action === 'journals') {
      const { activateNarration } = await import(pathToFileURL(join(source, 'src/narration/narration-activation.ts')).href);
      const loaded = await dependencies.workspace.loadProject({ projectId });
      if (loaded.status !== 'loaded') throw new Error('Missing isolated project');
      for (let i = 0; i < 100; i++) {
        const value = await activateNarration({ projectPath: loaded.snapshot.projectPath, projectId }, async () => ({ status: 'generated' }));
        if (value.status !== 'generated') throw new Error(JSON.stringify(value));
      }
      result = { addedCommittedNoopJournals: 100 };
    }
    if (message.action === 'close') { session.disconnect(); await server.close(); }
    process.send!({ id: message.id, result });
    if (message.action === 'close') process.disconnect();
  } catch (error) { process.send!({ id: message.id, error: String(error) }); }
});
