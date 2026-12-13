import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readWithDeadline } from "../../src/frontend/read-with-deadline.js";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it("reports a slow read once, returns its evidence, and cleans up its deadline", async () => {
  const scope = new AbortController();
  const onDelayed = vi.fn();
  const read = vi.fn((signal: AbortSignal) =>
    new Promise<AbortSignal>((resolve) => setTimeout(() => resolve(signal), 80))
  );
  const result = readWithDeadline(read, scope.signal, 100, { delayMs: 50, onDelayed });

  await vi.advanceTimersByTimeAsync(49);
  expect(onDelayed).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(onDelayed).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(30);
  const signal = await result;
  expect(vi.getTimerCount()).toBe(0);
  await vi.advanceTimersByTimeAsync(100);
  expect(signal.aborted).toBe(false);
  expect(onDelayed).toHaveBeenCalledTimes(1);
});

it("settles with a browser deadline and aborts even when the transport ignores abort", async () => {
  const read = vi.fn((_signal: AbortSignal) => new Promise<never>(() => {}));
  const result = readWithDeadline(read, new AbortController().signal, 100);
  const outcome = result.catch((error: unknown) => error);

  await vi.advanceTimersByTimeAsync(100);
  expect(await outcome).toMatchObject({ name: "ReadDeadlineError" });
  const signal = read.mock.calls[0]?.[0];
  expect(signal?.aborted).toBe(true);
  await expect(result).rejects.toBe(signal?.reason);
  expect(vi.getTimerCount()).toBe(0);
});

it("preserves scope cancellation, including when a transport is still pending", async () => {
  const scope = new AbortController();
  const onDelayed = vi.fn();
  const read = vi.fn((_signal: AbortSignal) => new Promise<never>(() => {}));
  const result = readWithDeadline(read, scope.signal, 100, { delayMs: 50, onDelayed });
  await vi.advanceTimersByTimeAsync(10);
  const reason = new Error("Project changed");
  scope.abort(reason);

  await expect(result).rejects.toBe(reason);
  expect(read.mock.calls[0]?.[0].reason).toBe(reason);
  expect(vi.getTimerCount()).toBe(0);
  await vi.advanceTimersByTimeAsync(100);
  expect(onDelayed).not.toHaveBeenCalled();
});

it("cleans up both timers on a fast success or failure", async () => {
  const scope = new AbortController();
  const onDelayed = vi.fn();
  const feedback = { delayMs: 50, onDelayed };
  await expect(readWithDeadline(async () => "ready", scope.signal, 100, feedback)).resolves.toBe("ready");
  const failure = new Error("Disconnected");
  await expect(readWithDeadline(async () => { throw failure; }, scope.signal, 100, feedback)).rejects.toBe(failure);

  expect(vi.getTimerCount()).toBe(0);
  await vi.advanceTimersByTimeAsync(100);
  expect(onDelayed).not.toHaveBeenCalled();
});
