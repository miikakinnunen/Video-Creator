/** Owns local image/framing drafts and request ownership; the server owns verification and activation. */
import { useEffect, useReducer, useRef, useState } from "react";
import type { ReactElement } from "react";
import { rightsStatuses, type RightsStatus } from "../assets/index.js";
import type {
  SceneVisualStateDto,
  SceneVisualStateResponseDto,
} from "../shared/scene-image-contracts.js";
import { ShellApiError, type ShellApiClient } from "./api-client.js";
import { sceneImageReducer } from "./scene-image-state.js";

type Fit = "contain" | "cover";
type Draft = {
  readonly file?: File;
  readonly expected: SceneVisualStateDto["expected"];
  readonly replaceAssetId?: string;
  readonly fit: Fit;
};
interface Props {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly scene: SceneVisualStateDto;
  readonly visuals: SceneVisualStateResponseDto;
  readonly disabled: boolean;
  readonly onRefresh: () => Promise<unknown>;
  readonly onBusyChange: (busy: boolean) => void;
}

/** Mount with a project/scene key so local drafts and in-flight ownership cannot cross selections. */
export function SceneImageMediaPanel({
  apiClient,
  projectId,
  scene,
  visuals,
  disabled,
  onRefresh,
  onBusyChange,
}: Props): ReactElement {
  const [draft, setDraft] = useState<Draft>();
  const [url, setUrl] = useState<string>();
  const [decoded, setDecoded] = useState(false);
  const [rights, setRights] = useState<RightsStatus>("unknown");
  const [attribution, setAttribution] = useState("");
  const [rightsNotes, setRightsNotes] = useState("");
  const [previewError, setPreviewError] = useState<string>();
  const [savedPreviewError, setSavedPreviewError] = useState(false);
  const [state, dispatch] = useReducer(sceneImageReducer, {
    projectId,
    sceneId: scene.sceneId,
  });
  const sequence = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = state.mutationToken !== undefined;
  const canAttach =
    scene.canAttach &&
    visuals.approvalCurrent &&
    !visuals.reviewRequired &&
    !!scene.expected &&
    !!apiClient.attachSceneImage;
  const canFrame =
    scene.canChangePresentation &&
    visuals.approvalCurrent &&
    !visuals.reviewRequired &&
    !!scene.expected &&
    !!apiClient.changeSceneImagePresentation;
  const blocked = disabled || busy;
  const assignment = scene.assignment;
  const file = draft?.file;
  useEffect(
    () => () => {
      sequence.current++;
      onBusyChange(false);
    },
    [projectId, scene.sceneId, onBusyChange],
  );
  useEffect(() => {
    setDecoded(false);
    setPreviewError(undefined);
    if (!file) {
      setUrl(undefined);
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  useEffect(() => setSavedPreviewError(false), [assignment?.contentHash]);

  return (
    <div className="vc-scene-image-media">
      <p className="vc-scene-image-media__readiness" data-readiness={scene.readiness}>
        <strong>Visual readiness:</strong> {scene.readiness}. Rights warnings
        are separate from editorial approval and file readiness.
      </p>
      {assignment ? (
        <div className="vc-scene-image-media__saved">
          <h4>Saved assignment</h4>
          {assignment.previewUrl ? (
            <figure>
              <div className="vc-scene-image-media__frame">
                <img
                  src={assignment.previewUrl}
                  alt="Saved scene image"
                  style={{ objectFit: assignment.presentation.fit }}
                  onError={() => setSavedPreviewError(true)}
                />
              </div>
              <figcaption>
                {assignment.width} × {assignment.height} ·{" "}
                {assignment.presentation.fit === "contain" ? "Fit" : "Fill"} ·{" "}
                {assignment.mediaType} · {assignment.byteSize} bytes
              </figcaption>
            </figure>
          ) : (
            <p>
              Saved preview unavailable. Refresh scene state to inspect the
              registered bytes.
            </p>
          )}
          {savedPreviewError ? (
            <p role="alert">
              Saved image preview could not be verified or loaded. Refresh scene
              state; restore missing or altered registered bytes before
              continuing.
            </p>
          ) : null}
          <p className="vc-scene-image-media__identity">
            Asset: {assignment.assetId}
            <br />
            Content: {assignment.contentHash}
          </p>
          <p>
            Rights: {assignment.rightsStatus ?? "unknown"} · Asset review:{" "}
            {assignment.approvalStatus ?? "needs-review"}
          </p>
          {assignment.attribution?.text ? (
            <p>Attribution: {assignment.attribution.text}</p>
          ) : null}
          {assignment.rightsNotes ? (
            <p>Rights notes: {assignment.rightsNotes}</p>
          ) : null}
          {assignment.warnings.map((warning) => (
            <p key={warning.code}>{warning.message}</p>
          ))}
          <button
            type="button"
            disabled={blocked || !canFrame || !!draft || savedPreviewError}
            onClick={() => {
              setDraft({
                expected: scene.expected,
                fit: assignment.presentation.fit,
              });
              dispatch({
                type: "mutation-complete",
                token: "",
                message: undefined,
              });
            }}
          >
            Edit framing
          </button>
        </div>
      ) : (
        <p>No saved image assignment for this scene.</p>
      )}
      {scene.kind === "supplied-image" ? (
        <div>
          <label>
            Choose a static image
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={blocked || !canAttach || savedPreviewError}
              aria-describedby="scene-image-picker-guidance"
              onChange={(event) => {
                const next = event.currentTarget.files?.[0];
                if (!next) return;
                clearDraft();
                if (
                  next.type &&
                  !["image/png", "image/jpeg", "image/webp"].includes(next.type)
                ) {
                  announce(
                    "Choose a static PNG, JPEG or WebP image. Video, animation and SVG are unsupported.",
                  );
                  return;
                }
                if (
                  next.size === 0 ||
                  next.size > visuals.limits.maxEncodedBytes
                ) {
                  announce(
                    `Image byte limit is ${visuals.limits.maxEncodedBytes} bytes. Choose a smaller nonempty image.`,
                  );
                  return;
                }
                setRights("unknown");
                setAttribution("");
                setRightsNotes("");
                setDraft({
                  file: next,
                  expected: scene.expected,
                  replaceAssetId: assignment?.assetId,
                  fit: "contain",
                });
              }}
            />
          </label>
          <p id="scene-image-picker-guidance">
            Static PNG, JPEG or WebP only. Choosing a file is local and does not
            attach it. Saved image intent remains if you cancel selection or
            attachment fails. Maximum {visuals.limits.maxEncodedBytes} bytes;
            the server verifies decoding, dimensions and static content.
          </p>
          {!apiClient.attachSceneImage ? (
            <p>
              Image upload is unavailable. Restart with the current application
              client and backend.
            </p>
          ) : null}
        </div>
      ) : null}
      {draft ? (
        <div className="vc-scene-image-media__draft">
          <h4>{file ? "Unsaved image selection" : "Unsaved framing"}</h4>
          {file && url ? (
            <figure>
              <div className="vc-scene-image-media__frame">
                <img
                  key={url}
                  src={url}
                  alt="Unsaved selected image"
                  style={{ objectFit: draft.fit }}
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    if (
                      !image.naturalWidth ||
                      !image.naturalHeight ||
                      image.naturalWidth > visuals.limits.maxDimension ||
                      image.naturalHeight > visuals.limits.maxDimension ||
                      image.naturalWidth * image.naturalHeight >
                        visuals.limits.maxPixels
                    ) {
                      setDecoded(false);
                      setPreviewError(
                        "Image exceeds decoded dimension or pixel limits. Choose a smaller image.",
                      );
                    } else {
                      setDecoded(true);
                      setPreviewError(undefined);
                    }
                  }}
                  onError={() => {
                    setDecoded(false);
                    setPreviewError(
                      "Image preview could not be decoded. Choose a valid static PNG, JPEG or WebP image.",
                    );
                  }}
                />
              </div>
              <figcaption>
                {file.name} · {file.size} original bytes · local preview only
              </figcaption>
            </figure>
          ) : null}
          {previewError ? <p role="alert">{previewError}</p> : null}
          {!file && assignment?.previewUrl ? (
            <figure>
              <div className="vc-scene-image-media__frame">
                <img
                  src={assignment.previewUrl}
                  alt="Unsaved framing preview"
                  style={{ objectFit: draft.fit }}
                />
              </div>
              <figcaption>
                Local framing preview only. Save framing to update the
                assignment.
              </figcaption>
            </figure>
          ) : null}
          <fieldset disabled={blocked}>
            <legend>Image framing</legend>
            <div className="vc-scene-image-intent__actions">
              {(["contain", "cover"] as const).map((fit) => (
                <label key={fit}>
                  <input
                    type="radio"
                    name={`image-fit-${scene.sceneId}`}
                    checked={draft.fit === fit}
                    onChange={() => setDraft({ ...draft, fit })}
                  />
                  {fit === "contain" ? "Fit" : "Fill"}
                </label>
              ))}
            </div>
          </fieldset>
          <p>
            Fit shows the entire image; Fill center-crops in the same 16:9
            frame. Orientation follows the original image. Original bytes are
            preserved.
          </p>
          {file ? (
            <div>
              <label>
                Rights status
                <select
                  disabled={blocked}
                  value={rights}
                  onChange={(event) =>
                    setRights(event.currentTarget.value as RightsStatus)
                  }
                >
                  {rightsStatuses.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Attribution
                <input
                  disabled={blocked}
                  maxLength={2048}
                  value={attribution}
                  onChange={(event) =>
                    setAttribution(event.currentTarget.value)
                  }
                />
              </label>
              <label>
                Rights notes
                <textarea
                  disabled={blocked}
                  maxLength={2048}
                  value={rightsNotes}
                  onChange={(event) =>
                    setRightsNotes(event.currentTarget.value)
                  }
                />
              </label>
              <p>
                Uploading does not establish a license or approve the asset. New
                uploads start as needs-review.
              </p>
            </div>
          ) : null}
          <div className="vc-scene-image-intent__actions">
            <button
              type="button"
              disabled={
                blocked ||
                !draft.expected ||
                (file ? !canAttach || !decoded : !canFrame)
              }
              onClick={() => void commit()}
            >
              {file
                ? draft.replaceAssetId
                  ? "Replace image"
                  : "Attach image"
                : "Save framing"}
            </button>
            <button type="button" disabled={busy} onClick={clearDraft}>
              {file ? "Cancel image selection" : "Cancel framing"}
            </button>
          </div>
        </div>
      ) : null}
      {state.message ? <p role="status">{state.message}</p> : null}
      <button type="button" disabled={blocked} onClick={() => void refresh()}>
        Refresh scene state
      </button>
    </div>
  );

  function clearDraft(): void {
    setDraft(undefined);
    setPreviewError(undefined);
    if (fileInput.current) fileInput.current.value = "";
  }
  function announce(message: string): void {
    const token = `notice-${++sequence.current}`;
    dispatch({ type: "mutation-start", token });
    dispatch({ type: "mutation-complete", token, message });
  }
  async function refresh(): Promise<void> {
    const owner = ++sequence.current;
    const token = String(owner);
    dispatch({ type: "mutation-start", token });
    onBusyChange(true);
    try {
      await onRefresh();
      if (sequence.current === owner) {
        clearDraft();
        dispatch({
          type: "mutation-complete",
          token,
          message:
            "Scene state refreshed. Review the saved assignment before choosing an image again.",
        });
      }
    } catch {
      if (sequence.current === owner)
        dispatch({
          type: "mutation-complete",
          token,
          message:
            "Scene state could not be refreshed. Previous evidence remains; retry refresh before attaching.",
        });
    } finally {
      if (sequence.current === owner) {
        dispatch({ type: "mutation-complete", token });
        onBusyChange(false);
      }
    }
  }
  async function commit(): Promise<void> {
    if (
      !draft?.expected ||
      blocked ||
      (file ? !canAttach || !decoded : !canFrame)
    )
      return;
    const owner = ++sequence.current;
    const token = String(owner);
    dispatch({ type: "mutation-start", token });
    onBusyChange(true);
    let accepted = false;
    try {
      const target = {
        sceneId: scene.sceneId,
        requirementId: scene.requirementId,
        expected: draft.expected,
        presentation: { fit: draft.fit },
      };
      if (file)
        await apiClient.attachSceneImage!(
          projectId,
          {
            ...target,
            ...(draft.replaceAssetId
              ? { replaceAssetId: draft.replaceAssetId }
              : {}),
            asset: {
              type: "uploaded-asset",
              rightsStatus: rights,
              approvalStatus: "needs-review",
              ...(attribution.trim()
                ? { attribution: { text: attribution.trim() } }
                : {}),
              ...(rightsNotes.trim()
                ? { rightsNotes: rightsNotes.trim() }
                : {}),
            },
          },
          file,
        );
      else await apiClient.changeSceneImagePresentation!(projectId, target);
      if (sequence.current !== owner) return;
      accepted = true;
      clearDraft();
      await onRefresh();
      if (sequence.current === owner)
        dispatch({
          type: "mutation-complete",
          token,
          message: file
            ? "Image attached and saved. Review the refreshed assignment and rights warnings."
            : "Framing saved. Review the refreshed assignment.",
        });
    } catch (error) {
      if (sequence.current !== owner) return;
      dispatch({
        type: "mutation-complete",
        token,
        message: accepted
          ? "Change was saved, but current state could not be refreshed. Refresh scene state before continuing."
          : imageFailure(error),
      });
    } finally {
      if (sequence.current === owner) {
        dispatch({ type: "mutation-complete", token });
        onBusyChange(false);
      }
    }
  }
}
function imageFailure(error: unknown): string {
  if (
    error instanceof ShellApiError &&
    error.payload &&
    typeof error.payload === "object" &&
    "issues" in error.payload &&
    Array.isArray(error.payload.issues)
  ) {
    return (
      error.payload.issues
        .map((issue: { message?: string; recovery?: string }) =>
          [issue.message, issue.recovery].filter(Boolean).join(" "),
        )
        .join(" ") ||
      "Image operation failed. Refresh and review before retrying."
    );
  }
  return error instanceof Error
    ? error.message
    : "Image operation failed. Refresh and review before retrying. The saved assignment is preserved.";
}
