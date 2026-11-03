# Numeric-read profiling

From the repository root:

```bash
node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles baseline
```

Use a distinct label such as `after` to preserve the baseline. The runner copies
source/tests into `/tmp`, adds AST-based execution counters to that copy, runs
with `NODE_ENV=test`, and removes the copy and generated workspaces on completion.
There are no application source instrumentation hooks or persistent caches.

`baseline-summary.json` has measured durations, exact execution counters and
workload descriptions. Per-operation `.cpuprofile` files open in Chrome DevTools.
The micro identity snapshot retains the returned history/bindings/current
authority for inspection; random decision IDs and temporary paths vary between
independently generated fixtures and must not be treated as optimization drift.

Execution counters measure function calls, duplicate-word set constructions,
word-index scans, phrase scans and predicate visits. AST instrumentation locates
function bodies and expressions; no runtime algorithm is replaced. V8 coverage
diagnostics undercount hot recursive work and are retained only for inspection,
not as the deterministic oracle. Profile and counter overhead affects duration.

The microbenchmark has 553 groups, four history events (set/replaced/revoked/set),
a 1.44 MB document and four accumulated activation journals. It injects source
and preview boundaries. The application fixture has six segments of eleven
measured words, six saved choices and seven activation journals; it uses the
default backend/client through Fastify injection and real local WAV/persistence.
External audio/alignment are synthetic. Application measurements are deliberately
separate from the large-support microbenchmark. No browser, cold-start timing,
large production-project latency or acoustic speech-quality claim is made.

Task 3.5 owns comparable after profiles and identity/work reductions; tasks 5.1–5.2
own representative default-app/browser/cold-start/health and journal-heavy proof.

## After optimization (task 3.5)

```bash
node tests/33_narration-timeline-fix-and-loading-performance/run-profile.mjs openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles after --assert-compact --compare-original
```

`--compare-original` reads only the two numeric modules from fixed Git revision
`6a46a266add943fce2716224d4580010cad35938`, installs instrumented oracle copies
inside the disposable tree, and reads the *same* fixture/document with both
implementations. Exact complete UI and compact response equality is asserted,
including all binding/authority/history/plan identities. No snapshot normalization
or UUID/path stripping is used. The fixed revision must remain available locally.
`--assert-compact` asserts zero UI/revocation projection and one history validation.
Additional deterministic assertions cover canonical traversal, one recorded-evidence
preparation/duplicate check, indexed support and fewer complete-payload hashed bytes.
The baseline files remain unchanged.

| Micro operation | Original ms | After ms | Canonical visits before → after | Binding payload bytes before → after |
|---|---:|---:|---:|---:|
| UI | 6726.49 | 250.39 | 33,481,549 → 245,428 | 510,605,628 → 85,408,162 |
| Compact | 6697.99 | 246.54 | 33,481,549 → 225,412 | 510,605,628 → 85,408,162 |

Per read: duplicate-word sets 3,318 → 1; word-ID scans 3,318 → 0 (553 indexed
lookups); phrase-word scans 282 → 0 (553 phrase-index lookups); historical document
validations 2 → 1, with both actual reads retained. Compact UI and revocation
projection counts are zero. Canonical invariant preparation is once per recorded
evidence input. Complete suffix hashing remains ~85.4 MB per read, plus document/
event/source hashing outside this byte counter. Micro compact CPU samples still
include crypto update, canonical serialization, garbage collection and journals.

Separate default-app fixture after samples: numeric 222.14 ms, compact 232.91 ms,
timeline readiness 566.12 ms, canonical list 1501.36 ms (baseline 269.83 / 297.12 /
660.49 / 1805.69 ms). Small app fixture timing is noisy and instrumented; original
micro and after micro in this run are directly comparable, while app baseline/after
are separate generated fixtures with the same workload shape. App readiness is
blocked before explicit generation, both baseline and after; these measurements
do not establish successful production or acoustic quality. Raw reconciliation /
persisted-envelope validation remain independently 2/2 for timeline and 5/5 for list.

Overlapping numeric + compact + timeline: 806.32 ms, 64 preparation adapter calls,
5 document validations, 54 resolver preparations, 594 indexed lookups, 146,770
canonical visits and 3,300,162 binding payload bytes. Work remains operation-local,
so overlapping callers retain independent I/O/source reconstruction and journals.
List CPU samples are dominated by filesystem lstat/read/write/realpath/close,
recovery/idle/GC and hashing. Startup/image recovery, browser cards, heavy production
journals, and health responsiveness remain Phase 2 tasks 5.1–5.2. No cross-request
cache, coalescing, startup relocation or journal compaction was added.


