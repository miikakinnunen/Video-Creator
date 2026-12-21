/** Presents a server-reviewed complete assignment set; never infers carry-forward eligibility. */
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import type { GeneratedAttachmentResponseDto } from "../shared/generated-result-contracts.js";
import type {
  SceneImageReviewResponseDto,
  SceneVisualStateResponseDto,
} from "../shared/scene-image-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";
interface Props {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly visuals: SceneVisualStateResponseDto;
  readonly disabled: boolean;
  readonly onRefresh: () => Promise<unknown>;
  readonly onBusyChange: (busy: boolean) => void;
  readonly onGeneratedAttachment?: (attachment: GeneratedAttachmentResponseDto) => void;
}
type Review = Extract<SceneImageReviewResponseDto, { status: "review" }>;
const reviewReasonLabels: Record<Review["entries"][number]["reason"], string> = {
  "unchanged-verified": "Saved assignment verified",
  "requirement-changed": "Visual requirement changed",
  "history-unavailable": "Previous storyboard requirement could not be verified",
  "fulfillment-unverified": "Saved visual assignment could not be verified",
  unresolved: "No saved visual assignment",
};

export function SceneImageReconciliationPanel({
  apiClient,
  projectId,
  visuals,
  disabled,
  onRefresh,
  onBusyChange,
  onGeneratedAttachment,
}: Props): ReactElement | null {
  const [review, setReview] = useState<{
    value: Review;
    base: SceneVisualStateResponseDto;
  }>();
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const epoch = useRef(0);
  useEffect(
    () => () => {
      epoch.current++;
      onBusyChange(false);
    },
    [projectId, onBusyChange],
  );
  if (!visuals.reviewRequired && !review && !message) return null;
  const blocked = disabled || busy;
  const stale =
    !!review && JSON.stringify(review.base) !== JSON.stringify(visuals);
  const eligible = review?.value.entries.filter((entry) => entry.canCarryForward) ?? [];
  const ineligible = review?.value.entries.filter((entry) => !entry.canCarryForward) ?? [];
  return (
    <section aria-label="Visual assignment review">
      <h4>Visual assignments need review</h4>
      <p>
        Reapproval does not carry assignments automatically. Only selected,
        unchanged and verified assignments carry forward; changed, new and
        unselected requirements remain unresolved. Historical versions and image
        bytes are preserved.
      </p>
      <button
        type="button"
        disabled={
          blocked ||
          !visuals.approvalCurrent ||
          !apiClient.reviewSceneImages ||
          !apiClient.reconcileSceneImages
        }
        onClick={() => void load()}
      >
        Review visual assignments
      </button>
      {review ? (
        <div>
          {!review.value.historyAvailable ? (
            <p>
              Historical Storyboard evidence is unavailable. Carry-forward is
              blocked; restore history or explicitly reset current assignments.
            </p>
          ) : null}
          {stale ? (
            <p role="alert">
              State changed after this review. Review visual assignments again
              before confirming.
            </p>
          ) : null}
          {eligible.length === 0 ? <p>No scenes are eligible to carry forward.</p> : (
            <fieldset disabled={blocked || stale}>
              <legend>Eligible scenes ({eligible.length})</legend>
              <button
                type="button"
                disabled={selected.length === eligible.length}
                onClick={() => setSelected(eligible.map((entry) => entry.sceneId))}
              >
                Select all eligible scenes
              </button>
              {eligible.map((entry) => (
                <div key={entry.sceneId}>
                  <label>
                    <input
                      type="checkbox"
                      checked={selected.includes(entry.sceneId)}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setSelected((previous) =>
                          checked
                            ? [...previous, entry.sceneId]
                            : previous.filter((id) => id !== entry.sceneId),
                        );
                      }}
                    />
                    {`Carry forward ${entry.sceneId}`}
                  </label>
                </div>
              ))}
            </fieldset>
          )}
          {ineligible.length > 0 ? (
            <details>
              <summary>Scenes that can’t be carried forward ({ineligible.length})</summary>
              <ul>
                {ineligible.map((entry) => (
                  <li key={entry.sceneId}>
                    <p>{entry.sceneId} · {reviewReasonLabels[entry.reason]}</p>
                    {entry.issues.map((issue) => (
                      <p key={issue.code}>
                        {issue.message} {issue.recovery}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          <button
            type="button"
            disabled={blocked || stale || !review.value.historyAvailable}
            onClick={() => void commit("carry-forward")}
          >
            Confirm reviewed assignments
          </button>
          <fieldset disabled={blocked || stale}>
            <legend>Reset current coverage</legend>
            <label>
              <input
                type="checkbox"
                checked={reset}
                onChange={(event) => setReset(event.currentTarget.checked)}
              />
              I reviewed the reset: current assignments become unresolved;
              historical records and image bytes remain.
            </label>
          </fieldset>
          <button
            type="button"
            disabled={blocked || stale || !reset}
            onClick={() => void commit("reset")}
          >
            Reset current assignments
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setReview(undefined);
              setMessage(undefined);
            }}
          >
            Cancel assignment review
          </button>
        </div>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
    </section>
  );
  async function load(): Promise<void> {
    const owner = ++epoch.current;
    setBusy(true);
    onBusyChange(true);
    setMessage(undefined);
    try {
      const result = await apiClient.reviewSceneImages!(projectId);
      if (owner !== epoch.current) return;
      if (result.status === "blocked") {
        setMessage(
          result.issues
            .map((i) => `${i.message} ${i.recovery ?? ""}`)
            .join(" "),
        );
        return;
      }
      setReview({ value: result, base: visuals });
      setSelected([]);
      setReset(false);
    } catch (error) {
      if (owner === epoch.current) setMessage(failure(error));
    } finally {
      if (owner === epoch.current) {
        setBusy(false);
        onBusyChange(false);
      }
    }
  }
  async function commit(mode: "carry-forward" | "reset"): Promise<void> {
    if (
      !review ||
      blocked ||
      stale ||
      (mode === "reset" ? !reset : !review.value.historyAvailable)
    )
      return;
    const owner = ++epoch.current;
    setBusy(true);
    onBusyChange(true);
    setMessage(undefined);
    let accepted = false;
    try {
      const saved = await apiClient.reconcileSceneImages!(projectId, {
        expected: review.value.expected,
        mode,
        reviewed:
          mode === "reset"
            ? []
            : review.value.entries
                .filter(
                  (entry) =>
                    selected.includes(entry.sceneId) && entry.canCarryForward,
                )
                .map(({ sceneId, requirementId }) => ({
                  sceneId,
                  requirementId,
                })),
      });
      if (owner !== epoch.current) return;
      accepted = true;
      if (saved.generatedAttachment !== undefined) onGeneratedAttachment?.(saved.generatedAttachment);
      setReview(undefined);
      await onRefresh();
      if (owner === epoch.current)
        setMessage(
          "Visual assignments saved. Review unresolved scenes before creating a fresh package request. No authoring was launched.",
        );
    } catch (error) {
      if (owner === epoch.current)
        setMessage(
          accepted
            ? "Assignments were saved, but refresh failed. Refresh Storyboard before continuing."
            : failure(error),
        );
    } finally {
      if (owner === epoch.current) {
        setBusy(false);
        onBusyChange(false);
      }
    }
  }
}
function failure(error: unknown): string {
  if (
    error instanceof ShellApiError &&
    error.payload &&
    typeof error.payload === "object" &&
    "issues" in error.payload &&
    Array.isArray(error.payload.issues)
  )
    return error.payload.issues
      .map((i: { message?: string; recovery?: string }) =>
        [i.message, i.recovery].filter(Boolean).join(" "),
      )
      .join(" ");
  return error instanceof Error
    ? error.message
    : "Assignment review failed. Refresh and review again; no automatic retry was attempted.";
}
