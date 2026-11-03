/** Task 5.3 manual browser verification, expressed as a repeatable smoke script.
 * Real default backend/client/UI, disposable fixture, no production mutations. */
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect as baseExpect } from '@playwright/test';
import { createServer } from 'vite';
import { createLocalShellServerDependencies } from '../../../../src/backend/start.ts';
import { createLocalShellServer } from '../../../../src/backend/server.ts';
import { evidenceRuntimeFixture } from '../../../../tests/33_narration-timeline-fix-and-loading-performance/evidence-runtime-fixture.ts';
const expect = baseExpect.configure({ timeout: 90_000 });
const output = resolve(process.argv[2] ?? '/tmp/narration-browser-layout.json');
const fixture = await evidenceRuntimeFixture();
const backend = createLocalShellServer(createLocalShellServerDependencies({ workspaceRoot: fixture.root }));
let vite: Awaited<ReturnType<typeof createServer>> | undefined;
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
const results: unknown[] = [];
try {
  const address = await backend.listen({ host: '127.0.0.1', port: 0 });
  vite = await createServer({ configFile: resolve('vite.config.ts'), cacheDir: resolve(fixture.root, '.vite'),
    server: { port: 0, proxy: { '^/api(?:/|$)': { target: address, changeOrigin: true } } } });
  await vite.listen();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(90_000);
    const errors: string[] = [], requests: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { const path = new URL(request.url()).pathname; if (path.startsWith('/api/')) requests.push(`${request.method()} ${path}`); });
    const dimensions: unknown[] = [];
    async function inspect(name: string) {
      const size = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(size.scroll <= size.client + 1, `${name} overflow ${JSON.stringify(size)}`);
      dimensions.push({ name, ...size });
    }
    await page.goto(vite.resolvedUrls!.local[0]);
    const card = page.getByRole('article', { name: 'Caption service verification', exact: true });
    await expect(card).toContainText('Workflow status pending');
    const open = card.getByRole('button', { name: 'Open project', exact: true });
    await expect(open).toBeVisible(); await inspect('pending browser');
    assert.deepEqual(requests, ['GET /api/projects/discovery']);
    const previewLoaded = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/narration/preview'));
    await open.focus(); await expect(open).toBeFocused(); await page.keyboard.press('Enter');
    await (await previewLoaded).finished();
    await expect(page.getByRole('button', { name: 'Projects', exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Narration preview', exact: true })).toBeVisible();
    await expect(page.getByText('Loading Narration & Subtitles', { exact: true })).toHaveCount(0);
    await inspect('Narration');
    if (!await page.getByRole('tab', { selected: true }).isVisible()) {
      await page.locator('.vc-workflow-disclosure > summary').click();
    }
    const script = page.getByRole('tab', { name: /^3 Script / });
    const storyboard = page.getByRole('tab', { name: /^4 Storyboard / });
    const scriptLoaded = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/artifacts/active'));
    await script.focus(); await page.keyboard.press('Enter');
    await (await scriptLoaded).finished();
    await expect(page.getByText('Loading Script', { exact: true })).toHaveCount(0);
    await expect(script).toHaveAttribute('aria-selected', 'true'); await inspect('Script');
    await script.focus(); await page.keyboard.press('ArrowDown');
    await expect(storyboard).toBeFocused();
    const storyboardLoaded = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/visuals'));
    await page.keyboard.press('Enter');
    await (await storyboardLoaded).finished();
    await expect(page.getByText('Loading Storyboard', { exact: true })).toHaveCount(0);
    await expect(storyboard).toHaveAttribute('aria-selected', 'true'); await inspect('Storyboard');
    const outputs = page.getByRole('tab', { name: /^7 Review & Publish / });
    const outputsLoaded = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/production-workflow'));
    await outputs.focus(); await page.keyboard.press('Enter');
    await (await outputsLoaded).finished();
    await expect(page.getByText('Loading Review & Publish', { exact: true })).toHaveCount(0);
    await expect(outputs).toHaveAttribute('aria-selected', 'true'); await inspect('Review & Publish');
    assert.ok(requests.every(request => request.startsWith('GET ')), 'Read/navigation smoke must not mutate');
    assert.deepEqual(errors, []);
    await page.screenshot({ path: `/tmp/narration-layout-${width}.png`, fullPage: true });
    results.push({ width, dimensions, requests, pageErrors: errors, keyboard: 'Enter opens project/selects tabs; ArrowDown moves Script → Storyboard focus; explicit output inspection' });
    await page.close();
  }
  await mkdir(resolve(output, '..'), { recursive: true });
  await writeFile(output, JSON.stringify({ results, limitations: 'Default runtime with synthetic controlled fixture prepared before read-only browser smoke; no speech-quality or real render claim.' }, null, 2));
  console.log('PASS default browser keyboard and desktop/narrow layout, no horizontal overflow or navigation mutations', output);
} finally { await browser?.close(); await vite?.close(); await backend.close(); await fixture.cleanup(); }
