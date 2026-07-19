/**
 * Browser-safe identity constants for the pinned representative production proof.
 *
 * Keep this module free of runtime imports so UI code can identify the sample
 * project without pulling server-side validation and hashing dependencies into
 * the browser bundle.
 */

/** Stable project identity used by the pinned representative production proof. */
export const representativeSampleProjectId = "8e3a31e8-3a7d-4ffc-b736-84b1e51b2957" as const;
