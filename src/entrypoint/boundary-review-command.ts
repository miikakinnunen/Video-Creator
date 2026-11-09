/** Scriptable review operations use the same injected runtime as HTTP. */
import type { BoundaryReviewCommandInput, BoundaryReviewCommandResult } from "./boundary-review-command-contract.js";
import type { ConfirmBoundaryReviewInput, RevokeBoundaryReviewInput, ReadBoundaryAudioInput, BoundaryReviewBlocked } from "../shared/boundary-review-contracts.js";
import { boundaryDiagnostic } from "../timeline/boundary-acoustic-policy.js";
import { hashText } from "../schemas/manifest-serialization.js";
export async function runBoundaryReviewCommand(input?: BoundaryReviewCommandInput): Promise<BoundaryReviewCommandResult> {
  const failed = (code: "boundary-review-invalid-command" | "boundary-review-unavailable", reason: BoundaryReviewBlocked["reason"], message: string): BoundaryReviewCommandResult => ({ ok: false, code,
    data: { status: "blocked", reason, issues: [boundaryDiagnostic({ bindingHash: hashText(message), code: reason === "invalid-request" ? "invalid-measurements" : "runtime-unavailable", affected: [], message,
      remediation: "Use read, confirm, revoke or preview with the configured timeline review service and current source/revision identities." })] } });
  if (!input || !["read", "confirm", "revoke", "preview"].includes(input.command))
    return failed("boundary-review-invalid-command", "invalid-request", "Choose a supported boundary review command.");
  const { command, service, ...request } = input;
  if (!service) return failed("boundary-review-unavailable", "unavailable", "Inject the configured timeline boundary review service.");
  try {
    const data = command === "read" ? await service.readBoundaryReview(request)
      : command === "confirm" ? await service.confirmBoundaryReview(request as ConfirmBoundaryReviewInput)
        : command === "revoke" ? await service.revokeBoundaryReview(request as RevokeBoundaryReviewInput)
          : await service.readBoundaryAudio(request as ReadBoundaryAudioInput);
    return { ok: data.status !== "blocked", code: `boundary-review-${command}`, data };
  } catch { return failed("boundary-review-unavailable", "unavailable", "Boundary review service failed. Reload current source and review state before explicitly retrying."); }
}