## Representative application comparison (task 5.2)

Run from repository root (local HTTP/Chrome requires socket/process permissions):

```bash
NODE_ENV=test node --import tsx openspec/changes/narration-timeline-fix-and-loading-performance/evidence/application-profile.mts openspec/changes/narration-timeline-fix-and-loading-performance/evidence/profiles
```

Profiling-tool prerequisites (owner: the operator rerunning this evidence): use
Node >=22 and the repository's installed npm dependencies; `git` must contain the
pinned revision and `tar` must be on PATH to unpack its source snapshot. Check
`git cat-file -e 6a46a266add943fce2716224d4580010cad35938`, `tar --version`, and an
installed Chrome browser (Playwright channel `chrome`, as in repository browser
configuration). If Git reports an unknown object, restore the pinned repository
history; if unpacking reports `spawn tar ENOENT`, install tar on the profiling
host; if Playwright reports a missing Chrome executable, install Chrome before
rerunning. Local socket and browser-process permission is required. These are
measurement-host prerequisites, not new application startup dependencies. No
model/runtime provisioning or network download is part of these scripts.

[Application latency/results](application-latency.json) compares pinned revision
`6a46a266add943fce2716224d4580010cad35938` against current source, each in a disposable
source tree and workspace copied from the **same captured** Story of Jesus project.
Workload: six segments (68/70/553/71/68/77 measured words), 11 history events,
2,722,860-byte numeric document, 11 existing transaction journals and one lightweight
sibling. One sample/operation/version, Node v22.19.0, local Linux filesystem and
warm OS caches. These are application measurements, separate from instrumented
microbenchmarks above. CPU sampling is enabled for both versions' HTTP/numeric/
compact/list/open measurements. No inference, live writes, new cache or SLA.

| Operation | Before | After |
|---|---:|---:|
| Process start → backend ready | 470 ms | 469 ms |
| listen/onReady recovery | 34 ms | 49 ms |
| Sequential image recovery (sum) | 13 ms | 31 ms |
| Numeric HTTP | 14.817 s | 2.477 s |
| Compact authority | 14.648 s | 2.478 s |
| Canonical authoritative list | 133.016 s | 23.452 s |
| Authoritative project open | 131.869 s | 23.649 s |
| Ready-server discovery | unavailable | 1.285 ms |
| Initial browser cards (ready backend; includes Vite compile/navigation) | 132.521 s | 0.966 s |
| Numeric HTTP with 111 journals | 15.977 s | 4.272 s |
| Compact with 111 journals | 16.461 s | 4.496 s |

Browser network is exactly `/api/projects` before and `/api/projects/discovery`
after. Browser compilation/cache roots are separate; this is process-cold with
warm OS data, not a disk/machine cold-start benchmark. Startup image recovery
still completes sequentially before routes serve; discovery does not bypass it.

100 genuine no-op committed activation transactions are added through the public
activation boundary before heavy-journal reads; document bytes stay unchanged.
This isolates retained journal cost without fake manifests/journals or compaction.
Both numeric and compact reads stay ready and preserve the exact decision document.

Independent parent HTTP health probes, 100ms after each completed probe:
max health latency during numeric/list/open is 6.317/6.427/12.444 s before versus
0.216/0.474/1.087 s after. Heavy-journal numeric max is 6.033 s before / 0.200 s
after; discovery companion health is 0.51 ms. Probe counts and every sample are
retained in JSON. Idle health is 12.0 / 5.4 ms. Single samples and serialized
probe spacing are diagnostic, not latency guarantees or concurrency/load tests.

[Before CPU](before-application.cpuprofile) has 272,429 samples, dominated by
canonical serialization (canonical 96,718 and canonicalIdentity 54,648 at leading
call sites), GC (20,360), activation recovery (11,376), crypto updates and string
decoding. [After CPU](after-application.cpuprofile), 48,581 samples, has activation
recovery (11,559), GC (5,282), string decoding, crypto updates and filesystem work
as leading costs. Counts are sampling observations, not deterministic work counts;
those remain in the prior same-document micro oracle summaries. Call sites may
repeat a function name. No CPU percentage is extrapolated to production scale.

Residual limitation: authoritative open/list still take ~23–24 seconds and health
can still wait ~1 second under this workload. Source reconstruction, full byte
hashing, independent raw/envelope validation, retained journal recovery, repeated
I/O and overlapping callers remain. Browser discovery avoids initial whole-workspace
readiness; it does not remove explicit-open cost. No startup relocation, cache,
coalescing, persistent epoch, journal compaction or acoustic-threshold change.
