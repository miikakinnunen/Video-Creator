# Full-suite verification — sandbox failure diagnosis

Recorded: 2026-10-11.

**Current status:** The three failures were caused by the execution sandbox. The complete suite subsequently passed outside the sandbox: **1,016 tests passed, two opt-in tests skipped**. The earlier temporary exception is superseded by this diagnosis and passing verification. No application or test code was changed, and no tests were disabled. Task 4.4 must run final verification using an approved execution mode that supports captured child-process output.

**History:** The user first instructed us to ignore the failures temporarily and record them, then requested investigation without code changes. The initial failures and the subsequent diagnosis are preserved below.

All three failures are in existing tests that were neither created nor modified by this change. Their cause was initially unknown. The investigation below subsequently reproduced and identified the sandbox cause without changing application or test code.

| Existing test | Failure observed in the full suite |
| --- | --- |
| `tests/16_video-render-package-skill/finalize-manifest.test.ts` — `creates, reuses, versions, and preserves a structurally valid package` | Finalizer stdout was empty; parsing it failed with `Unexpected end of JSON input`. |
| Same file — `requires new producer drafts to declare structured quality-review evidence` | Expected stderr containing `Producer draft must include qualityReview`, but stderr was empty. |
| `tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts` — `captures ordered logs without a shell and enforces timeout and cancellation` | Child process reported exit code 0, but stdout/stderr were empty instead of `out`/`err`. |

Both initial complete runs inside the sandbox reproduced the same failures:

- `npm test`: 1,013 passed, 3 failed, 2 skipped; 262 files passed, 2 failed, 2 skipped.
- `npm test -- --maxWorkers=2`: the same result.

The initial isolated diagnostic outside the sandbox passed all 8 tests in the affected files:

```bash
npm test -- tests/16_video-render-package-skill/finalize-manifest.test.ts tests/18_surface-production-workflow-and-quality/production-media-quality-analyzer.test.ts --maxWorkers=2
```

The focused preparation/workflow/selection suite passed 240 tests, with one opt-in production smoke skipped. Every test added for this change passed. `npm run build`, strict OpenSpec validation, and `git diff --check` passed. No product-code change was made to accommodate the three failures.

Original full-suite logs were saved at `/tmp/repair-render-package-phase1-tests.log` and `/tmp/repair-render-package-phase1-tests-limited.log`. Those temporary files may not survive a later session; the observations above are the durable record.

## Investigation result — sandbox stdout/stderr classification

Investigated on 2026-10-11 at commit `86e42aa`, following the user's instruction to investigate without changing code. No application, test, configuration, or dependency code was changed. Standalone diagnostic programs and logs were created only under `/tmp`.

The necessary trigger is sandbox execution, not full-suite concurrency or a preparation-workflow regression:

- The same isolated eight tests reproduce all three failures when the redirected command runs inside the sandbox.
- The identical redirected command passes all eight tests when explicitly run outside the sandbox. Thus shell output redirection alone does not cause the failure; it affected which execution mode the command received in this session.
- The complete `npm test -- --maxWorkers=2` run outside the sandbox passed **264 files / 1,016 tests**, with **two opt-in files/tests skipped**, in 56.65 seconds. Log: `/tmp/render-package-diagnostic-full-unsandboxed.log`.

The underlying mechanism was verified with Node v22.19.0 and disposable child-process probes:

1. Node's captured child stdout/stderr descriptors are Unix sockets (`/proc/self/fd/1` and `/proc/self/fd/2` identify socket handles).
2. Inside the sandbox, calling `getsockopt(fd, SOL_SOCKET, SO_TYPE, ...)` on the stdout descriptor returns `-1`, errno `1` (`EPERM`, `Operation not permitted`). The same call outside the sandbox succeeds and reports a stream socket.
3. Node's `internal/util.guessHandleType(1)` and `(2)` return `UNKNOWN` inside the sandbox and `PIPE` outside it.
4. The installed Node runtime's embedded `internal/bootstrap/switches/is_main_thread` source selects a dummy `Writable` for an unknown stdio handle. Its `write(buf, enc, cb)` implementation calls `cb()` and discards the buffer. Accordingly, the sandbox probe observed successful write callbacks with no captured bytes. Outside the sandbox, Node uses the normal `Socket`/`Pipe` stream and captures the bytes.
5. Direct synchronous `fs.writeSync` and asynchronous `fs.write` to the same descriptors succeed even inside the sandbox. This confirms that the descriptors can carry data: it is Node's stdio classification/fallback that silently discards ordinary `process.stdout.write`, `process.stderr.write`, and console output.

This explains all three assertions: the finalizer's JSON and validation error are written through those discarded streams, while the media-process test expects `out`/`err` from the same stream API. A successful child exit therefore accompanies empty output. Added delay and write callbacks do not repair the sandbox behavior. The parent process's stream-draining logic is not the cause.

Sandbox probes also observed `NoNewPrivs: 1` and `Seccomp: 2`; outside the sandbox they were `0` and `0`. `strace` inside the sandbox was denied by its ptrace restriction, so the investigation used direct syscall return values and Node's own handle classification instead. The exact sandbox policy implementation was not modified or inspected; its denied socket-type inspection and resulting Node fallback were directly observed.

Useful evidence paths (temporary): `/tmp/render-package-diagnostic-isolated-redirected.log`, `/tmp/render-package-diagnostic-isolated-unsandboxed.log`, `/tmp/render-package-diagnostic-socket-sandbox.log`, and `/tmp/render-package-diagnostic-full-unsandboxed.log`.

For future verification, run subprocess-sensitive tests with approved execution outside the sandbox, or report this sandbox limitation if that execution is unavailable. Keep the tests and product code unchanged. The original failure observations above remain historical evidence; current outside-sandbox full-suite verification is passing. No Phase 2 task or integration-closure status is changed by this investigation.
