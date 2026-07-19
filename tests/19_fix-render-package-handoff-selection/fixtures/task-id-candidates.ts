/** Deterministic task ID source for collision and exhaustion contract tests. */
export interface TaskIdCandidateFixture {
  /** Candidate supplier injected into the public handoff service. */
  readonly createId: () => string;
  /** Number of candidates requested so far. */
  readonly calls: () => number;
}

/**
 * Returns candidates in order and repeats the final candidate after exhaustion.
 * Repetition lets bounded-retry tests fail deterministically instead of relying
 * on randomness or wall-clock timing.
 */
export function createTaskIdCandidateFixture(candidates: readonly [string, ...string[]]): TaskIdCandidateFixture {
  let index = 0;
  return {
    createId() {
      const candidate = candidates[Math.min(index, candidates.length - 1)];
      index += 1;
      return candidate;
    },
    calls: () => index
  };
}
