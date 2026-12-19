/**
 * React application composition for the local operator shell.
 * This module owns browser-visible workflow rendering and action wiring, but it
 * delegates backend communication to an injected API client.
 */
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ReactElement } from "react";

import { QualityReportPanel } from "./quality-report-panel.js";
import { NumericSpeechPanel } from "./numeric-speech-panel.js";
import { isNumericSpeechIssueCode } from "../shared/numeric-speech-issues.js";
import { BoundaryReviewTransition, type SavedBoundaryReview } from "./boundary-review-panel.js";
import { representativeSampleProjectId } from "../production-workflow/representative-sample-identity.js";
import { initialShellAppState, shellAppReducer } from "./app-state.js";
import type { ShellAppState, ShellPackageMutationFeedback } from "./app-state.js";
import { usePackageAction, type PackageActionState, type PackageMutationRunner } from "./use-package-action.js";
import { useWorkflowAction, type WorkflowActionReconciler } from "./use-workflow-action.js";
import { WorkflowActionFeedback } from "./workflow-action-feedback.js";
import { observeWorkflowRead, reconcileWorkflowAction, type WorkflowReadKind } from "./workflow-reconciliation.js";
import { PackageEvidencePanel, type PackageEvidenceFreshness } from "./package-evidence-panel.js";
import { assessmentRecord, isAssessmentStatus, trackAssessment, defaultAssessmentTrackingOptions, type AssessmentObservation, type AssessmentTrackingOptions } from "./assessment-tracker.js";
import { isActiveRenderAttempt, readObservedRenderAttempt, useRenderObservation, type TrackedRenderAttempt } from "./use-render-observation.js";
import { useRenderRefresh } from "./use-render-refresh.js";
import { ShellApiError } from "./api-client.js";
import type { ShellApiClient } from "./api-client.js";
import { CaptionWarningPlayer } from "./caption-warning-player.js";
import { loadStageData, observeStageData } from "./workflow-stage-read.js";
import { fullDashboardReadBudgetMs, inspectionWorkflowReadBudgetMs, lightWorkflowReadBudgetMs, readWithDeadline, workflowReadDelayMs } from "./read-with-deadline.js";
import { workflowReadErrorMessage, workflowReadFailure } from "./workflow-read-error.js";
import { SceneImageIntentPanel } from "./scene-image-intent-panel.js";
import { GeneratedStoryboardReviewPanel, useGeneratedStoryboardReview } from "./generated-storyboard-review.js";
import { LinkedNarrationEditor } from "./linked-narration-editor.js";
import { isSceneVisualStateResponse } from "../shared/scene-image-contracts.js";
import {
  ActionableFeedback,
  ActionGroup,
  InspectorRegion,
  ProjectCard,
  DiscoveryProjectCard,
  RecoveryNotice,
  SelectedStageComposition,
  WorkflowStep,
  WorkspaceShell
} from "./presentation-components.js";
import {
  presentQualityOutput,
  presentPackageLifecycle,
  presentRenderAttempt,
  type PackagePresentationAction,
  type PackagePresentationActionId
} from "./production-workflow-presentation.js";
import {
  presentPendingWorkflow,
  presentWorkflow,
  type WorkflowDisplayStatus,
  type WorkflowPresentation
} from "./workflow-presentation.js";
import {
  reviewableArtifactStageIds,
  placeholderStageIds,
  shellStageIds,
  type ShellNarrationReadinessDto,
  type ShellNarrationBoundaryOutcome,
  type ShellBoundaryReviewTransition,
  type ShellNarrationIssueDto,
  type ShellNarrationWarningDto,
  type ShellNarrationActionOutcomeDto,
  type ShellNarrationMutationResponseDto,
  type ShellNarrationSegmentPreviewDto,
  type ShellNarrationStageDto,
  type ShellDashboardDto,
  type ShellEditableFieldDto,
  type ShellReviewFlagDto,
  type ShellRecoveryDestinationDto,
  type ShellRecoverySection,
  type ShellInvalidProjectDto,
  type ShellProjectSummaryDto,
  type ShellProductionWorkflowDto,
  type ShellRecoveryChoiceKind,
  type ShellRecoveryDto,
  type ReviewableArtifactStageId,
  type PlaceholderStageId,
  type ShellStageId
} from "../shared/index.js";

const outputRefreshBudgetMs = 5_000;

type StageReadLeg = "dashboard" | "stage";
type StageReadFailures = Partial<Record<StageReadLeg, ReturnType<typeof workflowReadFailure>>>;
interface StageReadAdvance {
  readonly navigation: number;
  readonly select: (dashboard: ShellDashboardDto) => ShellStageId;
  readonly destination?: ShellStageId;
}
interface StageReadFeedback {
  readonly generation: number;
  readonly projectId: string;
  readonly stageId: ShellStageId;
  readonly taskId: string | undefined;
  readonly pending?: StageReadLeg;
  readonly delayed?: boolean;
  readonly failures: StageReadFailures;
  readonly advance?: StageReadAdvance;
}

function mountedProjectId(state: ShellAppState): string | undefined {
  return state.workspace?.projectId ?? state.dashboard?.project.projectId;
}

/** Props required to render the local shell app. */
export interface AppProps {
  /** API client dependency used for all backend route calls. */
  readonly apiClient: ShellApiClient;
  /** Poll cadence for non-terminal render attempts; injectable for deterministic tests. */
  readonly renderPollIntervalMs?: number;
  /** Assessment/report reconciliation cadence; injectable for deterministic tests. */
  readonly assessmentPollIntervalMs?: number;
  /** Elapsed execution and publication budgets; injectable for deterministic tests. */
  readonly assessmentExecutionBudgetMs?: number;
  readonly assessmentPublicationBudgetMs?: number;
}

/**
 * Renders the local operator shell.
 *
 * @param props - App dependencies, including the injected shell API client.
 * @returns Browser workflow UI rooted at the project browser.
 */
export function App({
  apiClient,
  renderPollIntervalMs = 1_000,
  assessmentPollIntervalMs = 500,
  assessmentExecutionBudgetMs = defaultAssessmentTrackingOptions.executionBudgetMs,
  assessmentPublicationBudgetMs = defaultAssessmentTrackingOptions.publicationBudgetMs
}: AppProps): ReactElement {
  const [state, dispatch] = useReducer(shellAppReducer, initialShellAppState);
  const selectedProjectId = mountedProjectId(state);
  const hasSelectedStage = state.dashboard !== undefined || state.stageSelectedByOperator === true;
  const currentState = useRef(state);
  currentState.current = state;
  const stageReadSequence = useRef(0);
  const stageObservation = useRef<AbortController | undefined>(undefined);
  const dashboardObservation = useRef<AbortController | undefined>(undefined);
  const backgroundDashboardObservation = useRef<AbortController | undefined>(undefined);
  const [stageReadFeedback, setStageReadFeedback] = useState<StageReadFeedback>();
  const visibleRenderRefresh = useRef<{ readonly scope: object; readonly sequence: number } | undefined>(undefined);
  const adoptedStageRead = useRef<{ projectId: string; stageId: ShellStageId; taskId?: string; generation: number } | undefined>(undefined);
  const [navigationTarget, setNavigationTarget] = useState<{
    projectId: string; stageId: ShellStageId; targetId: string; fallbackToPanel: boolean
  }>();
  useEffect(() => {
    if (navigationTarget === undefined) return;
    if (navigationTarget.projectId !== selectedProjectId || navigationTarget.stageId !== state.selectedStage) {
      setNavigationTarget(undefined);
      return;
    }
    if (state.stageData === undefined && !(navigationTarget.fallbackToPanel &&
      (state.routeError !== undefined || (stageReadFeedback?.generation === stageReadSequence.current &&
        stageReadFeedback.stageId === state.selectedStage && stageReadFeedback.failures.stage !== undefined)))) return;
    const element = document.getElementById(navigationTarget.targetId)
      ?? (navigationTarget.fallbackToPanel ? document.getElementById(stagePanelId(navigationTarget.stageId)) : null);
    if (!element) return;
    element.focus();
    element.scrollIntoView?.({ block: "start" });
    setNavigationTarget(undefined);
  }, [navigationTarget, selectedProjectId, state.selectedStage, state.stageData, state.routeError, stageReadFeedback]);
  const assessmentActionSequence = useRef(0);
  const assessmentHistory = useRef(new Map<string, AssessmentObservation>());
  const assessmentResume = useRef<(() => Promise<void>) | undefined>(undefined);
  const assessmentTrackingOptions: AssessmentTrackingOptions = { ...defaultAssessmentTrackingOptions, initialIntervalMs: assessmentPollIntervalMs, executionBudgetMs: assessmentExecutionBudgetMs, publicationBudgetMs: assessmentPublicationBudgetMs };
  const [projectQuery, setProjectQuery] = useState("");
  const [browserValidation, setBrowserValidation] = useState<string | undefined>();
  const [workflowNavigationOpen, setWorkflowNavigationOpen] = useState(isWideViewport);
  // Keep the submission guard synchronous and scoped to the project across tab changes.
  const narrationActions = useRef(new Map<string, string>());
  const [narrationPending, setNarrationPending] = useState<ReadonlyMap<string, string>>(() => new Map());
  const requestSequence = useRef(0);
  const navigationRequest = useRef(0);
  const projectOpen = useRef<AbortController | undefined>(undefined);
  const workflowRequest = useRef(0);
  const workflowStageNavigation = useRef(0);
  const actionNavigation = () => Math.max(navigationRequest.current, workflowStageNavigation.current);

  async function refreshProjects(isActive: () => boolean = () => true): Promise<void> {
    const requestId = ++requestSequence.current;
    dispatch({ type: "load-projects-start", requestId });
    try {
      const projectList = await apiClient.discoverProjects();
      if (isActive()) dispatch({ type: "load-projects-success", projectList, requestId });
    } catch (error) {
      if (isActive()) dispatch({ type: "load-projects-error", message: safeShellErrorMessage(error), requestId });
    }
  }

  function returnToBrowser(): void {
    setNavigationTarget(undefined);
    navigationRequest.current = ++requestSequence.current;
    projectOpen.current?.abort();
    dashboardObservation.current?.abort();
    stageObservation.current?.abort();
    renderTracking.clear();
    writePackageTaskIdToUrl(undefined, "replace");
    dispatch({ type: "return-to-browser", requestId: navigationRequest.current });
  }

  useEffect(() => {
    let active = true;
    void refreshProjects(() => active);

    return () => {
      active = false;
      navigationRequest.current = ++requestSequence.current;
      projectOpen.current?.abort();
      dashboardObservation.current?.abort();
      stageObservation.current?.abort();
    };
  }, [apiClient]);

  const workflowAction = useWorkflowAction({
    projectId: selectedProjectId, stageId: state.selectedStage, navigation: actionNavigation(),
    projectNavigation: navigationRequest.current, recommendedStage: state.dashboard?.project.lastValidStage
  }, refreshActionWorkflow);
  const renderTracking = useRenderObservation(apiClient.readRenderAttemptObservation, selectedProjectId, renderPollIntervalMs);
  const { seed: seedRenderObservation, version: renderObservationVersion } = renderTracking;
  const terminalAttempt = renderTracking.observation?.phase === "terminal" ? renderTracking.observation.attempt : undefined;
  const terminalAttemptId = terminalAttempt?.attemptId;
  const latestTerminalAttempt = useRef(terminalAttempt);
  latestTerminalAttempt.current = terminalAttempt;
  const packageTaskSelection = state.packageTaskSelection;
  const selectedPackageTaskId = packageTaskSelection !== undefined && packageTaskSelection.projectId === selectedProjectId
    ? packageTaskSelection.taskId
    : undefined;
  const packageMutationFeedback = state.packageMutationFeedback !== undefined &&
    state.packageMutationFeedback.projectId === selectedProjectId &&
    state.packageMutationFeedback.taskId === selectedPackageTaskId
    ? state.packageMutationFeedback
    : undefined;
  const packageWorkflow = readProductionWorkflowStageData(state.stageData);
  const currentPackageReadiness = packageWorkflow?.packageReadiness.state === "available" && isRecord(packageWorkflow.packageReadiness.value) ? packageWorkflow.packageReadiness.value : undefined;
  const currentPackagePreview = packageWorkflow?.packagePreview.state === "available" && isRecord(packageWorkflow.packagePreview.value) ? packageWorkflow.packagePreview.value : undefined;
  const packageAction = usePackageAction({
    apiClient,
    readinessGeneration: () => stageReadSequence.current,
    beginReadiness: () => {
      const generation = ++stageReadSequence.current;
      dispatch({ type: "package-readiness-start" });
      return () => generation === stageReadSequence.current;
    },
    beginDashboard: () => {
      const generation = ++requestSequence.current;
      workflowRequest.current = generation;
      return () => generation === workflowRequest.current;
    },
    evidence: packageWorkflow,
    context: { projectId: selectedProjectId, taskId: selectedPackageTaskId, stageId: state.selectedStage,
      navigation: state.navigationRequest ?? 0,
      packageIdentity: readPackageIdentity(currentPackageReadiness) ?? readPackageIdentity(currentPackagePreview) },
    onReadiness: (value, taskId) => dispatch({ type: "package-readiness-result", value, taskId }),
    onDashboard: (dashboard, taskId) => dispatch({ type: "package-dashboard-result", dashboard, taskId, requestId: ++requestSequence.current }),
    errorMessage: safeShellErrorMessage
  });

  useEffect(() => {
    if (selectedProjectId === undefined || !hasSelectedStage) {
      return;
    }

    const adopted = adoptedStageRead.current;
    adoptedStageRead.current = undefined;
    // The preceding read already loaded evidence for this exact selection.
    if (adopted?.projectId === selectedProjectId && adopted.stageId === state.selectedStage
      && adopted.taskId === selectedPackageTaskId && adopted.generation === stageReadSequence.current) return;

    if (latestTerminalAttempt.current !== undefined && (state.selectedStage === "render" || state.selectedStage === "outputs")) return;
    void readSelectedStage(selectedProjectId, state.selectedStage, selectedPackageTaskId, ["stage"]);
    return () => stageObservation.current?.abort();
  }, [apiClient, hasSelectedStage, renderObservationVersion, seedRenderObservation, selectedPackageTaskId, selectedProjectId, state.selectedStage]);

  async function readSelectedStage(
    projectId: string,
    stageId: ShellStageId,
    taskId: string | undefined,
    legs: readonly StageReadLeg[],
    previousFailures: StageReadFailures = {},
    advance?: StageReadAdvance
  ): Promise<unknown> {
    stageObservation.current?.abort();
    const lifetime = new AbortController();
    stageObservation.current = lifetime;
    const sequence = ++stageReadSequence.current;
    const projectNavigation = navigationRequest.current;
    const observationVersion = renderObservationVersion.current;
    const ownsStage = () => !lifetime.signal.aborted && stageReadSequence.current === sequence &&
      navigationRequest.current === projectNavigation &&
      mountedProjectId(currentState.current) === projectId && currentState.current.selectedStage === stageId &&
      currentState.current.packageTaskSelection?.taskId === taskId;
    const failures = { ...previousFailures };
    const canAdvance = () => advance?.navigation === actionNavigation();
    let destination = canAdvance() ? advance?.destination : undefined;
    const publish = (pending?: StageReadLeg, delayed = false) => {
      if (ownsStage()) setStageReadFeedback({ generation: sequence, projectId, stageId, taskId, pending, delayed,
        failures: { ...failures }, advance: advance === undefined ? undefined : { ...advance, destination } });
    };

    dispatch({ type: "stage-observation-start" });
    const requested = [...legs];
    let dashboardCurrent = !requested.includes("dashboard");
    let evidence: unknown;
    try {
      for (const leg of requested) {
        if (!ownsStage()) break;
        delete failures[leg];
        publish(leg);
        const onDelayed = () => publish(leg, true);
        try {
          if (leg === "dashboard") {
            const dashboard = await readRefreshDashboard(projectId, projectNavigation, onDelayed);
            dashboardCurrent = dashboard !== undefined;
            if (dashboard !== undefined && advance !== undefined && canAdvance()) {
              destination = advance.select(dashboard);
              if (destination !== stageId && !requested.includes("stage")) requested.push("stage");
            }
          } else {
            const target = canAdvance() ? destination ?? stageId : stageId;
            const stageData = await observeStageData(apiClient, projectId, target, taskId, lifetime.signal, onDelayed);
            if (!ownsStage()) break;
            if (target !== stageId && !canAdvance()) break;
            evidence = stageData;
            if (target === "render") {
              seedRenderObservation(projectId, readExactRenderAttempt(stageData, projectId), { version: observationVersion });
            }
            if (target === stageId) {
              dispatch({ type: "stage-observation-success", stageData });
              if (target === "outputs") {
                const readiness = readProductionWorkflowStageData(stageData)?.packageReadiness;
                if (readiness?.state === "unavailable" && readiness.code.startsWith("inspection-")) {
                  failures[leg] = { message: readiness.message, operatorVisible: true };
                }
              }
            } else {
              adoptedStageRead.current = { projectId, stageId: target, taskId, generation: sequence };
              dispatch({ type: "workflow-action-advance", projectId, expectedStage: stageId, stageId: target, stageData });
            }
          }
        } catch (error) {
          if (ownsStage()) failures[leg] = workflowReadFailure(error);
        }
      }
      // Action callers use the return value to confirm a complete workflow refresh.
      // Stage evidence can still be published when the dashboard read fails.
      return dashboardCurrent ? evidence : undefined;
    } finally {
      publish();
      if (stageObservation.current === lifetime) stageObservation.current = undefined;
    }
  }

  async function readRefreshDashboard(
    projectId: string, navigation: number, onDelayed?: () => void, mode: "background" | "refresh" = "refresh"
  ): Promise<ShellDashboardDto | undefined> {
    if (navigationRequest.current !== navigation || mountedProjectId(currentState.current) !== projectId) return;
    dashboardObservation.current?.abort();
    const lifetime = new AbortController();
    dashboardObservation.current = lifetime;
    if (mode === "background") backgroundDashboardObservation.current = lifetime;
    const requestId = ++requestSequence.current;
    workflowRequest.current = requestId;
    dispatch({ type: "workflow-refresh-start", requestId, background: mode === "background" });
    const ownsDashboard = () => !lifetime.signal.aborted &&
      navigationRequest.current === navigation && workflowRequest.current === requestId &&
      mountedProjectId(currentState.current) === projectId &&
      requestId >= (currentState.current.projectRevisions?.[projectId] ?? 0);
    try {
      const dashboard = await readWithDeadline(signal => apiClient.openProject(projectId, { signal }),
        lifetime.signal, fullDashboardReadBudgetMs, { delayMs: workflowReadDelayMs,
          onDelayed: () => { if (ownsDashboard()) onDelayed?.(); } });
      if (!ownsDashboard()) return;
      if (dashboard.project.projectId !== projectId) throw new Error("The dashboard response belongs to another project.");
      dispatch({ type: mode === "background" ? "background-dashboard-result" : "workflow-action-dashboard-result", dashboard, requestId });
      return dashboard;
    } catch (error) {
      if (!ownsDashboard()) return;
      if (mode === "refresh") throw error;
      dispatch({ type: "background-dashboard-error", projectId, message: workflowReadErrorMessage(error), requestId });
    } finally {
      if (dashboardObservation.current === lifetime) dashboardObservation.current = undefined;
      if (backgroundDashboardObservation.current === lifetime) backgroundDashboardObservation.current = undefined;
    }
  }

  useEffect(() => {
    const workspace = state.workspace;
    if (workspace === undefined || state.navigationRequest === undefined) return;
    void readRefreshDashboard(workspace.projectId, state.navigationRequest, undefined, "background");
  }, [apiClient, state.navigationRequest, state.workspace]);

  const terminalScope = useMemo(() => terminalAttemptId === undefined || selectedProjectId === undefined ? undefined : {
    apiClient, projectId: selectedProjectId, attemptId: terminalAttemptId
  }, [apiClient, selectedProjectId, terminalAttemptId]);
  const visibleScope = useMemo(() => terminalScope !== undefined && (state.selectedStage === "render" || state.selectedStage === "outputs")
    ? { ...terminalScope, stageId: state.selectedStage, taskId: selectedPackageTaskId }
    : undefined, [selectedPackageTaskId, state.selectedStage, terminalScope]);

  const dashboardRefresh = useRenderRefresh(terminalScope, fullDashboardReadBudgetMs, () => {
    const requestId = ++requestSequence.current;
    const workflowAtStart = workflowRequest.current;
    const isCurrent = bindTerminalRefresh(() => workflowAtStart === workflowRequest.current);
    return { isCurrent, read: async (signal, mayPublish) => {
      const projectId = terminalScope!.projectId;
      const dashboard = await apiClient.openProject(projectId, { signal });
      if (!mayPublish()) return;
      if (dashboard.project.projectId !== projectId) throw new Error("The dashboard response belongs to another project.");
      backgroundDashboardObservation.current?.abort();
      dispatch({ type: "render-refresh-dashboard", dashboard, requestId });
    } };
  });

  const evidenceRefresh = useRenderRefresh(visibleScope, inspectionWorkflowReadBudgetMs, () => {
    const scope = visibleScope!;
    const isCurrent = claimVisibleRenderRefresh(scope);
    const observationVersion = renderObservationVersion.current;
    return { isCurrent, read: async (signal, mayPublish) => {
      const workflow = await apiClient.readProductionWorkflow(scope.projectId, scope.taskId,
        { includeRender: scope.stageId === "render", signal });
      if (!mayPublish()) return;
      if (workflow.projectId !== scope.projectId) throw new Error("The workflow response belongs to another project.");
      const { render, ...productionWorkflow } = workflow;
      const refreshedAttempt = readObservedRenderAttempt(readExactRenderAttempt({ ...render, productionWorkflow }, scope.projectId));
      const sameAttempt = refreshedAttempt?.attemptId === scope.attemptId;
      const attemptIsCurrent = refreshedAttempt !== undefined && (!sameAttempt || refreshedAttempt.status === terminalAttempt?.status);
      if (scope.stageId === "render" && attemptIsCurrent) {
        seedRenderObservation(scope.projectId, refreshedAttempt, { version: observationVersion });
      }
      const stagePatch = scope.stageId === "render" && render !== undefined ? { ...render } : undefined;
      const inspectionIssue = stagePatch?.preflight?.state === "blocked"
        ? stagePatch.preflight.data.blockingIssues.find(({ code }) => code.startsWith("inspection-")) : undefined;
      if (stagePatch !== undefined && inspectionIssue !== undefined) {
        const { code, check, message, budgetMs, elapsedMs, recovery } = inspectionIssue;
        if (code === "inspection-timeout" || code === "inspection-busy" || code === "inspection-cancelled" || code === "inspection-check-failed") {
          stagePatch.preflight = { state: "unavailable", code, check, message, budgetMs, elapsedMs,
            ...(recovery === "retry-readiness-check" ? { recovery } : {}) };
        }
      }
      if (stagePatch !== undefined && !attemptIsCurrent) {
        stagePatch.attempt = { state: "unavailable", code: "render-subread-failed", message: "Current attempt evidence is not available yet." };
      }
      dispatch({ ...scope, type: "render-refresh-evidence", stagePatch, workflowPatch: productionWorkflow });
      const unavailable = [...Object.values(stagePatch ?? {}), ...Object.values(productionWorkflow)]
        .find((resource) => isRecord(resource) && resource.state === "unavailable");
      if (isRecord(unavailable) && typeof unavailable.message === "string") throw new Error(unavailable.message);
      if (scope.stageId === "render" && !attemptIsCurrent) throw new Error("Current attempt evidence is not available yet.");
    } };
  });

  const outputRefresh = useRenderRefresh(visibleScope?.stageId === "outputs" ? visibleScope : undefined, outputRefreshBudgetMs, () => {
    const scope = visibleScope!;
    const isCurrent = claimVisibleRenderRefresh(scope);
    return { isCurrent, read: async (signal, mayPublish) => {
      const discovery = await apiClient.discoverRenderOutputs(scope.projectId, { signal });
      if (!mayPublish()) return;
      if (!["available", "no-outputs-yet"].includes(discovery.status) || !Array.isArray(discovery.outputs)) {
        throw new Error("Output discovery is unavailable.");
      }
      if (terminalAttempt?.status === "succeeded" && !discovery.outputs.some((output) => output.attemptId === scope.attemptId)) {
        throw new Error("The completed attempt’s output has not been discovered yet.");
      }
      if (discovery.status === "no-outputs-yet" && readOutputsStageData(currentState.current.stageData).outputs.length > 0) {
        throw new Error("Previously discovered outputs are still visible. Retry to confirm current availability.");
      }
      dispatch({ ...scope, type: "render-refresh-evidence", stagePatch: {
        outputs: { state: discovery.status === "available" ? "available" : "empty", data: discovery }
      } });
    } };
  });

  function bindTerminalRefresh(isLatest: () => boolean): () => boolean {
    const version = renderObservationVersion.current, navigation = navigationRequest.current;
    return () => version === renderObservationVersion.current && navigation === navigationRequest.current && isLatest();
  }

  function claimVisibleRenderRefresh(scope: NonNullable<typeof visibleScope>): () => boolean {
    if (visibleRenderRefresh.current?.scope !== scope) {
      stageObservation.current?.abort();
      visibleRenderRefresh.current = { scope, sequence: ++stageReadSequence.current };
    }
    const sequence = visibleRenderRefresh.current.sequence;
    return bindTerminalRefresh(() => stageReadSequence.current === sequence && currentState.current.selectedStage === scope.stageId
      && currentState.current.packageTaskSelection?.taskId === scope.taskId);
  }

  useEffect(() => {
    if (selectedProjectId === undefined) return;
    const handleNavigation = (): void => {
      const taskId = readPackageTaskIdFromUrl();
      if (taskId !== undefined && taskId !== selectedPackageTaskId) {
        stageObservation.current?.abort();
        dispatch({ type: "select-package-task", projectId: selectedProjectId, taskId });
      }
    };
    window.addEventListener("popstate", handleNavigation);
    return () => window.removeEventListener("popstate", handleNavigation);
  }, [selectedPackageTaskId, selectedProjectId]);

  useEffect(() => {
    if (selectedProjectId === undefined || selectedPackageTaskId !== undefined) return;
    const recommendedTaskId = readRecommendedPackageTaskId(state.stageData);
    if (recommendedTaskId === undefined) return;
    adoptedStageRead.current = { projectId: selectedProjectId, stageId: state.selectedStage,
      taskId: recommendedTaskId, generation: stageReadSequence.current };
    dispatch({ type: "select-package-task", projectId: selectedProjectId, taskId: recommendedTaskId });
    writePackageTaskIdToUrl(recommendedTaskId, "replace");
  }, [selectedPackageTaskId, selectedProjectId, state.selectedStage, state.stageData]);

  const projects = state.projectList?.projects ?? [];
  const loading = state.pendingActions.has("project-list");
  const creating = state.pendingActions.has("project-create");

  async function handleCreateProject(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const value = projectQuery.trim();
    if (value.length === 0) {
      setBrowserValidation("Enter a topic or query.");
      return;
    }

    setBrowserValidation(undefined);
    setNavigationTarget(undefined);
    const requestId = ++requestSequence.current;
    navigationRequest.current = requestId;
    projectOpen.current?.abort();
    dashboardObservation.current?.abort();
    stageObservation.current?.abort();
    dispatch({ type: "create-project-start", requestId });
    let project: ShellProjectSummaryDto;
    try {
      const created = await apiClient.createProject({ source: { kind: "topic", value } });
      project = created.project;
    } catch (error) {
      dispatch({ type: "create-project-error", message: safeShellErrorMessage(error), requestId });
      return;
    }
    dispatch({ type: "project-create-summary", project, requestId });
    dispatch({ type: "create-project-complete", requestId });
    if (navigationRequest.current !== requestId) return;
    setProjectQuery("");
    const { projectId, title, updatedAt } = project;
    if (apiClient.readProjectWorkspace === undefined) {
      await readProjectForNavigation(projectId, requestId, "dashboard");
      return;
    }

    dispatch({ type: "open-project-start", projectId, requestId });
    dispatch({ type: "open-workspace-success", workspace: { projectId, title, updatedAt, workflowStatus: "pending" }, requestId });
  }

  async function handleOpenProject(projectId: string): Promise<void> {
    setNavigationTarget(undefined);
    const requestId = ++requestSequence.current;
    navigationRequest.current = requestId;
    dashboardObservation.current?.abort();
    stageObservation.current?.abort();
    const read = apiClient.readProjectWorkspace === undefined ? "dashboard" : "workspace";
    await readProjectForNavigation(projectId, requestId, read, readPackageTaskIdFromUrl());
  }

  async function readProjectForNavigation(
    projectId: string, requestId: number, read: "workspace" | "dashboard", packageTaskId?: string
  ): Promise<void> {
    projectOpen.current?.abort();
    const lifetime = new AbortController();
    projectOpen.current = lifetime;
    const ownsOpen = () => !lifetime.signal.aborted && navigationRequest.current === requestId;
    dispatch({ type: "open-project-start", projectId, requestId });
    try {
      const feedback = {
        delayMs: workflowReadDelayMs,
        onDelayed: () => { if (ownsOpen()) dispatch({ type: "open-project-delayed", requestId }); }
      };
      if (read === "workspace") {
        const workspace = await readWithDeadline(signal => apiClient.readProjectWorkspace(projectId, { signal }),
          lifetime.signal, lightWorkflowReadBudgetMs, feedback);
        if (!ownsOpen()) return;
        if (workspace.projectId !== projectId) throw new Error("The project entry response did not match the requested project.");
        dispatch({ type: "open-workspace-success", workspace, requestId });
      } else {
        const dashboard = await readWithDeadline(signal => apiClient.openProject(projectId, { signal }),
          lifetime.signal, fullDashboardReadBudgetMs, feedback);
        if (!ownsOpen()) return;
        dispatch({ type: "open-project-success", dashboard, requestId });
      }
      if (packageTaskId !== undefined) {
        dispatch({ type: "select-package-task", projectId, taskId: packageTaskId, requestId });
      }
    } catch (error) {
      if (ownsOpen()) dispatch({ type: "open-project-error", projectId, requestId, message: workflowReadErrorMessage(error) });
    } finally {
      if (projectOpen.current === lifetime) projectOpen.current = undefined;
    }
  }

  function navigateToStage(stageId: ShellStageId, targetId?: string, fallbackToPanel = false): void {
    const projectId = mountedProjectId(currentState.current);
    if (currentState.current.selectedStage !== stageId) stageObservation.current?.abort();
    workflowStageNavigation.current = ++requestSequence.current;
    setNavigationTarget(projectId === undefined || targetId === undefined
      ? undefined
      : { projectId, stageId, targetId, fallbackToPanel });
    dispatch({ type: "select-stage", stageId });
  }

  function navigateToRecovery({ ownerStageId, section }: ShellRecoveryDestinationDto): void {
    const targetId = section === undefined ? stagePanelId(ownerStageId) : stageSectionId(ownerStageId, section);
    navigateToStage(ownerStageId, targetId, true);
  }

  async function handleRecoveryChoice(recovery: ShellRecoveryDto, choice: ShellRecoveryChoiceKind): Promise<void> {
    if (selectedProjectId === undefined) {
      return;
    }

    dispatch({ type: "stage-action-start" });
    try {
      await apiClient.chooseRecovery(selectedProjectId, {
        kind: recovery.kind,
        choice,
        ...(recovery.stageId === undefined ? {} : { stageId: recovery.stageId })
      });
      dispatch({ type: "set-recovery", recovery: undefined });
      dispatch({ type: "stage-action-complete" });
    } catch (error) {
      dispatch({ type: "route-error", message: error instanceof Error ? error.message : String(error) });
    }
  }

  async function refreshWorkflow(projectId: string, actionStage: ShellStageId, actionSequence: number, advance?: "import" | "approval"): Promise<unknown> {
    const latest = currentState.current;
    if (latest.dashboard?.project.projectId !== projectId) return undefined;
    dispatch({ type: "stage-action-complete" });
    const recommended = state.dashboard?.project.lastValidStage;
    const destination = advance !== undefined && latest.selectedStage === actionStage && actionSequence === actionNavigation()
      ? { navigation: actionSequence, select: (dashboard: ShellDashboardDto) => advance === "import" ? "research_brief" as const
        : recommended === actionStage ? dashboard.project.lastValidStage ?? dashboard.selectedStage : actionStage }
      : undefined;
    return readSelectedStage(projectId, latest.selectedStage, latest.packageTaskSelection?.taskId, ["dashboard", "stage"], {}, destination);
  }

  // Publication checks retain the assessment observer's own lifetime and exact report binding.
  async function refreshAssessmentEvidence(projectId: string, stageId: ShellStageId, token: string, signal: AbortSignal): Promise<unknown> {
    if (currentState.current.dashboard?.project.projectId !== projectId) return undefined;
    stageObservation.current?.abort();
    dashboardObservation.current?.abort();
    const requestId = ++requestSequence.current, navigation = navigationRequest.current;
    workflowRequest.current = requestId;
    const stageSequence = ++stageReadSequence.current;
    const taskId = currentState.current.packageTaskSelection?.taskId;
    const observationVersion = renderObservationVersion.current;
    dispatch({ type: "workflow-refresh-start", requestId });
    const isCurrent = () => !signal.aborted && navigationRequest.current === navigation &&
      workflowRequest.current === requestId && stageReadSequence.current === stageSequence &&
      currentState.current.stageActionToken === token && currentState.current.dashboard?.project.projectId === projectId &&
      currentState.current.selectedStage === stageId && currentState.current.packageTaskSelection?.taskId === taskId;
    const dashboard = await apiClient.openProject(projectId, { signal });
    if (!isCurrent()) return undefined;
    const stageData = await loadStageData(apiClient, projectId, stageId, taskId, signal);
    if (!isCurrent()) return undefined;
    if (stageId === "render") {
      seedRenderObservation(projectId, readExactRenderAttempt(stageData, projectId), { version: observationVersion });
    }
    dispatch({ type: "workflow-refresh-success", dashboard, expectedStage: stageId, stageId, stageData, requestId });
    return stageData;
  }

  async function refreshActionWorkflow(...[action, requested, ownsAction, previous, reportDelay]: Parameters<WorkflowActionReconciler>) {
    const { projectId } = action.target;
    const projectNavigation = navigationRequest.current;
    const stageNavigation = actionNavigation();
    const latest = currentState.current;
    const stage = latest.selectedStage;
    const taskId = latest.packageTaskSelection?.taskId;
    let dashboardSequence = workflowRequest.current;
    let stageSequence = stageReadSequence.current;
    const sameProject = () => navigationRequest.current === projectNavigation &&
      currentState.current.dashboard?.project.projectId === projectId;
    const sameStage = () => sameProject() && stageReadSequence.current === stageSequence &&
      actionNavigation() === stageNavigation && currentState.current.selectedStage === stage &&
      currentState.current.packageTaskSelection?.taskId === taskId;
    const ownsStage = () => ownsAction() && sameStage();
    const refreshAllowed = action.status === "unknown" ? action.context.stageId === stage : action.context.projectNavigation === projectNavigation;
    if (!ownsAction() || !sameProject() || !refreshAllowed) return { outcomes: {} };

    // Keep the persisted capture snapshot readable while subsequent observations run.
    if (action.status === "confirmed" && action.target.kind === "capture" && stage === "sources" &&
        action.context.navigation === stageNavigation && previous.stage === undefined) {
      const { workflow } = action.result;
      if (isRecord(workflow) && workflow.status === "ready" && workflow.projectId === projectId &&
          Array.isArray(workflow.sources) && workflow.sources.every(isSourceSummaryView) &&
          isSourceReadinessView(workflow.readiness) && isSourceApprovalView(workflow.approval)) {
        dispatch({ type: "stage-load-success", stageData: workflow });
      }
    }

    async function observe<T>(
      kind: WorkflowReadKind,
      slot: { current: AbortController | undefined },
      isCurrent: () => boolean,
      read: (signal: AbortSignal, onDelayed: () => void) => Promise<T>,
      publish: (value: T) => void,
      isFresh?: () => boolean
    ) {
      slot.current?.abort();
      const lifetime = new AbortController();
      slot.current = lifetime;
      const ownsRead = () => !lifetime.signal.aborted && isCurrent();
      try {
        return await observeWorkflowRead(() => read(lifetime.signal,
          () => { if (ownsRead()) reportDelay(kind, true); }), ownsRead, publish, workflowReadErrorMessage, isFresh);
      } finally {
        reportDelay(kind, false);
        if (slot.current === lifetime) slot.current = undefined;
      }
    }

    return reconcileWorkflowAction({
      action, requested, previous,
      dashboard: () => {
        const requestId = ++requestSequence.current;
        dashboardSequence = workflowRequest.current = requestId;
        const fresh = () => sameProject() && workflowRequest.current === requestId &&
          requestId >= (currentState.current.projectRevisions?.[projectId] ?? 0);
        return observe("dashboard", dashboardObservation, () => ownsAction() && fresh(), async (lifetime, onDelayed) => {
          const dashboard = await readWithDeadline(signal => apiClient.openProject(projectId, { signal }),
            lifetime, fullDashboardReadBudgetMs, { delayMs: workflowReadDelayMs, onDelayed });
          if (dashboard.project.projectId !== projectId) throw new Error("The dashboard response belongs to another project.");
          return dashboard;
        }, dashboard => dispatch({ type: "workflow-action-dashboard-result", dashboard, requestId }), fresh);
      },
      stage: () => {
        stageSequence = ++stageReadSequence.current;
        const observationVersion = renderObservationVersion.current;
        return observe("stage", stageObservation, ownsStage,
          (signal, onDelayed) => readWorkflowActionStage(apiClient, projectId, stage, taskId, signal, onDelayed),
          stageData => {
            if (stage === "render") seedRenderObservation(projectId, readExactRenderAttempt(stageData, projectId), { version: observationVersion });
            dispatch({ type: "stage-load-success", stageData });
          }, sameStage
        );
      },
      canAdvance: () => ownsStage() && action.context.navigation === stageNavigation &&
        workflowRequest.current === dashboardSequence,
      advance: (destination, originData) => {
        const sharesEditorialRead = (stage === "research_brief" || stage === "script") &&
          (destination === "research_brief" || destination === "script");
        const observationVersion = renderObservationVersion.current;
        return observe("destination", stageObservation,
          () => ownsStage() && workflowRequest.current === dashboardSequence,
          (signal, onDelayed) => sharesEditorialRead ? Promise.resolve(originData)
            : readWorkflowActionStage(apiClient, projectId, destination, taskId, signal, onDelayed),
          stageData => {
            adoptedStageRead.current = { projectId, stageId: destination, taskId, generation: stageSequence };
            if (destination === "render") seedRenderObservation(projectId, readExactRenderAttempt(stageData, projectId), { version: observationVersion });
            dispatch({ type: "workflow-action-advance", projectId, expectedStage: stage, stageId: destination, stageData });
          }
        );
      }
    });
  }

  function startNarrationAction(projectId: string, label: string) {
    const actions = narrationActions.current;
    if (actions.has(projectId)) return undefined;
    actions.set(projectId, label);
    setNarrationPending(new Map(actions));
    dispatch({ type: "stage-action-start" });
    return {
      async refresh() {
        const latest = currentState.current;
        if (latest.dashboard?.project.projectId !== projectId || latest.selectedStage !== "narration_subtitles") return;
        actions.set(projectId, "Refreshing narration readiness…");
        setNarrationPending(new Map(actions));
        await refreshWorkflow(projectId, "narration_subtitles", actionNavigation());
      },
      finish() {
        actions.delete(projectId);
        setNarrationPending(new Map(actions));
      }
    };
  }

  const dashboard = state.dashboard;
  const project = dashboard?.project ?? state.workspace;
  if (project !== undefined) {
    const projectId = project.projectId;
    const renderNavigation = navigationRequest.current;
    const renderActionNavigation = actionNavigation();
    const stageLabel = formatStageLabel(state.selectedStage);
    const readFeedback = stageReadFeedback?.generation === stageReadSequence.current &&
      stageReadFeedback.projectId === projectId && stageReadFeedback.stageId === state.selectedStage &&
      stageReadFeedback.taskId === selectedPackageTaskId ? stageReadFeedback : undefined;
    const stageLoading = state.pendingActions.has("stage-action") || readFeedback?.pending !== undefined;
    const narrationActionLabel = state.selectedStage === "narration_subtitles" ? narrationPending.get(projectId) : undefined;
    const recoveryActive = state.recovery !== undefined;
    const workflow = dashboard === undefined
      ? presentPendingWorkflow(hasSelectedStage ? state.selectedStage : undefined)
      : presentWorkflow({ dashboard: { ...dashboard, selectedStage: state.selectedStage } });
    const renderObservation = renderTracking.observation;
    const observedAttempt = renderObservation?.attempt;
    const observedRender = observedAttempt === undefined ? undefined : presentRenderAttempt({
      ...observedAttempt,
      blockingIssueCodes: observedAttempt.blockingIssues?.map((issue) => issue.code)
    });
    const trackingLabel = renderObservation === undefined || renderObservation.phase === "terminal"
      ? undefined : renderTrackingLabel(renderObservation.phase);
    const retainedObservation = renderObservation?.phase === "paused" || renderObservation?.phase === "retrying";
    const recommendedStage = dashboard === undefined ? undefined : dashboard.project.lastValidStage ?? "sources";

    return (
      <WorkspaceShell
        header={(
          <>
            <h1 id="dashboard-heading">{project.title}</h1>
            {dashboard === undefined ? null : <p>{dashboard.project.folderName}</p>}
          </>
        )}
        navigation={(
          <>
            <button type="button" className="vc-workspace-back" onClick={returnToBrowser}>
              Projects
            </button>
            <h2>Production workflow</h2>
            <details
              className="vc-workflow-disclosure"
              open={workflowNavigationOpen}
              onToggle={(event) => setWorkflowNavigationOpen(event.currentTarget.open)}
            >
              <summary>
                <span>
                  {hasSelectedStage ? `Choose production step: ${stageLabel}` : "Choose production step"}
                  {workflowNavigationOpen || workflow.attentionCue === undefined ? null : (
                    <small className="vc-workflow-disclosure__status">{workflow.attentionCue}</small>
                  )}
                  {workflowNavigationOpen || observedRender === undefined ? null : (
                    <small className="vc-workflow-disclosure__status">{retainedObservation ? trackingLabel : observedRender.label}</small>
                  )}
                </span>
              </summary>
              <div role="tablist" aria-label="Production steps">
                {workflow.steps.map((step, index) => (
                  <WorkflowStep
                    key={step.stageId}
                    step={step}
                    focusable={step.selected || (!hasSelectedStage && index === 0)}
                    recommended={step.stageId === recommendedStage}
                    currentLabel={step.stageId === "render" ? (recommendedStage === "render" ? "Recommended step" : "Workflow pending") : undefined}
                    detail={step.stageId === "render" && renderObservation !== undefined && observedRender !== undefined ? (
                      <>
                        <small aria-live="polite">
                          {retainedObservation ? "Last observed: " : ""}{observedRender.label}
                          {observedRender.currentStage === undefined ? "" : ` · ${observedRender.currentStage}`}
                          {trackingLabel === undefined ? "" : ` · ${trackingLabel}`}
                        </small>
                        <small>Last checked: <RenderCheckTime checkedAt={renderObservation.checkedAt} /></small>
                      </>
                    ) : undefined}
                    onSelect={navigateToStage}
                  />
                ))}
              </div>
            </details>
            {renderObservation?.phase === "paused" && state.selectedStage !== "render" ? (
              <button type="button" className="vc-secondary-action" onClick={renderTracking.resume}>Resume render tracking</button>
            ) : null}
          </>
        )}
        content={(
          <section aria-labelledby="dashboard-heading">
            {dashboard !== undefined ? null : state.backgroundDashboardError === undefined
              ? <p role="status">Checking workflow readiness…</p>
              : <div>
                <ActionableFeedback summary="Workflow readiness could not be checked." action={state.backgroundDashboardError} />
                <button type="button" className="vc-secondary-action"
                  onClick={() => void readRefreshDashboard(projectId, renderNavigation, undefined, "background")}>
                  Retry workflow readiness
                </button>
              </div>}
            {state.recovery === undefined ? null : (
              <RecoveryControls
                recovery={state.recovery}
                disabled={stageLoading}
                onChoose={(choice) => void handleRecoveryChoice(state.recovery as ShellRecoveryDto, choice)}
              />
            )}
            {state.routeError === undefined ? null : (
              <ActionableFeedback
                summary={`${stageLabel} could not be ${state.stageData === undefined ? "loaded" : "updated"}.`}
                action={state.stageData === undefined
                  ? "Retry when the backend is available."
                  : "Visible stage evidence is preserved. Retry when the backend is available."}
                technicalDetail={state.routeError}
              />
            )}
            {!hasSelectedStage ? null : <section
              id={stagePanelId(state.selectedStage)}
              role="tabpanel"
              tabIndex={-1}
              aria-labelledby={`vc-workflow-tab-${state.selectedStage}`}
              aria-label={`${stageLabel} stage`}
            >
              {stageLoading && narrationActionLabel === undefined ? <p role="status">{readFeedback?.delayed
                ? `Still checking ${readFeedback.pending === "dashboard" ? "the dashboard" : `${stageLabel} evidence`}…`
                : `Loading ${stageLabel}`}</p> : null}
              {(["dashboard", "stage"] as const).map(leg => {
                const issue = readFeedback?.failures[leg];
                if (issue === undefined) return null;
                const label = leg === "dashboard" ? "dashboard" : `${stageLabel} evidence`;
                const freshness = leg === "dashboard" || state.stageData !== undefined
                  ? `Previously loaded ${label} may be stale.` : undefined;
                const guidance = issue.operatorVisible
                  ? [issue.message, freshness].filter(Boolean).join(" ")
                  : freshness ?? "Retry when the backend is available.";
                return <div key={leg}>
                  <ActionableFeedback
                    summary={leg === "dashboard" ? "The dashboard could not be updated."
                      : `${stageLabel} could not be ${state.stageData === undefined ? "loaded" : "updated"}.`}
                    action={guidance}
                    technicalDetail={issue.operatorVisible ? undefined : issue.message}
                  />
                  <button type="button" className="vc-secondary-action" disabled={stageLoading}
                    onClick={() => void readSelectedStage(projectId, state.selectedStage, selectedPackageTaskId,
                      [leg], readFeedback?.failures, readFeedback?.advance)}>
                    Retry {label}
                  </button>
                </div>;
              })}
              <WorkflowActionFeedback action={workflowAction.action} onRetry={workflowAction.retry} />
              <RenderRefreshFeedback label="dashboard" refresh={dashboardRefresh} />
              <RenderRefreshFeedback label={state.selectedStage === "render" ? "Render evidence" : "Review & Publish evidence"} refresh={evidenceRefresh} />
              <RenderRefreshFeedback label="output discovery" refresh={outputRefresh} />
              <StageContent
                apiClient={apiClient}
                projectId={projectId}
                editorialHandoffPath={dashboard?.editorialHandoff?.projectPath}
                stageId={state.selectedStage}
                stageData={state.stageData}
                renderObservation={renderTracking.observation}
                onResumeRenderTracking={renderTracking.resume}
                onRenderStarted={(result) => {
                  if (navigationRequest.current !== renderNavigation || mountedProjectId(currentState.current) !== projectId) return;
                  if (isRecord(result) && (result.status === "started" || result.status === "active-attempt")) {
                    seedRenderObservation(projectId, result.attempt, "start");
                  }
                }}
                initialImageSceneId={navigationTarget?.projectId === projectId && navigationTarget.stageId === "storyboard" && navigationTarget.targetId.startsWith("scene-image-")
                  ? navigationTarget.targetId.slice("scene-image-".length) : undefined}
                stageLoadFailed={(state.routeError !== undefined || readFeedback?.failures.stage !== undefined) && state.stageData === undefined}
                actionDisabled={recoveryActive || dashboard === undefined}
                workflowActionBlocked={workflowAction.blocked}
                workflowActionPending={workflowAction.action?.status === "pending"}
                onWorkflowMutation={workflowAction.run}
                narrationActionLabel={narrationActionLabel}
                onNarrationActionStart={(label) => startNarrationAction(projectId, label)}
                readinessReadPending={dashboard === undefined || stageLoading || state.routeError !== undefined || evidenceRefresh.phase !== undefined ||
                  readFeedback?.failures.stage !== undefined || readFeedback?.failures.dashboard !== undefined}
                packageAuthorityBlocked={packageAction.authorityBlocked}
                workflow={workflow}
                onNavigate={navigateToStage}
                onRecoveryNavigate={navigateToRecovery}
                selectedPackageTaskId={selectedPackageTaskId}
                packageMutationFeedback={packageMutationFeedback}
                packageAction={packageAction.state}
                onPackageMutation={packageAction.run}
                onPackageReadinessRetry={packageAction.retry}
                assessmentTrackingOptions={assessmentTrackingOptions}
                assessmentHistory={assessmentHistory.current}
                assessmentResume={assessmentResume}
                onAssessmentStart={() => {
                  const token = `quality-${++assessmentActionSequence.current}`;
                  dispatch({ type: "stage-action-start", token });
                  return token;
                }}
                onAssessmentRelease={(token) => dispatch({ type: "stage-action-complete", token })}
                onAssessmentRefresh={(token, signal) => refreshAssessmentEvidence(projectId, state.selectedStage, token, signal)}
                onPackageTaskSelect={(taskId) => {
                  if (taskId !== selectedPackageTaskId) stageObservation.current?.abort();
                  dispatch({ type: "select-package-task", projectId, taskId });
                  writePackageTaskIdToUrl(taskId, "push");
                }}
                onPackageMutationFeedback={(feedback) => dispatch({ type: "set-package-mutation-feedback", feedback })}
                onActionStart={() => dispatch({ type: "stage-action-start" })}
                onActionComplete={(advance) => refreshWorkflow(projectId, state.selectedStage, renderActionNavigation, advance)}
                onActionError={(message) => dispatch({ type: "route-error", message })}
                onRecovery={(recovery) => {
                  dispatch({ type: "set-recovery", recovery });
                  dispatch({ type: "stage-action-complete" });
                }}
              />
              <button
                type="button"
                className="vc-secondary-action vc-stage-refresh"
                disabled={stageLoading || recoveryActive || narrationActionLabel !== undefined}
                onClick={() => void (assessmentResume.current?.() ??
                  readSelectedStage(projectId, state.selectedStage, selectedPackageTaskId,
                    dashboard === undefined ? ["stage"] : ["dashboard", "stage"]))}
              >
                Refresh {stageLabel}
              </button>
            </section>}
          </section>
        )}
        health={dashboard === undefined ? null : <ProjectHealth dashboard={dashboard} selectedStage={state.selectedStage} />}
      />
    );
  }

  return (
    <main className="vc-project-browser">
      <section aria-labelledby="projects-heading">
        <header className="vc-project-browser__header">
          <h1 id="projects-heading">Projects</h1>
          <div className="vc-project-browser__actions">
            {state.openingProjectId === undefined && !creating ? null : <button type="button" className="vc-secondary-action" onClick={returnToBrowser}>Projects</button>}
            <button type="button" className="vc-secondary-action" onClick={() => void refreshProjects()} disabled={loading}>Refresh projects</button>
          </div>
        </header>
        {loading ? <p role="status">Loading projects</p> : null}
        {browserValidation === undefined ? null : <p role="alert">{browserValidation}</p>}
        {browserValidation !== undefined || state.routeError === undefined ? null : (
          <ActionableFeedback
            summary="Projects could not be updated."
            action="Check the local backend, then retry the project operation."
            technicalDetail={state.routeError}
          />
        )}
        <form className="vc-project-browser__create" onSubmit={(event) => void handleCreateProject(event)}>
          <label htmlFor="project-query">Project topic or recent-news query</label>
          <input
            id="project-query"
            value={projectQuery}
            onChange={(event) => setProjectQuery(event.currentTarget.value)}
            disabled={creating}
          />
          <button type="submit" className="vc-primary-action" disabled={creating}>
            Create project
          </button>
        </form>
        {state.projectList !== undefined && projects.length === 0 ? <p>No projects yet</p> : null}
        <div className="vc-project-list">
          {projects.map((project) => (
            "workflowStatus" in project ? <DiscoveryProjectCard key={project.projectId}
              title={project.title} updatedAt={project.updatedAt}
              pending={state.openingProjectId === project.projectId}
              delayed={state.openingProjectId === project.projectId && state.projectOpenDelayed}
              error={state.projectErrors?.[project.projectId]}
              onOpen={() => void handleOpenProject(project.projectId)} /> :
            <ProjectCard
              key={project.projectId}
              title={project.title}
              currentStep={formatStageLabel(project.lastValidStage ?? "sources")}
              status={projectDisplayStatus(project)}
              completedSteps={project.stages.filter((stage) => stage.status === "completed").length}
              totalSteps={shellStageIds.length}
              updatedAt={project.updatedAt}
              resumeLabel={`Resume ${formatStageLabel(project.lastValidStage ?? "sources")}`}
              onResume={() => void handleOpenProject(project.projectId)}
              pending={state.openingProjectId === project.projectId}
              delayed={state.openingProjectId === project.projectId && state.projectOpenDelayed}
              error={state.projectErrors?.[project.projectId]}
            />
          ))}
        </div>
        <InvalidProjectList invalidProjects={state.projectList?.invalidProjects ?? []} />
      </section>
    </main>
  );
}

interface DashboardChildProps {
  readonly dashboard: ShellDashboardDto;
}

interface ProjectHealthProps extends DashboardChildProps {
  readonly selectedStage: ShellStageId;
}

interface InvalidProjectListProps {
  readonly invalidProjects: readonly ShellInvalidProjectDto[];
}

interface StageContentProps {
  readonly editorialHandoffPath?: string;
  readonly initialImageSceneId?: string;
  readonly onNavigate: (stageId: ShellStageId, targetId?: string, fallbackToPanel?: boolean) => void;
  readonly onRecoveryNavigate: (destination: ShellRecoveryDestinationDto) => void;
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageId: ShellStageId;
  readonly stageData: unknown;
  readonly renderObservation?: TrackedRenderAttempt;
  readonly onResumeRenderTracking: () => void;
  readonly onRenderStarted: (result: unknown) => void;
  readonly stageLoadFailed: boolean;
  readonly actionDisabled: boolean;
  readonly workflowActionBlocked: boolean;
  readonly workflowActionPending: boolean;
  readonly onWorkflowMutation: ReturnType<typeof useWorkflowAction>["run"];
  readonly narrationActionLabel?: string;
  readonly onNarrationActionStart: (label: string) => { refresh(): Promise<void>; finish(): void } | undefined;
  readonly readinessReadPending: boolean;
  readonly packageAuthorityBlocked: boolean;
  readonly workflow: WorkflowPresentation;
  readonly selectedPackageTaskId?: string;
  readonly packageMutationFeedback?: ShellPackageMutationFeedback;
  readonly packageAction?: PackageActionState;
  readonly onPackageMutation: PackageMutationRunner;
  readonly onPackageReadinessRetry: () => Promise<void>;
  readonly assessmentTrackingOptions: AssessmentTrackingOptions;
  readonly assessmentHistory: Map<string, AssessmentObservation>;
  readonly assessmentResume: { current: (() => Promise<void>) | undefined };
  readonly onAssessmentStart: () => string;
  readonly onAssessmentRelease: (token: string) => void;
  readonly onAssessmentRefresh: (token: string, signal: AbortSignal) => Promise<unknown>;
  readonly onPackageTaskSelect: (taskId: string) => void;
  readonly onPackageMutationFeedback: (feedback?: ShellPackageMutationFeedback) => void;
  readonly onActionStart: () => void;
  readonly onActionComplete: (advance?: "import" | "approval") => Promise<unknown>;
  readonly onActionError: (message: string) => void;
  readonly onRecovery: (recovery: ShellRecoveryDto) => void;
}

function InvalidProjectList({ invalidProjects }: InvalidProjectListProps): ReactElement | null {
  if (invalidProjects.length === 0) {
    return null;
  }

  return (
    <section aria-label="Invalid projects">
      {invalidProjects.map((project) => (
        <section key={project.folderName} aria-label={`Invalid project ${project.folderName}`}>
          <h2>{project.folderName}</h2>
          <p>{project.reason}</p>
          {project.recoveryOptions.map((choice) => (
            <span key={choice}>{formatRecoveryChoiceLabel(choice)}</span>
          ))}
        </section>
      ))}
    </section>
  );
}

function ProjectHealth({ dashboard, selectedStage }: ProjectHealthProps): ReactElement {
  const attentionCount = dashboard.project.stages.filter((stage) =>
    dashboard.readiness.find(item => item.stageId === stage.stageId)?.quality?.needsAttention === true ||
    ["failed", "blocked", "unavailable"].includes(stage.status)).length;
  const staleCount = dashboard.project.stages.filter((stage) => stage.status === "stale").length;
  const selectedReadiness = dashboard.readiness.find((item) => item.stageId === selectedStage);
  return (
    <section aria-label="Workflow health summary" className="vc-project-health">
      <h2>Project health</h2>
      <dl>
        <div><dt>Selected stage</dt><dd>{formatStageLabel(selectedStage)}</dd></div>
        <div><dt>Last valid stage</dt><dd>{formatStageLabel(dashboard.project.lastValidStage ?? "sources")}</dd></div>
        <div data-attention={attentionCount > 0}><dt>Needs attention</dt><dd>{attentionCount}</dd></div>
        <div data-attention={staleCount > 0}><dt>Stale</dt><dd>{staleCount}</dd></div>
      </dl>
      {selectedReadiness === undefined ? null : <p>{selectedReadiness.summary}</p>}
      <ProviderSummary dashboard={dashboard} />
    </section>
  );
}

function ProviderSummary({ dashboard }: DashboardChildProps): ReactElement {
  const providers = dashboard.providers.providers;
  return (
    <section aria-label="Provider summary">
      {providers.length === 0 ? <p>No provider issues</p> : null}
      {providers.map((provider) => (
        <article key={`${provider.stage}-${provider.providerId}`}>
          <h2>{provider.stage}</h2>
          <p>{provider.providerId}</p>
          {provider.configured ? <p>Configured</p> : <p>Needs configuration</p>}
        </article>
      ))}
    </section>
  );
}

interface RecoveryControlsProps {
  readonly recovery: ShellRecoveryDto;
  readonly disabled: boolean;
  readonly onChoose: (choice: ShellRecoveryChoiceKind) => void;
}

function RecoveryControls({ recovery, disabled, onChoose }: RecoveryControlsProps): ReactElement {
  return (
    <RecoveryNotice summary={recovery.message}>
      <p>Choose how to resolve the interrupted project state.</p>
      {recovery.choices.map((choice) => (
        <button key={choice} type="button" disabled={disabled} onClick={() => onChoose(choice)}>
          {formatRecoveryChoiceLabel(choice)}
        </button>
      ))}
    </RecoveryNotice>
  );
}

function formatRecoveryChoiceLabel(choice: string): string {
  const words = choice.split("-");
  return words.map((part, index) => (index === 0 ? `${part.charAt(0).toUpperCase()}${part.slice(1)}` : part)).join(" ");
}

function isWideViewport(): boolean {
  return typeof window.matchMedia !== "function" || window.matchMedia("(min-width: 1024px)").matches;
}

function formatStageLabel(stageId: ShellStageId): string {
  if (stageId === "narration_subtitles") return "Narration & Subtitles";
  if (stageId === "outputs") return "Review & Publish";
  return stageId
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function stagePanelId(stageId: ShellStageId): string {
  return `vc-stage-panel-${stageId}`;
}

function stageSectionId(stageId: ShellStageId, section: ShellRecoverySection): string {
  return `vc-stage-${stageId}-${section}`;
}

function projectDisplayStatus(project: ShellProjectSummaryDto): WorkflowDisplayStatus {
  const stageId = project.lastValidStage ?? "sources";
  const status = project.stages.find((stage) => stage.stageId === stageId)?.status;
  if (status === "completed") return "complete";
  if (status === "failed") return "needs-attention";
  if (status === "blocked" || status === "unavailable") return "blocked";
  if (status === "stale") return "stale";
  return project.lastValidStage === null ? "upcoming" : "current";
}

function StageContent(props: StageContentProps): ReactElement {
  if (props.stageId === "sources") {
    return guidedStageContent(props, <SourcesTab {...props} />);
  }

  if (isReviewableStageId(props.stageId)) {
    return guidedStageContent(props, <ArtifactTab {...props} stageId={props.stageId} />);
  }

  if (props.stageId === "narration_subtitles") {
    return <NarrationTab key={props.projectId} {...props} />;
  }

  if (props.stageId === "render") {
    return guidedStageContent(props, <RenderTab {...props} />);
  }

  if (props.stageId === "outputs") {
    return guidedStageContent(props, <OutputsTab {...props} />);
  }

  if (isPlaceholderStageId(props.stageId)) {
    return <PlaceholderTab stageId={props.stageId} stageData={props.stageData} />;
  }

  return <p>Stage data loaded</p>;
}

function guidedStageContent(props: StageContentProps, workingContent: ReactElement): ReactElement {
  const step = props.workflow.steps.find((candidate) => candidate.stageId === props.stageId);
  if (step === undefined) {
    return workingContent;
  }

  const recoveryActions = props.workflow.guidance.recoveryActions ?? [];
  return (
    <SelectedStageComposition
      step={step}
      purpose={stagePurpose(props.stageId)}
      guidance={props.workflow.guidance}
      primaryAction={stagePrimaryAction(props)}
      recoveryActions={recoveryActions.length === 0 ? undefined : (
        <ActionGroup label="Workflow recovery">
          {recoveryActions.map((action) => (
            <button type="button" className="vc-secondary-action"
              key={`${action.ownerStageId}:${action.section ?? ""}`} onClick={() => props.onRecoveryNavigate(action)}>
              {action.label}
            </button>
          ))}
        </ActionGroup>
      )}
      workingContent={workingContent}
    />
  );
}

function stagePrimaryAction(props: StageContentProps): ReactElement | undefined {
  if (props.actionDisabled) return undefined;
  if (props.stageId === "sources") {
    return <a className="vc-primary-action" href="#source-discovery-query">Discover sources</a>;
  }
  if (isReviewableStageId(props.stageId)) {
    const artifact = readArtifactSummaries(props.stageData).find((candidate) => candidate.stageId === props.stageId);
    const approval = readApprovalSummaries(props.stageData).find((candidate) => candidate.stage === props.stageId);
    if (artifact?.readiness === "ready" && approval?.canApprove === true) {
      return <a className="vc-primary-action" href={`#approve-${props.stageId}`}>Approve {formatStageLabel(props.stageId)}</a>;
    }
    if (artifact === undefined && props.apiClient.importGeneratedResult !== undefined) {
      return <a className="vc-primary-action" href="#import-generated-results">Import generated results</a>;
    }
    return <a className="vc-primary-action" href="#artifact-import-json">Import artifacts</a>;
  }
  if (props.stageId === "narration_subtitles") {
    const stage = readNarrationPreview(props.stageData).stage;
    const action = stage?.recommendedNextAction;
    if (action === "prepare-package") return props.readinessReadPending ? undefined
      : <button type="button" className="vc-primary-action" onClick={() => props.onNavigate("render")}>Prepare successor package</button>;
    if (action === "generate-audio" && (stage?.numericSpeechPreparation?.approval === "pending" || stage?.issues.some(issue =>
      ["missing-script-approval", "invalid-script-approval", "superseded-script-approval"].includes(issue.code)))) {
      return props.workflow.guidance.recoveryActions?.some((recovery) => recovery.ownerStageId === "script" && recovery.section === "editorial-approval")
        ? undefined : <button type="button" className="vc-primary-action" onClick={() => props.onNavigate("script")}>Review Script approval</button>;
    }
    const affectedSegment = stage?.issues.find(issue => issue.synthesisRecovery === "regenerate-segment")?.segmentId;
    if (action === "generate-audio" && affectedSegment) {
      return <a className="vc-primary-action" href={`#narration-segment-${affectedSegment}`}>Regenerate {affectedSegment}</a>;
    }
    if (action === "review-pacing-failure" && stage?.pacing?.issues.some(issue => issue.code === "missing-storyboard-approval" || issue.code === "stale-storyboard-approval")) {
      return props.workflow.guidance.recoveryActions?.some((recovery) => recovery.ownerStageId === "storyboard" && recovery.section === "editorial-approval")
        ? undefined : <button type="button" className="vc-primary-action" onClick={() => props.onNavigate("storyboard")}>Review Storyboard approval</button>;
    }
    const target = action === "review-caption-failure" ? "caption-failure-review"
      : action === "review-numeric-speech" ? "numeric-pronunciation"
      : action === "generate-timing" ? "generate-subtitle-timing"
      : action === "export-subtitles" ? "export-subtitles"
        : (action === "generate-timeline" || action === "review-pacing-failure") ? "generate-production-timeline"
          : "generate-narration";
    return action === "ready-for-render"
      ? undefined
      : <a className="vc-primary-action" href={`#${target}`}>{action === undefined ? "Generate narration" : formatNarrationNextAction(action)}</a>;
  }
  if (props.stageId === "render") {
    const quality = readProductionWorkflowStageData(props.stageData);
    if (quality !== undefined) {
      const next = presentQualityOutput(quality);
      if (next.action === "download" && quality.technicalRender.state === "available") {
        const output = quality.technicalRender.value.outputs[0];
        if (output?.attemptId && output.outputHash && typeof props.apiClient.buildOutputDownloadUrl === "function") {
          return <a className="vc-primary-action" download href={props.apiClient.buildOutputDownloadUrl({ projectId: props.projectId, attemptId: output.attemptId, outputHash: output.outputHash, artifactKind: "video" })}>{next.label}</a>;
        }
        return undefined;
      }
      if (next.technicalRenderAvailable) return <a className="vc-primary-action" href={next.action === "correct" ? "#quality-correction" : next.action === "review" ? "#quality-review" : "#quality-assessment"}>{next.label}</a>;
    }
    return canStartRender(props)
      ? <a className="vc-primary-action" href="#start-render">Start render</a>
      : undefined;
  }
  if (props.stageId === "outputs" && readOutputsStageData(props.stageData).outputs.length > 0) {
    return <a className="vc-primary-action" href="#selected-deliverable">Review selected deliverable</a>;
  }
  return undefined;
}

function stagePurpose(stageId: ShellStageId): string {
  const purposes: Record<ShellStageId, string> = {
    sources: "Collect, recover, and approve the evidence that grounds this production.",
    research_brief: "Turn approved sources into a focused, reviewable research brief.",
    script: "Shape approved research into narration-ready copy.",
    storyboard: "Plan the visual sequence that supports the approved script.",
    narration_subtitles: "Generate narration, timing, subtitles, and production-ready media evidence.",
    render: "Prepare, validate, render, and review the production package.",
    outputs: "Inspect and consume the finished technical, review, and publish deliverables."
  };
  return purposes[stageId];
}

function SourcesTab({
  apiClient,
  projectId,
  stageData,
  stageLoadFailed,
  actionDisabled,
  workflowActionBlocked,
  workflowActionPending,
  onWorkflowMutation,
  onActionStart,
  onActionComplete,
  onActionError,
  onRecovery
}: StageContentProps): ReactElement {
  const workflow = readSourceWorkflow(stageData);
  const sources = workflow.sources;
  const [pastedSourceText, setPastedSourceText] = useState("");
  const [screenshotFilename, setScreenshotFilename] = useState("");
  const [screenshotContentType, setScreenshotContentType] = useState("image/png");
  const [screenshotSizeBytes, setScreenshotSizeBytes] = useState(0);
  const [discoveryQuery, setDiscoveryQuery] = useState("");
  const [manualSourceUrl, setManualSourceUrl] = useState("");
  const [sourceOperationPending, setSourceOperationPending] = useState(false);
  const [sourceOperationIssues, setSourceOperationIssues] = useState<readonly SourceIssueView[]>([]);
  const sourceControlsDisabled = actionDisabled || sourceOperationPending || workflowActionPending;
  const inlineIssues = [...workflow.issues, ...sourceOperationIssues];
  return (
    <div className="vc-stage-workspace">
      <section className="vc-work-panel" aria-label="Source collection controls">
        <h3>Collect sources</h3>
        {sourceOperationPending ? <p role="status">Updating sources</p> : null}
        <div className="vc-field-action">
          <label htmlFor="source-discovery-query">Discovery query override</label>
          <input
            id="source-discovery-query"
            value={discoveryQuery}
            onChange={(event) => setDiscoveryQuery(event.currentTarget.value)}
            disabled={sourceControlsDisabled}
          />
          <button
            className="vc-primary-action"
            type="button"
            disabled={sourceControlsDisabled}
            onClick={() =>
              void runSourceAction(() => {
                const query = discoveryQuery.trim();
                return apiClient.discoverSources(projectId, query.length === 0 ? {} : { query });
              })
            }
          >
            Discover sources
          </button>
        </div>
        <div className="vc-field-action">
          <label htmlFor="manual-source-url">Manual source URL</label>
          <input
            id="manual-source-url"
            inputMode="url"
            value={manualSourceUrl}
            onChange={(event) => setManualSourceUrl(event.currentTarget.value)}
            disabled={sourceControlsDisabled}
          />
          <button
            type="button"
            disabled={sourceControlsDisabled || manualSourceUrl.trim().length === 0}
            onClick={() => void runSourceAction(() => apiClient.addManualSourceUrl(projectId, { url: manualSourceUrl.trim() }))}
          >
            Add source URL
          </button>
        </div>
        <ActionGroup label="Source capture and approval" focusTargetId={stageSectionId("sources", "source-approval")}>
          <button
            type="button"
            disabled={sourceControlsDisabled || workflowActionBlocked}
            onClick={() => void capturePendingSources()}
          >
            Capture pending sources
          </button>
          <button
            type="button"
            disabled={sourceControlsDisabled || workflow.readiness?.activeSourceIds.length === 0}
            onClick={() => void runSourceAction(() => apiClient.approveSourceReadiness(projectId, { approver: "local-operator" }))}
          >
            Approve sources
          </button>
        </ActionGroup>
      </section>
      <SourceInlineIssues issues={inlineIssues} />
      {workflow.readiness === undefined && workflow.approval === undefined ? null : (
        <section className="vc-work-panel" aria-label="Source collection status">
          <h3>Source readiness</h3>
          {workflow.readiness === undefined ? null : <p>{formatSourceReadiness(workflow.readiness)}</p>}
          {workflow.approval === undefined ? null : <p>{formatSourceApproval(workflow.approval)}</p>}
        </section>
      )}
      {sources.length === 0 && !stageLoadFailed && inlineIssues.length === 0 ? <p className="vc-work-note">No source issues</p> : null}
      {sources.map((source) => (
        <article key={source.sourceId} className="vc-work-panel">
          <header className="vc-work-panel__heading">
            <h3>{source.title ?? source.url}</h3>
            {source.status === undefined ? null : (
              <span className="vc-work-tag" data-tone={source.status === "ready" ? "ready" : source.issues.length > 0 ? "warning" : undefined}>
                {source.status}
              </span>
            )}
          </header>
          <p className="vc-work-reference">{source.url}</p>
          {source.origin === undefined ? null : <SourceOriginSummary origin={source.origin} />}
          {source.publisher === undefined ? null : <p>Publisher: {source.publisher}</p>}
          {source.resolvedUrl === undefined ? null : <p>Resolved URL: {source.resolvedUrl}</p>}
          {source.fetchedAt === undefined ? null : <p>Fetched at: {source.fetchedAt}</p>}
          {source.artifacts === undefined || source.artifacts.length === 0 ? null : (
            <ul>
              {source.artifacts.map((artifact) => (
                <li key={`${source.sourceId}-${artifact.kind}-${artifact.path}`}>
                  {artifact.kind}: {artifact.path}
                </li>
              ))}
            </ul>
          )}
          {source.status !== "removed" ? (
            <button
              type="button"
              disabled={sourceControlsDisabled}
              onClick={() => void runSourceAction(() => apiClient.removeSource(projectId, source.sourceId))}
            >
              Remove source
            </button>
          ) : null}
          {source.issues.map((issue) => (
            <section className="vc-work-inset vc-work-inset--warning" key={`${source.sourceId}-${issue.code}-${issue.recordedAt}`} aria-label={`${source.sourceId} issue`}>
              <p>{issue.message}</p>
              {source.status !== "removed" && issue.actions.includes("retry") ? (
                <button
                  type="button"
                  disabled={sourceControlsDisabled}
                  onClick={() => void runSourceAction(() => apiClient.retrySource(projectId, source.sourceId))}
                >
                  Retry source
                </button>
              ) : null}
              {source.status !== "removed" && issue.actions.includes("paste-text") ? (
                <div className="vc-work-fields">
                  <label htmlFor={`paste-text-${source.sourceId}`}>Pasted source text</label>
                  <textarea
                    id={`paste-text-${source.sourceId}`}
                    value={pastedSourceText}
                    onChange={(event) => setPastedSourceText(event.currentTarget.value)}
                  />
                  <button
                    type="button"
                    disabled={sourceControlsDisabled}
                    onClick={() => void runSourceAction(() => apiClient.pasteSourceText(projectId, source.sourceId, pastedSourceText))}
                  >
                    Paste text
                  </button>
                </div>
              ) : null}
              {source.status !== "removed" && issue.actions.includes("attach-screenshot") ? (
                <div className="vc-work-fields">
                  <p>This records source screenshot metadata only. It does not upload image bytes or attach final-video scene visuals. Attach final-video images on Storyboard.</p>
                  <label htmlFor={`screenshot-filename-${source.sourceId}`}>Screenshot filename</label>
                  <input
                    id={`screenshot-filename-${source.sourceId}`}
                    value={screenshotFilename}
                    onChange={(event) => setScreenshotFilename(event.currentTarget.value)}
                  />
                  <label htmlFor={`screenshot-content-type-${source.sourceId}`}>Screenshot content type</label>
                  <input
                    id={`screenshot-content-type-${source.sourceId}`}
                    value={screenshotContentType}
                    onChange={(event) => setScreenshotContentType(event.currentTarget.value)}
                  />
                  <label htmlFor={`screenshot-size-${source.sourceId}`}>Screenshot size bytes</label>
                  <input
                    id={`screenshot-size-${source.sourceId}`}
                    type="number"
                    min="0"
                    value={screenshotSizeBytes}
                    onChange={(event) => setScreenshotSizeBytes(Number(event.currentTarget.value))}
                  />
                  <button
                    type="button"
                    disabled={sourceControlsDisabled}
                    onClick={() =>
                      void runSourceAction(() =>
                        apiClient.uploadSourceScreenshot(projectId, source.sourceId, {
                          sourceId: source.sourceId,
                          filename: screenshotFilename,
                          contentType: screenshotContentType,
                          sizeBytes: screenshotSizeBytes
                        })
                      )
                    }
                  >
                    Record screenshot metadata
                  </button>
                </div>
              ) : null}
              {source.status !== "removed" && issue.actions.includes("continue-without-source") ? (
                <button
                  type="button"
                  disabled={sourceControlsDisabled}
                  onClick={() => void runSourceAction(() => apiClient.continueSourceWithWarning(projectId, source.sourceId))}
                >
                  Continue with warning
                </button>
              ) : null}
            </section>
          ))}
        </article>
      ))}
    </div>
  );

  async function capturePendingSources(): Promise<void> {
    setSourceOperationIssues([]);
    const sourceIds = sources.filter(({ status }) => status === "pending").map(({ sourceId }) => sourceId);
    await onWorkflowMutation({ kind: "capture", projectId, sourceIds }, () => apiClient.captureSources(projectId, { sourceIds }));
  }

  async function runSourceAction(action: () => Promise<unknown>): Promise<void> {
    setSourceOperationPending(true);
    setSourceOperationIssues([]);
    onActionStart();
    try {
      const result = await action();
      setSourceOperationIssues(readSourceOperationIssues(result));
      await onActionComplete();
    } catch (error) {
      handleStageActionError(error, onActionError, onRecovery);
    } finally {
      setSourceOperationPending(false);
    }
  }
}

function SourceInlineIssues({ issues }: { readonly issues: readonly SourceIssueView[] }): ReactElement | null {
  if (issues.length === 0) {
    return null;
  }

  return (
    <section aria-label="Source workflow issues" className="vc-work-panel vc-work-inset--warning">
      {issues.map((issue) => (
        <p key={`${issue.code}-${issue.message}-${issue.recordedAt}`}>{issue.message}</p>
      ))}
    </section>
  );
}

function SourceOriginSummary({ origin }: { readonly origin: SourceOriginView }): ReactElement {
  if (origin.kind === "manual") {
    return <p>manual</p>;
  }

  return (
    <div>
      <p>Provider: {origin.providerId}</p>
      <p>Query: {origin.query}</p>
    </div>
  );
}

interface SourceSummaryView {
  readonly sourceId: string;
  readonly url: string;
  readonly title?: string;
  readonly status?: string;
  readonly origin?: SourceOriginView;
  readonly resolvedUrl?: string;
  readonly publisher?: string;
  readonly fetchedAt?: string;
  readonly artifacts?: readonly SourceArtifactView[];
  readonly issues: readonly SourceIssueView[];
}

type SourceOriginView =
  | {
      readonly kind: "manual";
    }
  | {
      readonly kind: "provider";
      readonly providerId: string;
      readonly query: string;
    };

interface SourceArtifactView {
  readonly kind: string;
  readonly path: string;
}

interface SourceIssueView {
  readonly code: string;
  readonly message: string;
  readonly actions: readonly string[];
  readonly recordedAt: string;
}

interface SourceWorkflowView {
  readonly readiness?: {
    readonly readyCount: number;
    readonly pendingCount: number;
    readonly issueCount: number;
    readonly activeSourceIds: readonly string[];
  };
  readonly approval?: {
    readonly status: string;
    readonly approver?: string;
  };
  readonly issues: readonly SourceIssueView[];
  readonly sources: readonly SourceSummaryView[];
}

function readSourceWorkflow(value: unknown): SourceWorkflowView {
  if (!isRecord(value)) {
    return { issues: [], sources: [] };
  }

  return {
    readiness: isSourceReadinessView(value.readiness) ? value.readiness : undefined,
    approval: isSourceApprovalView(value.approval) ? value.approval : undefined,
    issues: Array.isArray(value.issues) ? value.issues.filter(isSourceIssueView) : [],
    sources: Array.isArray(value.sources) ? value.sources.filter(isSourceSummaryView) : []
  };
}

function readSourceOperationIssues(value: unknown): readonly SourceIssueView[] {
  if (!isRecord(value) || !isRecord(value.result)) {
    return [];
  }

  if (Array.isArray(value.result.issues)) {
    return value.result.issues.filter(isSourceIssueView);
  }
  if (isSourceIssueView(value.result.issue)) {
    return [value.result.issue];
  }
  if (typeof value.result.message === "string") {
    return [
      {
        code: typeof value.result.status === "string" ? value.result.status : "source-operation",
        message: value.result.message,
        actions: [],
        recordedAt: "source-operation"
      }
    ];
  }

  return [];
}

function formatSourceReadiness(readiness: SourceWorkflowView["readiness"]): string {
  if (readiness === undefined) {
    return "";
  }

  return `${readiness.readyCount} ready, ${readiness.pendingCount} pending, ${readiness.issueCount} issue${readiness.issueCount === 1 ? "" : "s"}`;
}

function formatSourceApproval(approval: SourceWorkflowView["approval"]): string {
  if (approval === undefined) {
    return "";
  }
  if (approval.status === "approved" && approval.approver !== undefined) {
    return `Approved by ${approval.approver}`;
  }

  return `Approval: ${approval.status}`;
}

interface ArtifactTabProps extends StageContentProps {
  readonly stageId: ReviewableArtifactStageId;
}

const storyboardFieldPresentation = new Map<string, StoryboardFieldPresentation>([
  ["visualDescription", { label: "Visual description", saveLabel: "Save description", supporting: false }],
  ["narration", { label: "Narration", saveLabel: "Save narration", supporting: false }],
  ["onScreenText", { label: "On-screen text", saveLabel: "Save on-screen text", supporting: true }],
  ["notes", { label: "Notes", saveLabel: "Save notes", supporting: true }]
]);

interface StoryboardFieldPresentation {
  readonly label: string;
  readonly saveLabel: string;
  readonly supporting: boolean;
}

function groupStoryboardFields(fields: readonly EditableFieldView[]) {
  const groups = new Map<string, {
    title?: string;
    entries: { field: EditableFieldView; presentation?: StoryboardFieldPresentation }[];
  }>();
  for (const field of fields) {
    const separator = field.path.lastIndexOf(".");
    const presentation = field.kind === "storyboard_scene_field" && separator > 0
      ? storyboardFieldPresentation.get(field.path.slice(separator + 1))
      : undefined;
    if (!presentation) {
      groups.set(`field:${field.path}`, { entries: [{ field }] });
      continue;
    }

    const sceneId = field.path.slice(0, separator);
    const key = `scene:${sceneId}`;
    const group = groups.get(key) ?? {
      title: /^Scene \d+\b/.exec(field.label)?.[0] ?? sceneId,
      entries: []
    };
    group.entries.push({ field, presentation });
    groups.set(key, group);
  }
  return groups;
}

function ArtifactTab({
  apiClient,
  projectId,
  editorialHandoffPath,
  stageId,
  stageData,
  actionDisabled,
  workflowActionBlocked,
  onWorkflowMutation,
  onActionStart,
  onActionComplete,
  onActionError,
  onRecovery,
  onNavigate,
  initialImageSceneId
}: ArtifactTabProps): ReactElement {
  const artifact = readArtifactSummaries(stageData).find((candidate) => candidate.stageId === stageId);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [importPayload, setImportPayload] = useState("");
  const [stageNote, setStageNote] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});
  const [resolutionPending, setResolutionPending] = useState(false);
  const [importIssues, setImportIssues] = useState<readonly ValidationIssueView[]>([]);
  const [importStatus, setImportStatus] = useState<string | undefined>();
  const approval = readApprovalSummaries(stageData).find(candidate => candidate.stage === stageId);
  const generated = useGeneratedStoryboardReview({
    apiClient, projectId, stageId, stageData, approvalId: approval?.approvalId, disabled: actionDisabled,
    onWorkflowMutation,
    onRefresh: () => onActionComplete()
  });

  const isScript = stageId === "script";
  const isStoryboard = stageId === "storyboard";
  const isResearchBrief = stageId === "research_brief";
  const firstScriptField = isScript
    ? artifact?.editableFields.findIndex((field) => field.linkedNarration === undefined) ?? -1
    : -1;
  const scriptGuidance = isScript ? (
    <p id="vc-script-edit-guidance" tabIndex={-1}>Edit spoken wording in Storyboard to save the script and scene narration together.</p>
  ) : null;
  const utilities = (
    <div className="vc-artifact-utilities">
      <ArtifactImportControls
        importPayload={importPayload}
        importIssues={importIssues}
        importStatus={importStatus}
        onPayloadChange={handleImportPayloadChange}
        onImport={() => void runImport()}
        onGeneratedImport={generated.importResult}
        generatedImportMessage={generated.importMessage}
        disabled={actionDisabled || generated.busy}
      />
      <StageNoteControls
        stageNote={stageNote}
        onStageNoteChange={setStageNote}
        onSave={() => void runStageNoteSave()}
        disabled={actionDisabled}
      />
    </div>
  );

  if (artifact === undefined) {
    if (isResearchBrief && editorialHandoffPath !== undefined && generated.importResult !== undefined) {
      return (
        <div>
          <EditorialHandoff key={projectId} projectPath={editorialHandoffPath} />
          {utilities}
        </div>
      );
    }
    return <div>{utilities}</div>;
  }

  return (
    <div className={isResearchBrief ? "vc-research-editors" : undefined}>
      {utilities}
      {firstScriptField === -1 ? <p className="vc-artifact-readiness" data-readiness={artifact.readiness}>{artifact.readiness}</p> : null}
      {isStoryboard ? <SceneImageIntentPanel key={projectId} apiClient={apiClient} projectId={projectId} stageData={stageData}
        initialSceneId={initialImageSceneId} disabled={actionDisabled || generated.busy}
        generatedReview={<GeneratedStoryboardReviewPanel key={generated.result?.resultId} review={generated} approvalId={approval?.approvalId}
          disabled={actionDisabled || workflowActionBlocked} onConfirm={() => void runApproval()} />}
        onGeneratedAttachment={generated.recordAttachment} onRefresh={async () => {
          const refreshed = await onActionComplete();
          const images = isRecord(refreshed) && isRecord(refreshed.sceneVisuals) ? refreshed.sceneVisuals : undefined;
          if (images?.state !== "available" || !isSceneVisualStateResponse(images.value, projectId)) {
            throw new Error("Image workflow refresh failed. Refresh Storyboard before continuing.");
          }
          return refreshed;
        }} onNavigate={onNavigate} /> : null}
      {artifact.validationIssues.map((issue) => (
        <p key={`${issue.code}-${issue.message}`}>{issue.message}</p>
      ))}
      {artifact.reviewFlags?.length ? (
        <h3 id={stageSectionId(stageId, "review-flags")} tabIndex={-1}>Review flags</h3>
      ) : null}
      {(artifact.reviewFlags ?? []).map((flag) => {
        const unresolved = flag.resolution.status === "unresolved";
        const severity = flag.blocking ? "Blocking" : "Advisory";
        return (
          <section key={flag.flagId} aria-label={`Review flag ${flag.flagId}`}
            className={isScript ? "vc-artifact-editor vc-script-review-flag" : undefined}>
            {isScript ? (
              <header className="vc-artifact-editor__header">
                <h3>{flag.kind.charAt(0).toUpperCase() + flag.kind.slice(1).replaceAll("_", " ")}</h3>
                <span className="vc-artifact-readiness" data-readiness={!unresolved ? "ready" : flag.blocking ? "blocked" : undefined}>
                  {severity} · {flag.resolution.status.replaceAll("_", " ")}
                </span>
              </header>
            ) : <p>{flag.flagId} · {flag.kind}</p>}
            <div className={isScript ? "vc-script-review-flag__body" : undefined}>
              <p>{flag.message}</p>
              {isScript ? <p className="vc-script-review-flag__meta">{flag.flagId}</p> : (
                <p>{severity} · {flag.resolution.status}</p>
              )}
              {flag.resolution.notes === undefined ? null : <p>{flag.resolution.notes}</p>}
              {flag.resolution.resolvedAt === undefined ? null : <p className={isScript ? "vc-script-review-flag__meta" : undefined}>
                Resolved at <time dateTime={flag.resolution.resolvedAt}>{flag.resolution.resolvedAt}</time>
              </p>}
              {flag.kind === "ungrounded_claim" || flag.kind === "unsupported_claim" || flag.artifactKind === "source_claims_map" ? (
                <p className={isScript ? "vc-script-review-flag__meta" : undefined}>
                  Update sources, reapprove sources, and regenerate the artifact bundle when source evidence is stale or conflicting. Use resolution notes to record your review.
                </p>
              ) : null}
              {unresolved ? (
                <div className={isScript ? "vc-script-review-flag__notes" : undefined}>
                  <label htmlFor={`resolution-${flag.flagId}`}>{isScript ? "Resolution notes" : `Resolution notes for ${flag.flagId}`}</label>
                  <textarea id={`resolution-${flag.flagId}`} value={resolutionNotes[flag.flagId] ?? ""}
                    disabled={actionDisabled || resolutionPending}
                    onChange={(event) => setResolutionNotes({ ...resolutionNotes, [flag.flagId]: event.currentTarget.value })} />
                </div>
              ) : null}
            </div>
            {unresolved ? (
              <div className={isScript ? "vc-artifact-editor__footer" : undefined}>
                {apiClient.resolveReviewFlag === undefined ? <p>Review-flag resolution is unavailable. Reload with the complete local shell.</p> : null}
                <button type="button" disabled={actionDisabled || resolutionPending || apiClient.resolveReviewFlag === undefined || (resolutionNotes[flag.flagId] ?? "").trim().length === 0}
                  onClick={() => void runFlagResolution(flag.flagId)}>Resolve review flag</button>
              </div>
            ) : null}
          </section>
        );
      })}
      {firstScriptField === -1 ? scriptGuidance : null}
      {isStoryboard ? [...groupStoryboardFields(artifact.editableFields)].map(([key, group]) => group.title === undefined
        ? renderField(group.entries[0].field)
        : (
          <section className="vc-artifact-editor vc-storyboard-scene" key={key} aria-label={group.title}>
            <header className="vc-artifact-editor__header"><h3>{group.title}</h3></header>
            <div className="vc-storyboard-scene__fields">
              {group.entries.map(({ field, presentation }) => renderField(field, false, presentation))}
            </div>
          </section>
        )) : artifact.editableFields.map((field, index) => renderField(field, index === firstScriptField))}
      <ApprovalControls
        approval={approval}
        handoffs={readHandoffSummaries(stageData)}
        artifact={artifact}
        stageId={stageId}
        onApprove={() => void runApproval()}
        onRegenerate={() => void runRegeneration()}
        disabled={actionDisabled || generated.busy}
        approvalBlocked={workflowActionBlocked}
        approveLabel={generated.canApproveSelection && generated.selected.length > 0 ? "Approve Storyboard and apply selected images" : undefined}
      />
    </div>
  );

  function renderField(field: EditableFieldView, firstScript = false, scene?: StoryboardFieldPresentation): ReactElement {
    const sceneClass = scene?.supporting ? "vc-storyboard-scene__field vc-storyboard-scene__field--support" : "vc-storyboard-scene__field";
    if (field.linkedNarration !== undefined) {
      return (
        <LinkedNarrationEditor key={JSON.stringify([projectId, field.path, field.value, field.linkedNarration.sections])}
          field={field} link={field.linkedNarration} disabled={actionDisabled} onSave={(body) => void saveArtifactEdit(body)}
          className={scene ? sceneClass : undefined} displayLabel={scene?.label} />
      );
    }

    const paperPanel = isScript || isResearchBrief;
    const value = fieldValues[field.path] ?? field.value;
    const label = <label htmlFor={`field-${field.path}`}>{scene?.label ?? field.label}</label>;
    return (
      <div key={field.path} className={scene ? sceneClass : paperPanel ? "vc-artifact-editor" : undefined}>
        {paperPanel ? (
          <div className="vc-artifact-editor__header">
            {label}
            {firstScript ? <span className="vc-artifact-readiness" data-readiness={artifact?.readiness}>{artifact?.readiness}</span> : null}
          </div>
        ) : label}
        <textarea
          id={`field-${field.path}`}
          aria-label={scene ? field.label : undefined}
          aria-describedby={isScript ? "vc-script-edit-guidance" : undefined}
          value={value}
          onChange={(event) => setFieldValues({ ...fieldValues, [field.path]: event.currentTarget.value })}
        />
        <div className={paperPanel ? "vc-artifact-editor__footer" : scene ? "vc-storyboard-scene__actions" : undefined}>
          {firstScript ? scriptGuidance : null}
          <button type="button" disabled={actionDisabled || (isScript && field.kind === "script_section_text" && workflowActionBlocked)}
            aria-label={scene ? `Save ${field.label}` : undefined}
            onClick={() => void runFieldSave(field, value)}>
            {scene?.saveLabel ?? `Save ${field.label}`}
          </button>
        </div>
      </div>
    );
  }

  async function runFlagResolution(flagId: string): Promise<void> {
    const notes = (resolutionNotes[flagId] ?? "").trim();
    if (notes.length === 0 || apiClient.resolveReviewFlag === undefined) return;
    setResolutionPending(true);
    onActionStart();
    try {
      await apiClient.resolveReviewFlag(projectId, flagId, { notes });
      await onActionComplete();
    } catch (error) {
      handleStageActionError(error, onActionError, onRecovery);
    } finally {
      setResolutionPending(false);
    }
  }

  async function runFieldSave(field: EditableFieldView, value: string): Promise<void> {
    await saveArtifactEdit({ stageId, path: field.path, kind: field.kind, value });
  }

  async function saveArtifactEdit(body: Parameters<ShellApiClient["editArtifact"]>[1]): Promise<void> {
    if (body.stageId === "script" && body.kind === "script_section_text") {
      await onWorkflowMutation({ kind: "edit", projectId, path: body.path, value: body.value },
        () => apiClient.editArtifact(projectId, body));
      return;
    }
    onActionStart();
    try {
      const result = await apiClient.editArtifact(projectId, body);
      if (isRecord(result) && (result.status === "invalid" || result.status === "not-found" ||
          result.status === "dependency-missing" || result.status === "dependency-failed")) {
        onActionError(readValidationIssues(result)[0]?.message ?? "The edit could not be saved. Refresh the artifact and try again.");
        return;
      }
      await onActionComplete();
    } catch (error) {
      const issue = error instanceof ShellApiError ? readValidationIssues(error.payload)[0] : undefined;
      if (issue) onActionError(issue.message);
      else handleStageActionError(error, onActionError, onRecovery);
    }
  }

  async function runImport(): Promise<void> {
    onActionStart();
    try {
      setImportStatus(undefined);
      const parsedArtifactSet = JSON.parse(importPayload) as unknown;
      const result = await apiClient.importArtifacts(projectId, { source: "manual-json", artifactSet: parsedArtifactSet });
      const validationIssues = readValidationIssues(result);
      setImportIssues(validationIssues);
      setImportStatus(validationIssues.length > 0 ? undefined : readImportStatusMessage(result));
      await onActionComplete(validationIssues.length === 0 && isRecord(result) && result.status === "imported" ? "import" : undefined);
    } catch (error) {
      if (error instanceof SyntaxError) {
        setImportIssues([{ code: "invalid-json", message: "Artifact JSON is invalid." }]);
        setImportStatus(undefined);
        await onActionComplete();
        return;
      }
      handleStageActionError(error, onActionError, onRecovery);
    }
  }

  function handleImportPayloadChange(value: string): void {
    setImportPayload(value);
    setImportIssues([]);
    setImportStatus(undefined);
  }

  async function runStageNoteSave(): Promise<void> {
    onActionStart();
    try {
      await apiClient.editStageNote(projectId, { stageId, note: stageNote });
      await onActionComplete();
    } catch (error) {
      handleStageActionError(error, onActionError, onRecovery);
    }
  }

  async function runApproval(): Promise<void> {
    const body = {
      stage: stageId, artifactVersion: artifact?.artifactVersion ?? 1, artifactHash: artifact?.artifactHash ?? "unknown",
      approver: "local-operator"
    };
    if (isStoryboard && generated.canApproveSelection) {
      await generated.approveSelection(body);
      return;
    }
    await onWorkflowMutation({ kind: "approval", projectId, stage: body.stage,
      artifactVersion: body.artifactVersion, artifactHash: body.artifactHash }, () => apiClient.approveStage(projectId, body));
  }

  async function runRegeneration(): Promise<void> {
    onActionStart();
    try {
      await apiClient.requestRegeneration(projectId, { stage: stageId, requestedBy: "local-operator" });
      await onActionComplete();
    } catch (error) {
      handleStageActionError(error, onActionError, onRecovery);
    }
  }
}

function EditorialHandoff({ projectPath }: { readonly projectPath: string }): ReactElement {
  const [copyStatus, setCopyStatus] = useState<string>();

  async function copyPath(): Promise<void> {
    try {
      await navigator.clipboard.writeText(projectPath);
      setCopyStatus("Project path copied.");
    } catch {
      setCopyStatus("Clipboard unavailable. Select and copy the path above.");
    }
  }

  return (
    <section className="vc-editorial-handoff" aria-labelledby="editorial-handoff-heading">
      <h3 id="editorial-handoff-heading">Project folder for your script agent</h3>
      <p>Give this folder to your agent with <code>$video-script-with-images-v2</code>.
        When the agent finishes, select <strong>Import generated results</strong>.</p>
      <p><code>{projectPath}</code></p>
      <button type="button" className="vc-secondary-action" onClick={() => void copyPath()}>Copy project path</button>
      {copyStatus === undefined ? null : <p role="status">{copyStatus}</p>}
    </section>
  );
}

interface ArtifactImportControlsProps {
  readonly importPayload: string;
  readonly importIssues: readonly ValidationIssueView[];
  readonly importStatus?: string;
  readonly onPayloadChange: (value: string) => void;
  readonly onImport: () => void;
  readonly onGeneratedImport?: () => Promise<void>;
  readonly generatedImportMessage?: string;
  readonly disabled: boolean;
}

function ArtifactImportControls({
  importPayload,
  importIssues,
  importStatus,
  onPayloadChange,
  onImport,
  onGeneratedImport,
  generatedImportMessage,
  disabled
}: ArtifactImportControlsProps): ReactElement {
  return (
    <section aria-label="Artifact import">
      {onGeneratedImport === undefined ? null : <div className="vc-generated-result-import">
        <button id="import-generated-results" type="button" disabled={disabled} onClick={() => void onGeneratedImport()}>Import generated results</button>
        {generatedImportMessage === undefined ? null : <p role="status">{generatedImportMessage}</p>}
      </div>}
      <label htmlFor="artifact-import-json">Import artifact JSON</label>
      <textarea id="artifact-import-json" value={importPayload} onChange={(event) => onPayloadChange(event.currentTarget.value)} />
      <button id="import-artifacts" type="button" disabled={disabled} onClick={onImport}>
        Import artifacts
      </button>
      {importStatus === undefined ? null : <p>{importStatus}</p>}
      {importIssues.map((issue) => (
        <p key={`${issue.code}-${issue.message}`}>{issue.message}</p>
      ))}
    </section>
  );
}

interface StageNoteControlsProps {
  readonly stageNote: string;
  readonly onStageNoteChange: (value: string) => void;
  readonly onSave: () => void;
  readonly disabled: boolean;
}

function StageNoteControls({ stageNote, onStageNoteChange, onSave, disabled }: StageNoteControlsProps): ReactElement {
  return (
    <section aria-label="Stage notes">
      <label htmlFor="stage-note">Stage note</label>
      <textarea id="stage-note" value={stageNote} onChange={(event) => onStageNoteChange(event.currentTarget.value)} />
      <button type="button" disabled={disabled} onClick={onSave}>
        Save stage note
      </button>
    </section>
  );
}

interface ApprovalControlsProps {
  readonly approval?: ApprovalSummaryView;
  readonly handoffs: readonly HandoffSummaryView[];
  readonly artifact: ArtifactSummaryView;
  readonly stageId: ReviewableArtifactStageId;
  readonly onApprove: () => void;
  readonly onRegenerate: () => void;
  readonly disabled: boolean;
  readonly approvalBlocked: boolean;
  readonly approveLabel?: string;
}

function ApprovalControls({ approval, handoffs, artifact, stageId, onApprove, onRegenerate, disabled, approvalBlocked, approveLabel }: ApprovalControlsProps): ReactElement {
  const stageLabel = formatStageLabel(stageId);
  return (
    <section id={stageSectionId(stageId, "editorial-approval")} aria-label="Approval controls" tabIndex={-1}>
      {handoffs.map((handoff) => (handoff.nextAction === undefined ? null : <p key={handoff.taskId ?? handoff.status}>{handoff.nextAction}</p>))}
      <button id={`approve-${stageId}`} type="button" disabled={disabled || approvalBlocked || approval?.canApprove !== true || artifact.readiness !== "ready"} onClick={onApprove}>
        {approveLabel ?? `Approve ${stageLabel}`}
      </button>
      <button type="button" disabled={disabled || approval?.canRequestRegeneration !== true} onClick={onRegenerate}>
        Request regenerate {stageLabel}
      </button>
    </section>
  );
}

interface ArtifactSummaryView {
  readonly reviewFlags?: readonly ShellReviewFlagDto[];
  readonly stageId: ReviewableArtifactStageId;
  readonly readiness: string;
  readonly artifactVersion?: number;
  readonly artifactHash?: string;
  readonly editableFields: readonly EditableFieldView[];
  readonly validationIssues: readonly ValidationIssueView[];
}

type EditableFieldView = ShellEditableFieldDto;

interface ValidationIssueView {
  readonly segmentId?: string;
  readonly sceneId?: string;
  readonly requirementId?: string;
  readonly recovery?: string;
  readonly code: string;
  readonly message: string;
  readonly memberPath?: string;
  readonly upstream?: string;
  readonly field?: string;
  readonly outputId?: string;
}

interface ApprovalSummaryView {
  readonly stage: ReviewableArtifactStageId;
  readonly approvalId?: string;
  readonly canApprove: boolean;
  readonly canRequestRegeneration: boolean;
}

interface HandoffSummaryView {
  readonly taskId?: string;
  readonly status: string;
  readonly nextAction?: string;
}

function readArtifactSummaries(value: unknown): readonly ArtifactSummaryView[] {
  if (!isRecord(value) || !Array.isArray(value.artifacts)) {
    return [];
  }

  return value.artifacts.filter(isArtifactSummaryView);
}

function isArtifactSummaryView(value: unknown): value is ArtifactSummaryView {
  return (
    isRecord(value) &&
    isReviewableStageId(value.stageId) &&
    (value.reviewFlags === undefined || (Array.isArray(value.reviewFlags) && value.reviewFlags.every(isReviewFlagView))) &&
    typeof value.readiness === "string" &&
    (value.artifactVersion === undefined || typeof value.artifactVersion === "number") &&
    (value.artifactHash === undefined || typeof value.artifactHash === "string") &&
    Array.isArray(value.editableFields) &&
    value.editableFields.every(isEditableFieldView) &&
    Array.isArray(value.validationIssues) &&
    value.validationIssues.every(isValidationIssueView)
  );
}

function isReviewFlagView(value: unknown): value is ShellReviewFlagDto {
  return isRecord(value) && typeof value.flagId === "string" && typeof value.kind === "string" &&
    typeof value.message === "string" && typeof value.blocking === "boolean" && typeof value.artifactKind === "string" &&
    isRecord(value.resolution) && typeof value.resolution.status === "string" &&
    (value.resolution.notes === undefined || typeof value.resolution.notes === "string") &&
    (value.resolution.resolvedAt === undefined || typeof value.resolution.resolvedAt === "string");
}

function isEditableFieldView(value: unknown): value is EditableFieldView {
  return (
    isRecord(value) &&
    typeof value.path === "string" &&
    typeof value.kind === "string" &&
    typeof value.value === "string" &&
    typeof value.label === "string" &&
    (value.linkedNarration === undefined || isLinkedNarrationView(value.linkedNarration))
  );
}

function isLinkedNarrationView(value: unknown): value is NonNullable<ShellEditableFieldDto["linkedNarration"]> {
  return isRecord(value) && typeof value.sceneId === "string" && isRecord(value.expectedVersion) &&
    typeof value.expectedVersion.version === "number" && typeof value.expectedVersion.hash === "string" &&
    Array.isArray(value.sections) && value.sections.length > 0 &&
    value.sections.every((section) => isRecord(section) && typeof section.kind === "string" && typeof section.text === "string");
}

function readValidationIssues(value: unknown): readonly ValidationIssueView[] {
  if (!isRecord(value) || !Array.isArray(value.issues)) {
    return [];
  }

  return value.issues.filter(isValidationIssueView);
}

function readImportStatusMessage(value: unknown): string {
  if (!isRecord(value) || value.status !== "imported") {
    return "Import completed.";
  }

  const version = isRecord(value.version) && typeof value.version.version === "number" ? value.version.version : undefined;
  if (version !== undefined) {
    return `Artifacts imported. Active version: ${version}.`;
  }

  if (isRecord(value.artifactSet) && isRecord(value.artifactSet.version) && typeof value.artifactSet.version.version === "number") {
    return `Artifacts imported. Active version: ${value.artifactSet.version.version}.`;
  }

  return "Artifacts imported.";
}

function readApprovalSummaries(value: unknown): readonly ApprovalSummaryView[] {
  if (!isRecord(value) || !Array.isArray(value.approvals)) {
    return [];
  }

  return value.approvals.filter(isApprovalSummaryView);
}

function isApprovalSummaryView(value: unknown): value is ApprovalSummaryView {
  return (
    isRecord(value) &&
    isReviewableStageId(value.stage) &&
    (value.approvalId === undefined || typeof value.approvalId === "string") &&
    typeof value.canApprove === "boolean" &&
    typeof value.canRequestRegeneration === "boolean"
  );
}

function readHandoffSummaries(value: unknown): readonly HandoffSummaryView[] {
  if (!isRecord(value) || !Array.isArray(value.handoffs)) {
    return [];
  }

  return value.handoffs.filter(isHandoffSummaryView);
}

function isHandoffSummaryView(value: unknown): value is HandoffSummaryView {
  return (
    isRecord(value) &&
    (value.taskId === undefined || typeof value.taskId === "string") &&
    typeof value.status === "string" &&
    (value.nextAction === undefined || typeof value.nextAction === "string")
  );
}

function isValidationIssueView(value: unknown): value is ValidationIssueView {
  return isRecord(value) && typeof value.code === "string" && typeof value.message === "string";
}

interface NarrationReviewFeedback {
  readonly result: SavedBoundaryReview;
  readonly transition: ShellBoundaryReviewTransition;
  readonly refresh: "checking" | "checked" | "unavailable";
  readonly regenerated?: boolean;
}

function NarrationTab(props: StageContentProps): ReactElement {
  const { apiClient, projectId, stageData, actionDisabled, narrationActionLabel, onNarrationActionStart, onActionComplete, onActionError, onRecovery } = props;
  const preview = readNarrationPreview(stageData);
  const [readiness, setReadiness] = useState<ShellNarrationReadinessDto | undefined>();
  const [actionIssues, setActionIssues] = useState<readonly ShellNarrationIssueDto[]>([]);
  const [stage, setStage] = useState<ShellNarrationStageDto | undefined>(preview.stage);
  const [outcome, setOutcome] = useState<ShellNarrationActionOutcomeDto | undefined>();
  const [blockedAction, setBlockedAction] = useState<string | undefined>();
  const [reviewFeedback, setReviewFeedback] = useState<NarrationReviewFeedback>();
  const [inspectedConfirmation, setInspectedConfirmation] = useState<ShellBoundaryReviewTransition>();
  const reviewRefresh = useRef<AbortController | undefined>(undefined);
  const acknowledgedReviewRevision = useRef(0);
  const latestStageData = useRef(stageData);
  latestStageData.current = stageData;
  const actionSequence = useRef(0);
  useEffect(() => () => { actionSequence.current++; reviewRefresh.current?.abort(); }, [projectId, apiClient]);
  const segments = stage?.segments ?? (preview.status === "ready" ? preview.segments : []);
  const issues = uniqueNarrationDiagnostics([
    ...actionIssues, ...(stage?.issues ?? []), ...(stage?.pacing?.issues ?? []),
    ...(preview.status === "blocked" ? preview.issues : []),
    ...segments.flatMap(segment => segment.issues ?? []), ...(readiness?.issues ?? [])
  ]);
  const warnings = uniqueNarrationDiagnostics([
    ...(stage?.warnings ?? []), ...(preview.status === "ready" ? preview.warnings : []),
    ...segments.flatMap(segment => segment.warnings), ...(readiness?.warnings ?? [])
  ]);
  const transitionReviews = stage?.projectId === projectId ? stage.pacing?.reviewTransitions : undefined;
  const feedbackBinding = stage?.pacing?.boundaryOutcomes?.find(row => row.boundaryId === reviewFeedback?.result.boundaryId)?.bindingHash
    ?? transitionReviews?.find(row => row.boundaryId === reviewFeedback?.result.boundaryId)?.bindingHash;
  const reviewSourceChanged = reviewFeedback !== undefined && feedbackBinding !== undefined && feedbackBinding !== reviewFeedback.result.bindingHash;
  const savedOmission = inspectedConfirmation !== undefined && stage?.pacing?.boundaryOutcomes?.some(row =>
    row.outcome === "pause-omitted" && row.boundaryId === inspectedConfirmation.boundaryId && row.bindingHash === inspectedConfirmation.bindingHash);
  const reviewNeedsGeneration = savedOmission || (reviewFeedback !== undefined && !reviewSourceChanged && !reviewFeedback.regenerated);
  const checkingReview = reviewFeedback?.refresh === "checking" && !reviewSourceChanged;
  const mutationsDisabled = actionDisabled || narrationActionLabel !== undefined;
  const narrationDisabled = mutationsDisabled || checkingReview;
  const generationAllowed = stage?.numericSpeechPreparation?.approval !== "pending";
  const nextAction = reviewNeedsGeneration && stage?.recommendedNextAction === "prepare-package" ? "generate-timeline" : stage?.recommendedNextAction;
  const reuseTiming = nextAction === "generate-timing" && stage?.issues.some(issue =>
    issue.code === "missing-timing" && issue.alignmentRecovery === "reuse-current");

  useEffect(() => {
    setStage(preview.stage);
  }, [stageData]);

  return guidedStageContent({
    ...props,
    stageData: stage ? { status: "ready", segments: stage.segments, warnings: stage.warnings, stage } : stageData,
    actionDisabled: narrationDisabled || reviewNeedsGeneration
  }, (
    <section aria-label="Narration preview" className="vc-stage-workspace">
      <NarrationActions
        disabled={narrationDisabled}
        generationAllowed={generationAllowed}
        pendingLabel={narrationActionLabel}
        nextAction={nextAction}
        hasProductionAudio={stage !== undefined && stage.segments.length > 0 && stage.segments.every((segment) => segment.audioValidity === "verified")}
        onGenerate={() => void runNarrationAction("Generating narration…", () => apiClient.generateNarration(projectId))}
        onTiming={() => void runNarrationAction("Generating subtitle timing…", () => reuseTiming
          ? apiClient.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" })
          : apiClient.generateSubtitleTiming(projectId))}
        onCaptionRefresh={() => void runNarrationAction("Refreshing source captions…", () => apiClient.generateSubtitleTiming(projectId, { alignmentMode: "reuse-current" }), "Caption refresh")}
        onExport={() => void runNarrationAction("Exporting subtitles…", () => apiClient.exportSubtitles(projectId))}
        onTimeline={() => void runNarrationAction("Generating the production timeline…", () => apiClient.generateProductionTimeline(projectId), "Production timeline generation")}
        onReadiness={() => void refreshReadiness()}
      />
      <NarrationStageSummary apiClient={apiClient} projectId={projectId} stage={stage} outcome={outcome} blockedAction={blockedAction} issues={issues} warnings={warnings} nextAction={nextAction} />
      {savedOmission && !reviewFeedback && <p>Generate the production timeline to apply the saved listening confirmation.</p>}
      {reviewFeedback && <section aria-label="Boundary review result" className="vc-work-panel vc-boundary-review__panel">
        <p role="status">Review {reviewFeedback.result.status} for {reviewFeedback.transition.outgoing.sceneId} → {reviewFeedback.transition.incoming.sceneId} (revision {reviewFeedback.result.revision}).</p>
        {reviewSourceChanged ? <p>Narration source changed. This review belongs to the earlier source.</p> : reviewNeedsGeneration && <>
          <p>Generate the production timeline to apply this change.</p>
          {checkingReview && <p role="status">Checking current timeline readiness…</p>}
          {reviewFeedback.refresh === "unavailable" && <>
            <p role="alert">Current timeline readiness could not be checked.</p>
            <button type="button" disabled={narrationDisabled} onClick={() => void refreshReviewReadiness(reviewFeedback)}>Retry Narration readiness</button>
          </>}
        </>}
        <details>
          <summary>Saved review identity</summary>
          <p>Project {reviewFeedback.result.projectId}, boundary {reviewFeedback.result.boundaryId}, decision {reviewFeedback.result.decision.decisionId}.</p>
          <p>Source binding {reviewFeedback.result.bindingHash}</p>
          {reviewFeedback.result.decision.action === "confirm" ? <>
            <p>Candidate {reviewFeedback.result.decision.candidate.candidateId}, preview pair {reviewFeedback.result.decision.previews.previewPairId}.</p>
            <p>{reviewFeedback.result.decision.note}</p>
          </> : <p>{reviewFeedback.result.decision.reason}</p>}
        </details>
      </section>}
      {transitionReviews?.length ? (
        <section aria-label="Optional transition review" className="vc-work-panel">
          <h3>Optional transition review</h3>
          {transitionReviews.map(transition => (
            <BoundaryReviewTransition key={`${projectId}:${transition.boundaryId}:${transition.bindingHash}`} apiClient={apiClient}
              projectId={projectId} transition={transition} disabled={mutationsDisabled}
              minimumRevision={reviewFeedback?.result.revision ?? 0} onRead={observeReview} onSaved={acknowledgeReview} />
          ))}
        </section>
      ) : null}
      <NumericSpeechPanel key={projectId} apiClient={apiClient} projectId={projectId} disabled={mutationsDisabled || props.readinessReadPending}
        sourceVersion={stageData} issues={stage?.issues ?? (preview.status === "blocked" ? preview.issues : undefined)}
        preparation={stage?.numericSpeechPreparation}
        onEditorialRecovery={target => target.stageId === "storyboard"
          ? props.onNavigate("storyboard", `field-${target.sceneId}.narration`, true)
          : props.onNavigate("script", "vc-script-edit-guidance", true)}
        onChanged={onActionComplete} />
      {segments.map((segment) => (
        <article key={segment.segmentId} aria-label={`${segment.segmentId} narration`} className="vc-work-panel">
          <header className="vc-work-panel__heading">
            <h3>{segment.segmentId}</h3>
            <span className="vc-work-tag" data-tone={segment.audioValidity === "verified" ? "ready" : undefined}>{segment.status}</span>
          </header>
          <p className="vc-narration-excerpt">{segment.textPreview}</p>
          {segment.providerId === undefined ? null : <p>{segment.providerId}</p>}
          {segment.durationSeconds === undefined ? null : <p>Measured duration: {segment.durationSeconds} seconds</p>}
          <button
            id={`narration-segment-${segment.segmentId}`}
            type="button"
            disabled={mutationsDisabled || !generationAllowed || (segment.audioValidity === "missing" && stage?.issues.some(issue => issue.segmentId === segment.segmentId
              && isNumericSpeechIssueCode(issue.code)) === true)}
            onClick={() => void runNarrationAction(
              `${segment.audioValidity === "missing" ? "Generating" : "Regenerating"} narration for ${segment.segmentId}…`,
              () => apiClient.regenerateNarrationSegment(projectId, segment.segmentId)
            )}
          >
            {segment.audioValidity === "missing" ? "Generate" : "Regenerate"} {segment.segmentId}
          </button>
        </article>
      ))}
      <NarrationReadiness readiness={readiness} />
    </section>
  ));

  function observeReview(transition: ShellBoundaryReviewTransition, hasCurrentConfirmation: boolean): void {
    setInspectedConfirmation(previous => hasCurrentConfirmation ? transition : previous?.boundaryId === transition.boundaryId ? undefined : previous);
  }

  function acknowledgeReview(result: SavedBoundaryReview, transition: ShellBoundaryReviewTransition): void {
    if (result.revision <= acknowledgedReviewRevision.current) return;
    acknowledgedReviewRevision.current = result.revision;
    if (result.status === "revoked") observeReview(transition, false);
    const feedback = { result, transition, refresh: "checking" as const };
    setReviewFeedback(feedback);
    reviewRefresh.current?.abort();
    reviewRefresh.current = undefined;
    void refreshReviewReadiness(feedback);
  }

  async function refreshReviewReadiness(feedback: NarrationReviewFeedback): Promise<void> {
    if (reviewRefresh.current) return;
    const controller = new AbortController();
    reviewRefresh.current = controller;
    const upstream = latestStageData.current;
    const action = actionSequence.current;
    function updateRefresh(refresh: NarrationReviewFeedback["refresh"]): void {
      setReviewFeedback(previous => previous?.result === feedback.result ? { ...previous, refresh } : previous);
    }
    updateRefresh("checking");
    try {
      const refreshed = readNarrationPreview(await apiClient.readNarrationPreview(projectId, { signal: controller.signal })).stage;
      if (controller.signal.aborted) return;
      if (latestStageData.current !== upstream || actionSequence.current !== action || refreshed?.projectId !== projectId) {
        updateRefresh("unavailable");
        return;
      }
      setStage(refreshed);
      updateRefresh("checked");
    } catch {
      if (!controller.signal.aborted) updateRefresh("unavailable");
    } finally {
      if (reviewRefresh.current === controller) reviewRefresh.current = undefined;
    }
  }

  async function runNarrationAction(label: string, action: () => Promise<unknown>, failureLabel?: string): Promise<void> {
    if (mutationsDisabled) return;
    const pending = onNarrationActionStart(label);
    if (!pending) return;
    const sequence = ++actionSequence.current;
    try {
      setActionIssues([]);
      setReadiness(undefined);
      setBlockedAction(undefined);
      const result = await action();
      if (sequence === actionSequence.current && isNarrationMutationResponse(result) && result.stage.projectId === projectId) {
        setStage(result.stage);
        if (result.status === "succeeded") {
          setOutcome(result.outcome);
          if (result.outcome.action === "generate-timeline" && result.stage.pacing?.status === "current"
            && result.stage.artifacts.some(artifact => artifact.kind === "production-timeline" && artifact.current)) {
            setReviewFeedback(previous => previous && previous.result === reviewFeedback?.result ? { ...previous, regenerated: true } : previous);
            setInspectedConfirmation(previous => previous === inspectedConfirmation ? undefined : previous);
          }
        } else {
          setActionIssues(result.issues);
          setBlockedAction(failureLabel);
        }
      }
      await pending.refresh();
    } catch (error) {
      if (sequence !== actionSequence.current) return;
      setBlockedAction(failureLabel);
      const payload = error instanceof ShellApiError ? error.payload : error;
      if (isNarrationMutationResponse(payload) && payload.status === "blocked" && payload.stage.projectId === projectId) {
        setStage(payload.stage);
      }
      const issues = readNarrationIssuesFromError(error);
      if (issues.length > 0) {
        setActionIssues(issues);
        await pending.refresh();
        return;
      }
      handleStageActionError(error, onActionError, onRecovery);
    } finally {
      pending.finish();
    }
  }

  async function refreshReadiness(): Promise<void> {
    if (narrationDisabled) return;
    const pending = onNarrationActionStart("Checking narration readiness…");
    if (!pending) return;
    const sequence = ++actionSequence.current;
    try {
      const result = await apiClient.readNarrationReadiness(projectId);
      if (sequence === actionSequence.current) setReadiness(result);
      await pending.refresh();
    } catch (error) {
      if (sequence === actionSequence.current) handleStageActionError(error, onActionError, onRecovery);
    } finally {
      pending.finish();
    }
  }
}

interface NarrationActionsProps {
  readonly disabled: boolean;
  readonly generationAllowed: boolean;
  readonly pendingLabel?: string;
  readonly nextAction?: ShellNarrationStageDto["recommendedNextAction"];
  readonly hasProductionAudio: boolean;
  readonly onGenerate: () => void;
  readonly onTiming: () => void;
  readonly onCaptionRefresh: () => void;
  readonly onExport: () => void;
  readonly onTimeline: () => void;
  readonly onReadiness: () => void;
}

function NarrationActions({ disabled, generationAllowed, pendingLabel, nextAction, hasProductionAudio, onGenerate, onTiming, onCaptionRefresh, onExport, onTimeline, onReadiness }: NarrationActionsProps): ReactElement {
  return (
    <section className="vc-work-panel" aria-label="Narration and subtitle actions">
      <h3>Narration and subtitle actions</h3>
      {pendingLabel ? <p role="status">{pendingLabel}</p> : null}
      <ActionGroup label="Generation and export">
        <button id="generate-narration" className={nextAction === undefined || nextAction === "generate-audio" ? "vc-primary-action" : undefined} type="button" disabled={disabled || !generationAllowed || (nextAction !== undefined && nextAction !== "generate-audio")} onClick={onGenerate}>
          Generate narration
        </button>
        <button id="generate-subtitle-timing" className={nextAction === "generate-timing" ? "vc-primary-action" : undefined} type="button" disabled={disabled || (nextAction !== undefined && nextAction !== "generate-timing" && !(nextAction === "review-caption-failure" && hasProductionAudio))} onClick={onTiming}>
          {nextAction === "review-caption-failure" ? "Retry subtitle timing" : "Generate subtitle timing"}
        </button>
        <button id="export-subtitles" className={nextAction === "export-subtitles" ? "vc-primary-action" : undefined} type="button" disabled={disabled || (nextAction !== undefined && nextAction !== "export-subtitles")} onClick={onExport}>
          Export subtitles
        </button>
        <button id="generate-production-timeline" className={nextAction === "generate-timeline" ? "vc-primary-action" : undefined} type="button" disabled={disabled || (nextAction !== "generate-timeline" && nextAction !== "review-pacing-failure")} onClick={onTimeline}>
          {nextAction === "review-pacing-failure" ? "Retry production timeline" : "Generate production timeline"}
        </button>
      </ActionGroup>
      <div className="vc-work-inset">
        <ActionGroup label="Caption and readiness refresh">
          <button id="refresh-source-captions" type="button" disabled={disabled || !hasProductionAudio} aria-describedby="caption-refresh-prerequisite" onClick={onCaptionRefresh}>
            Refresh captions from existing alignment
          </button>
          <button type="button" disabled={disabled} onClick={onReadiness}>Refresh readiness</button>
        </ActionGroup>
        <p id="caption-refresh-prerequisite" className="vc-work-note">Reuse the existing alignment without generating audio or running speech recognition. If alignment is missing or stale, generate subtitle timing first.</p>
      </div>
    </section>
  );
}

function NarrationStageSummary({
  apiClient,
  projectId,
  stage,
  outcome,
  blockedAction,
  issues,
  warnings,
  nextAction
}: {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stage?: ShellNarrationStageDto;
  readonly outcome?: ShellNarrationActionOutcomeDto;
  readonly blockedAction?: string;
  readonly issues: readonly ShellNarrationIssueDto[];
  readonly warnings: readonly ShellNarrationWarningDto[];
  readonly nextAction?: ShellNarrationStageDto["recommendedNextAction"];
}): ReactElement | null {
  const captionBlocked = issues.some((issue) => issue.expectedSpokenText !== undefined || ["caption-timing-unsatisfied", "caption-correspondence-unresolved", "caption-storage-failed"].includes(issue.code));
  const diagnostics = <NarrationDiagnostics apiClient={apiClient} projectId={projectId} issues={issues} warnings={warnings} captionBlocked={captionBlocked} />;
  if (stage === undefined) return diagnostics;
  const success = outcome ?? (stage.lastSuccess === undefined
    ? undefined
    : { ...stage.lastSuccess, status: "succeeded" as const, changedSegmentIds: [], invalidated: stage.invalidations });
  const invalidations = outcome?.invalidated ?? stage.invalidations;
  const pacingBlocked = stage.recommendedNextAction === "review-pacing-failure" || issues.some(issue => issue.boundaryDiagnostic !== undefined);
  const recoveryBlocked = captionBlocked || pacingBlocked || blockedAction !== undefined;
  const successSegmentId = outcome?.changedSegmentIds[0] ?? stage.lastSuccess?.segmentId;
  return (
    <section className="vc-work-panel" aria-label="Narration workflow status" id={stage.recommendedNextAction === "review-caption-failure" ? "caption-failure-review" : undefined}>
      <h3>Narration workflow status</h3>
      <p>Next action: {formatNarrationNextAction(nextAction ?? stage.recommendedNextAction)}</p>
      {blockedAction === undefined ? null : <p>{blockedAction} is blocked.</p>}
      {stage.pacing ? <p>Scene pause: {stage.pacing.policy.scenePauseSeconds} seconds; visual lead-in: {stage.pacing.policy.sceneVisualLeadInSeconds} seconds.</p> : null}
      {nextAction === "prepare-package" ? <p>Prepare and approve a successor package in the Render tab, then render it.</p> : null}
      {stage.recommendedNextAction === "review-pacing-failure" ? <p>Scene pacing is blocked.</p> : null}
      {captionBlocked ? <>
        <p>Subtitle generation is blocked.</p>
        {!issues.some(issue => issue.partitionFailure) &&
          <p>An unchanged timing retry may repeat this failure. Review the constraint and remediation before retrying.</p>}
      </> : null}
      {success === undefined ? null : recoveryBlocked
        ? <p>Earlier successful action: {formatNarrationAction(success.action)}{successSegmentId === undefined ? "" : ` (${successSegmentId})`} at {success.completedAt}.</p>
        : <p>{formatNarrationAction(success.action)} succeeded at {success.completedAt}.</p>}
      {stage.lastExportedAt && success?.action !== "export-subtitles"
        ? <p>Earlier successful action: Export subtitles at {stage.lastExportedAt}.</p> : null}
      {stage.segments.some((segment) => segment.audioValidity === "legacy")
        ? <p>Legacy narration is non-renderable; regenerate production audio.</p>
        : null}
      {invalidations.map((artifact) => (
        <p key={`${artifact.kind}-${artifact.invalidatedAt ?? "current"}`}>
          {formatNarrationArtifactKind(artifact.kind)} invalidated{artifact.reason === undefined ? "." : `: ${artifact.reason}`}
        </p>
      ))}
      {diagnostics}
      <NarrationBoundaryOutcomes outcomes={stage.pacing?.boundaryOutcomes ?? []} />
    </section>
  );
}

function narrationDiagnosticKey(value: ShellNarrationIssueDto | ShellNarrationWarningDto): string {
  if ("boundaryDiagnostic" in value && value.boundaryDiagnostic !== undefined) {
    return JSON.stringify([value.boundaryDiagnostic.diagnosticId, value.code, value.spanId]);
  }
  // The same wire diagnostic can arrive from independent reads with fields in a different order.
  return JSON.stringify(value, (key, field: unknown) => key === "audioPreviewId" || key === "wordingReview" || key === "wordingReviewKind" || key === "sentenceBreakReview" || key === "conflictPassages" ? undefined : isRecord(field) && !Array.isArray(field)
    ? Object.fromEntries(Object.entries(field).sort(([a], [b]) => a.localeCompare(b))) : field);
}

function uniqueNarrationDiagnostics<T extends ShellNarrationIssueDto | ShellNarrationWarningDto>(values: readonly T[]): T[] {
  const diagnostics = new Map<string, T>();
  for (const value of values) {
    const key = narrationDiagnosticKey(value);
    const previous = diagnostics.get(key);
    if (!previous || !previous.audioPreviewId && value.audioPreviewId) diagnostics.set(key, value);
  }
  return [...diagnostics.values()];
}

function NarrationDiagnostics({ apiClient, projectId, issues, warnings, captionBlocked }: {
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly issues: readonly ShellNarrationIssueDto[];
  readonly warnings: readonly ShellNarrationWarningDto[];
  readonly captionBlocked: boolean;
}): ReactElement {
  const captionWarnings = warnings.filter(warning => warning.replacement !== undefined);
  return <>
    {issues.length > 0 && <section aria-label="Narration blockers" className="vc-work-inset vc-work-inset--warning">
      <h3>Narration blockers</h3>
      {issues.map(issue => <NarrationIssueDetails key={narrationDiagnosticKey(issue)} issue={issue} apiClient={apiClient} projectId={projectId} />)}
    </section>}
    {captionWarnings.length > 0 && <section aria-label="Caption listening warnings" className="vc-work-inset vc-work-inset--warning">
      <h3>Caption listening warnings</h3>
      {captionWarnings.map(warning => (
        <NarrationReplacementDetails key={narrationDiagnosticKey(warning)} apiClient={apiClient} projectId={projectId} warning={warning} historical={captionBlocked} />
      ))}
    </section>}
    {warnings.filter(warning => warning.replacement === undefined).map(warning => (
      <p key={narrationDiagnosticKey(warning)}>{warning.message}</p>
    ))}
  </>;
}

const pauseOmissionMessages: Record<Extract<ShellNarrationBoundaryOutcome, { outcome: "pause-omitted" }>["reason"], string> = {
  "lexical-uncertainty": "The model could not verify the boundary words.",
  "weak-endpoint-support": "The model could not verify the speech edges.",
  "crop-disagreement": "The measured speech edges disagreed across source excerpts.",
  "detected-speech": "The proposed quiet interval contained speech.",
  "ambiguous-quiet-intervals": "Several quiet intervals remained ambiguous.",
  "excessive-displacement": "The candidate moved a speech edge beyond the allowed limit.",
  "incoming-quiet-too-far": "The quiet interval ended too far before the first word of the next scene.",
  "no-quiet-interval": "No eligible quiet interval was found.",
  "review-unconfirmed": "An eligible listening review is unconfirmed.",
  "review-declined": "Listening review was declined."
};

function NarrationBoundaryOutcomes({ outcomes }: { readonly outcomes: readonly ShellNarrationBoundaryOutcome[] }): ReactElement {
  const omitted = outcomes.filter(row => row.outcome === "pause-omitted");
  const verified = outcomes.filter(row => row.outcome !== "pause-omitted");
  const seconds = (value: number) => `${Number(value.toFixed(6))} ${value === 1 ? "second" : "seconds"}`;
  const transition = (row: ShellNarrationBoundaryOutcome) => `Transition from ${row.outgoing.sceneId} to ${row.incoming.sceneId}`;
  return <>
    {omitted.length > 0 && <section aria-label="Omitted scene pauses">
      <h2>Omitted scene pauses</h2>
      {omitted.map(row => <article key={row.boundaryId}>
        <h3>{transition(row)}</h3>
        <p>{pauseOmissionMessages[row.reason]}</p>
        <p>Requested total silence: {seconds(row.targetSilenceSeconds)}.</p>
        <p>Added silence: {seconds(row.addedSilenceSeconds)}. Original audio preserved.</p>
      </article>)}
    </section>}
    {verified.length > 0 && <section aria-label="Verified scene pauses">
      <h2>Verified scene pauses</h2>
      {verified.map(row => <article key={row.boundaryId}>
        <h3>{transition(row)}</h3>
        <p>{row.outcome === "automatic" ? "Automatically verified" : "Confirmed by operator listening"}</p>
        <p>Requested total silence: {seconds(row.targetSilenceSeconds)}.</p>
        <p>Verified natural silence: {seconds(row.naturalSilenceSeconds)}.</p>
        <p>Added silence: {seconds(row.addedSilenceSeconds)}.</p>
      </article>)}
    </section>}
  </>;
}

/** Source support describes a whole correction; it does not measure its internal words. */
function NarrationReplacementDetails({ apiClient, projectId, warning, historical }: {
  readonly apiClient: ShellApiClient; readonly projectId: string; readonly warning: ShellNarrationWarningDto; readonly historical: boolean;
}): ReactElement {
  const replacement = warning.replacement!;
  const [expanded, setExpanded] = useState(false);
  return <details onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>{warning.message}</summary>
    {historical ? <p>Earlier caption correction; current subtitle generation is blocked.</p> : null}
    <p>Segment: {warning.segmentId}</p>
    <p>Observed: {replacement.observedText || "(no recognized words)"}</p>
    <p>Approved: {replacement.approvedText || "(removed from captions)"}</p>
    <p>Source support: {replacement.startSeconds}–{replacement.endSeconds} seconds.</p>
    {expanded && !historical && warning.audioPreviewId && <CaptionWarningPlayer key={`${projectId}:${warning.audioPreviewId}`}
      apiClient={apiClient} projectId={projectId} previewId={warning.audioPreviewId} />}
    <p>Original word IDs: {replacement.sourceWordIds.join(", ") || "none; supported by the original anchor gap"}</p>
    {replacement.inferredSentenceBreaks?.map(({ approvedTokenIndex, before, after }) =>
      <p key={approvedTokenIndex}>Inferred sentence break between original words {before.wordId} and {after.wordId} ({before.endSeconds.toFixed(3)}–{after.startSeconds.toFixed(3)} seconds).</p>)}
    {replacement.confirmedSentenceBreak
      ? <p>Confirmed sentence break between original words {replacement.confirmedSentenceBreak.before.wordId} and {replacement.confirmedSentenceBreak.after.wordId}.</p>
      : <p>Listen to this interval before accepting the spoken audio. Caption correction preserves the audio.</p>}
  </details>;
}

/** Keeps optional candidate measurements distinct from source audio duration. */
function NarrationIssueDetails({ issue, apiClient, projectId }: {
  readonly issue: ShellNarrationIssueDto;
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
}): ReactElement {
  if (issue.partitionFailure) {
    const conflict = issue.conflict;
    return <article className="vc-narration-blocker">
      <p className="vc-narration-blocker__message">{issue.message}</p>
      {issue.segmentId !== undefined && <p><strong>Segment:</strong> {issue.segmentId}</p>}
      {conflict?.startSeconds !== undefined && conflict.endSeconds !== undefined &&
        <p><strong>Source support:</strong> {Number(conflict.startSeconds.toFixed(3))}–{Number(conflict.endSeconds.toFixed(3))} seconds.</p>}
      {conflict?.observedText && <p><strong>Observed excerpt:</strong> {conflict.observedText}</p>}
      {conflict?.approvedText && <p><strong>Approved excerpt:</strong> {conflict.approvedText}</p>}
      {issue.remediation !== undefined && <p>{issue.remediation}</p>}
    </article>;
  }
  const diagnostic = issue.boundaryDiagnostic;
  const range = diagnostic?.sourceRange;
  return (
    <article className="vc-narration-blocker">
      <p className="vc-narration-blocker__message">{issue.message}</p>
      {issue.boundarySceneIds ? <p>Transition from {issue.boundarySceneIds[0]} to {issue.boundarySceneIds[1]}</p>
        : issue.boundaryId ? <p><strong>Boundary:</strong> {issue.boundaryId}</p> : null}
      {diagnostic?.affected.map(owner => <p key={owner.side}>
        {owner.side === "outgoing" ? "Outgoing" : "Incoming"} word in {owner.sceneId}, segment {owner.segmentId}: “{owner.effectiveText}”
      </p>)}
      {range && <p>Diagnostic source range in {range.segmentId}, frames {range.startFrame}–{range.endFrame} (end excluded).</p>}
      {diagnostic && !issue.message.includes(diagnostic.remediation) && diagnostic.remediation !== issue.remediation
        ? <p>{diagnostic.remediation}</p> : null}
      {issue.sceneId === undefined ? null : <p><strong>Scene:</strong> {issue.sceneId}</p>}
      {issue.segmentId === undefined ? null : <p><strong>Segment:</strong> {issue.segmentId}</p>}
      {issue.segmentIds === undefined ? null : <p><strong>Segments:</strong> {issue.segmentIds.join(", ")}</p>}
      {issue.cueId === undefined ? null : <p><strong>Cue:</strong> {issue.cueId}</p>}
      {issue.measuredDurationSeconds === undefined ? null : <p><strong>Available display time:</strong> at most {issue.measuredDurationSeconds} seconds.</p>}
      {issue.requiredDurationSeconds === undefined ? null : <p><strong>Required display time:</strong> {issue.requiredDurationSeconds} seconds.</p>}
      {issue.expectedSpokenText === undefined ? null : <p><strong>Expected spoken wording:</strong> {issue.expectedSpokenText}</p>}
      {issue.conflict === undefined && issue.expression && <p><strong>Script text near the issue:</strong> {issue.expression}</p>}
      {issue.conflict === undefined && issue.startSeconds !== undefined && issue.endSeconds !== undefined
        && <p><strong>Source support:</strong> {issue.startSeconds}–{issue.endSeconds} seconds.</p>}
      {issue.conflict === undefined ? null : <>
        <div className="vc-narration-blocker__comparison">
          {issue.sentenceBreakReview ? <>
            <p><strong>Observed passage:</strong> {issue.sentenceBreakReview.observedPassage}</p>
            <p><strong>Proposed passage:</strong> {issue.sentenceBreakReview.approvedPassage}</p>
          </> : issue.conflictPassages ? <>
            <p><strong>Speech recognition:</strong> {issue.conflictPassages.recognized.before}<mark>{issue.conflictPassages.recognized.difference}</mark>{issue.conflictPassages.recognized.after}</p>
            <p><strong>Approved script:</strong> {issue.conflictPassages.approved.before}<mark>{issue.conflictPassages.approved.difference}</mark>{issue.conflictPassages.approved.after}</p>
          </> : <>
            <p><strong>Observed:</strong> {issue.conflict.observedText || "(no recognized words)"}</p>
            <p><strong>Approved:</strong> {issue.conflict.approvedText || "(no approved words)"}</p>
          </>}
        </div>
        <p><strong>Reason:</strong> {issue.conflict.reason}</p>
        {issue.conflict.startSeconds === undefined || issue.conflict.endSeconds === undefined ? null
          : <p><strong>Source support:</strong> {issue.conflict.startSeconds}–{issue.conflict.endSeconds} seconds.</p>}
        <p><strong>Original word IDs:</strong> {issue.conflict.sourceWordIds.join(", ") || "none"}</p>
        <p><strong>Original anchors:</strong> {[...issue.conflict.beforeAnchors, ...issue.conflict.afterAnchors].map(a => a.wordId).join(", ") || "none"}</p>
        {issue.audioPreviewId && <CaptionWarningPlayer key={`${projectId}:${issue.audioPreviewId}`}
          apiClient={apiClient} projectId={projectId} previewId={issue.audioPreviewId} wordingReview={issue.wordingReview}
          wordingReviewKind={issue.wordingReviewKind} />}
        {issue.conflict.sentenceBreakCandidate && !issue.wordingReview
          && <p>Sentence-break confirmation is unavailable. Reload Narration &amp; Subtitles once the original recording is available.</p>}
        <p>Retry subtitle timing if recognition is wrong. If the speech is wrong, regenerate only the affected narration segment, then generate timing again.</p>
      </>}
      {issue.remediation === undefined ? null : <p>{issue.remediation}</p>}
    </article>
  );
}

function formatNarrationNextAction(action: ShellNarrationStageDto["recommendedNextAction"]): string {
  return ({
    "generate-audio": "Generate narration audio",
    "generate-timing": "Generate speech timing",
    "review-caption-failure": "Review caption failure",
    "review-numeric-speech": "Review numeric speech",
    "export-subtitles": "Export subtitles",
    "generate-timeline": "Generate production timeline",
    "ready-for-render": "Ready for render",
    "prepare-package": "Prepare successor package",
    "review-pacing-failure": "Review scene pacing failure"
  } as const)[action];
}

function formatNarrationAction(action: ShellNarrationActionOutcomeDto["action"]): string {
  return ({
    "generate-audio": "Generate audio",
    "regenerate-segment": "Regenerate segment",
    "generate-timing": "Generate timing",
    "export-subtitles": "Export subtitles",
    "generate-timeline": "Generate timeline"
  } as const)[action];
}

function formatNarrationArtifactKind(kind: ShellNarrationStageDto["artifacts"][number]["kind"]): string {
  return ({
    "speech-timing": "Speech timing",
    "rich-captions": "Rich captions",
    "subtitle-srt": "Subtitle SRT",
    "subtitle-vtt": "Subtitle VTT",
    "production-timeline": "Production timeline"
  } as const)[kind];
}

interface NarrationReadinessProps {
  readonly readiness?: ShellNarrationReadinessDto;
}

function NarrationReadiness({ readiness }: NarrationReadinessProps): ReactElement | null {
  if (readiness === undefined) {
    return null;
  }

  return (
    <section aria-label="Burned-in subtitle readiness" className="vc-work-panel">
      <h3>Burned-in subtitle readiness</h3>
      <p>{readiness.status}</p>
    </section>
  );
}

type NarrationPreviewView =
  | {
      readonly status: "ready";
      readonly segments: readonly ShellNarrationSegmentPreviewDto[];
      readonly warnings: readonly ShellNarrationWarningDto[];
      readonly stage?: ShellNarrationStageDto;
    }
  | {
      readonly status: "blocked";
      readonly issues: readonly ShellNarrationIssueDto[];
      readonly stage?: ShellNarrationStageDto;
    };

function readNarrationPreview(value: unknown): NarrationPreviewView {
  if (!isRecord(value)) {
    return {
      status: "blocked",
      issues: []
    };
  }
  if (value.status === "ready" && Array.isArray(value.segments)) {
    const stage = isRecord(value.stage) ? value.stage as unknown as ShellNarrationStageDto : undefined;
    return {
      status: "ready",
      segments: stage?.segments ?? value.segments.filter(isNarrationSegmentPreview),
      warnings: Array.isArray(value.warnings) ? value.warnings.filter(isValidationIssueView) : [],
      ...(stage === undefined ? {} : { stage })
    };
  }
  if (value.status === "blocked" && Array.isArray(value.issues)) {
    return {
      status: "blocked",
      issues: value.issues.filter(isValidationIssueView),
      ...(isRecord(value.stage) ? { stage: value.stage as unknown as ShellNarrationStageDto } : {})
    };
  }
  return {
    status: "blocked",
    issues: []
  };
}

function isNarrationMutationResponse(value: unknown): value is ShellNarrationMutationResponseDto {
  if (!isRecord(value) || !isRecord(value.stage)) return false;
  if (value.status === "blocked") return Array.isArray(value.issues) && value.issues.every(isValidationIssueView);
  return value.status === "succeeded" && isRecord(value.outcome) && value.outcome.status === "succeeded";
}

function isNarrationSegmentPreview(value: unknown): value is ShellNarrationSegmentPreviewDto {
  return (
    isRecord(value) &&
    typeof value.segmentId === "string" &&
    typeof value.sourceLabel === "string" &&
    typeof value.textPreview === "string" &&
    typeof value.status === "string" &&
    (value.providerId === undefined || typeof value.providerId === "string") &&
    (value.audioArtifactRef === undefined || typeof value.audioArtifactRef === "string") &&
    (value.durationSeconds === undefined || typeof value.durationSeconds === "number") &&
    (value.timingQuality === undefined || typeof value.timingQuality === "string") &&
    (value.issues === undefined || (Array.isArray(value.issues) && value.issues.every(isValidationIssueView))) &&
    Array.isArray(value.warnings) &&
    value.warnings.every(isValidationIssueView)
  );
}

function renderTrackingLabel(phase: Exclude<TrackedRenderAttempt["phase"], "terminal">): string {
  if (phase === "paused") return "Render tracking paused";
  if (phase === "retrying") return "Retrying render tracking";
  return "Render tracking live";
}

function RenderCheckTime({ checkedAt }: { readonly checkedAt: number }): ReactElement {
  const checkTime = new Date(checkedAt);
  return <time dateTime={checkTime.toISOString()}>{checkTime.toLocaleTimeString()}</time>;
}

function RenderRefreshFeedback({ label, refresh }: {
  readonly label: string;
  readonly refresh: ReturnType<typeof useRenderRefresh>;
}): ReactElement | null {
  if (refresh.phase === undefined) return null;
  if (refresh.phase === "checking") return <p role="status">Refreshing {label}…</p>;
  return (
    <div className="vc-work-inset vc-work-inset--warning">
      <p role="status">Could not refresh {label}. {refresh.message}</p>
      <button type="button" className="vc-secondary-action" onClick={refresh.retry}>Retry {label} refresh</button>
    </div>
  );
}

function RenderTab(props: StageContentProps): ReactElement {
  const {
    apiClient,
    projectId,
    stageData,
    renderObservation,
    onResumeRenderTracking,
    onRenderStarted,
    actionDisabled,
    packageAuthorityBlocked,
    onActionStart,
    onActionComplete,
    onActionError,
    onRecovery,
    selectedPackageTaskId,
    onPackageTaskSelect,
    packageMutationFeedback,
    packageAction,
    onPackageMutation,
    onPackageReadinessRetry,
    onPackageMutationFeedback,
    assessmentTrackingOptions,
    assessmentHistory,
    assessmentResume,
    onAssessmentStart,
    onAssessmentRelease,
    onAssessmentRefresh,
    onNavigate
  } = props;
  const data = readRenderStageData(stageData);
  const observed = renderObservation?.attempt;
  const status = observed === undefined ? data.status : {
    status: observed.status,
    attempt: observed,
    stage: observed.stage,
    lastStage: observed.lastStage,
    completedAt: observed.completedAt,
    outputRef: observed.status === "succeeded"
      ? data.outputs.find((output) => output.attemptId === observed.attemptId)?.artifactRef : undefined,
    recoveryMessage: observed.recovery?.message,
    blockingIssues: observed.blockingIssues ?? []
  };
  const blockingIssues = data.preflight.status === "unavailable" ? [] : data.preflight.blockingIssues;
  const warnings = data.preflight.status === "unavailable" ? [] : data.preflight.warnings;
  const canStart = canStartRender(props);
  const trackingPhase = renderObservation?.phase;
  const lastObserved = trackingPhase === "retrying" || trackingPhase === "paused";
  const renderPresentation = status === undefined ? undefined : presentRenderAttempt({
    ...status,
    attemptId: status.attempt?.attemptId,
    blockingIssueCodes: status.blockingIssues.map((issue) => issue.code)
  });

  return (
    <section aria-label="Render controls" className="vc-stage-workspace">
      {projectId === representativeSampleProjectId ? (
        <section aria-label="Representative sample profile" className="vc-work-panel">
          <h2>Representative sample production proof</h2>
          <p>
            This pinned project has a 24.8-second scope and uses the normal production workflow to prove three visual
            roles:
          </p>
          <ul>
            <li>Kinetic typography</li>
            <li>Generated diagram or timeline</li>
            <li>Approved frozen media</li>
          </ul>
        </section>
      ) : null}
      <ProductionPackageWorkflow
        apiClient={apiClient}
        projectId={projectId}
        stageData={stageData}
        disabled={actionDisabled}
        selectedTaskId={selectedPackageTaskId}
        mutationFeedback={packageMutationFeedback}
        packageAction={packageAction}
        onPackageMutation={onPackageMutation}
        onReadinessRetry={onPackageReadinessRetry}
        onSelectTask={onPackageTaskSelect}
        onMutationFeedback={onPackageMutationFeedback}
        onActionStart={onActionStart}
        onActionComplete={onActionComplete}
        onActionError={onActionError}
        onNavigate={onNavigate}
      />
      <section aria-label="Render video" className="vc-work-panel">
        <h3>Render video</h3>
        <p className="vc-work-note">{data.preflight.status === "unavailable" ? data.preflight.message : data.preflight.status}</p>
        {blockingIssues.map((issue) => (
          <p key={`blocking-${issue.code}-${issue.message}`} className="vc-work-inset vc-work-inset--warning">{issue.message}</p>
        ))}
        {warnings.map((issue) => (
          <p key={`warning-${issue.code}-${issue.message}`} className="vc-work-inset vc-work-inset--warning">{issue.message}</p>
        ))}
        {renderPresentation === undefined ? null : (
          <section aria-label="Render status" className="vc-work-inset">
            <p>{lastObserved ? "Last observed status" : "Status"}: {renderPresentation.label}</p>
            {renderPresentation.attemptId === undefined ? null : <p>Attempt: {renderPresentation.attemptId}</p>}
            {renderPresentation.currentStage === undefined ? null : <p>{lastObserved ? "Last observed stage" : "Current stage"}: {renderPresentation.currentStage}</p>}
            {renderObservation !== undefined && renderObservation.phase !== "terminal" ? (
              <>
                <p role="status">{renderTrackingLabel(renderObservation.phase)}</p>
                <p>Last checked: <RenderCheckTime checkedAt={renderObservation.checkedAt} /></p>
                {trackingPhase === "paused"
                  ? <button type="button" className="vc-secondary-action" onClick={onResumeRenderTracking}>Resume render tracking</button>
                  : null}
              </>
            ) : null}
            {renderPresentation.completedAt === undefined ? null : <p>Completed at: {renderPresentation.completedAt}</p>}
            {renderPresentation.outputRef === undefined ? null : <p className="vc-work-reference">Output: {renderPresentation.outputRef}</p>}
            {renderPresentation.diagnosticLastStage === undefined ? null : (
              <p>Final step completed: {renderPresentation.diagnosticLastStage}</p>
            )}
            {renderPresentation.recoveryMessage === undefined ? null : <p>{renderPresentation.recoveryMessage}</p>}
            {status?.blockingIssues.map((issue) => (
              <p key={`status-${issue.code}-${issue.message}`}>{issue.message}</p>
            ))}
          </section>
        )}
        {data.resourceMessages.map((message) => <p key={message}>{message}</p>)}
        {packageAuthorityBlocked ? <p>Package changes need a fresh readiness check after the pending action settles. Refresh Render to check again.</p> : null}
        <button id="start-render" className="vc-primary-action" type="button" disabled={!canStart} onClick={() => void runRenderAction()}>
          Start render
        </button>
        {data.logs === undefined ? null : (
          <InspectorRegion summary="Raw diagnostics">
            {data.logs.entries.map((entry, index) => (
              <p key={`${data.status?.attempt?.attemptId ?? "render-log"}-${index}`}>{entry.message}</p>
            ))}
          </InspectorRegion>
        )}
      </section>
      <ProductionQualityWorkflow
        apiClient={apiClient}
        projectId={projectId}
        stageData={stageData}
        disabled={actionDisabled}
        onActionStart={onActionStart}
        onActionComplete={onActionComplete}
        onActionError={onActionError}
        selectedTaskId={selectedPackageTaskId}
        onNavigate={onNavigate}
        assessmentTrackingOptions={assessmentTrackingOptions}
        assessmentHistory={assessmentHistory}
        assessmentResume={assessmentResume}
        onAssessmentStart={onAssessmentStart}
        onAssessmentRelease={onAssessmentRelease}
        onAssessmentRefresh={onAssessmentRefresh}
      />
      {data.outputs.length === 0 ? null : (
        <section aria-label="Previous successful technical renders" className="vc-work-panel">
          <h3>Successful technical renders</h3>
          {data.outputs.map((output) => <p className="vc-work-reference" key={output.artifactId}>{output.artifactRef}</p>)}
        </section>
      )}
    </section>
  );

  async function runRenderAction(): Promise<void> {
    onActionStart();
    try {
      const result = await (readProductionWorkflowStageData(stageData) === undefined
        ? apiClient.startRender(projectId)
        : apiClient.startProductionRender(projectId));
      onRenderStarted(result);
      onActionComplete();
    } catch (error) {
      handleStageActionError(error, onActionError, onRecovery);
    }
  }
}

interface ProductionPackageWorkflowProps {
  readonly onNavigate: (stageId: ShellStageId, targetId?: string) => void;
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageData: unknown;
  readonly disabled: boolean;
  readonly selectedTaskId?: string;
  readonly mutationFeedback?: ShellPackageMutationFeedback;
  readonly packageAction?: PackageActionState;
  readonly onPackageMutation: PackageMutationRunner;
  readonly onReadinessRetry: () => Promise<void>;
  readonly onSelectTask: (taskId: string) => void;
  readonly onMutationFeedback: (feedback?: ShellPackageMutationFeedback) => void;
  readonly onActionStart: () => void;
  readonly onActionComplete: () => Promise<unknown>;
  readonly onActionError: (message: string) => void;
}

type PackageOperation = "request" | "status" | "instructions" | "import" | "approve";

/**
 * Renders the package handoff as an external-authoring workflow.
 * The backend owns request construction and package validity; this component
 * only submits exact identities already present in the aggregate read model.
 */
function ProductionPackageWorkflow({
  apiClient,
  projectId,
  stageData,
  disabled,
  selectedTaskId,
  mutationFeedback,
  packageAction,
  onPackageMutation,
  onReadinessRetry,
  onSelectTask,
  onMutationFeedback,
  onActionStart,
  onActionComplete,
  onActionError,
  onNavigate
}: ProductionPackageWorkflowProps): ReactElement {
  const workflow = readProductionWorkflowStageData(stageData);
  const preparedRequest = workflow?.packageRequest.state === "available" ? workflow.packageRequest.value : undefined;
  const preparation = workflow?.packageRequest.preparation;
  const handoff = workflow?.packageHandoff.state === "available" && isRecord(workflow.packageHandoff.value)
    ? workflow.packageHandoff.value
    : undefined;
  const preview = workflow?.packagePreview.state === "available" && isRecord(workflow.packagePreview.value)
    ? workflow.packagePreview.value
    : undefined;
  const readiness = workflow?.packageReadiness.state === "available" && isRecord(workflow.packageReadiness.value)
    ? workflow.packageReadiness.value
    : undefined;
  const [taskStatus, setTaskStatus] = useState<string | undefined>();
  const [instruction, setInstruction] = useState<string | undefined>();
  const [operation, setOperation] = useState<PackageOperation | undefined>();
  const operationSequence = useRef(0);
  const [issues, setIssues] = useState<readonly ValidationIssueView[]>([]);
  const packageHandoffs = workflow?.packageHandoffs;
  const collection = packageHandoffs?.state === "available"
    ? packageHandoffs.value
    : packageHandoffs?.state === "blocked"
      ? packageHandoffs.value
      : undefined;
  const aggregateTaskId = readString(handoff, "taskId");
  const displayedTaskId = collection === undefined
    ? aggregateTaskId ?? selectedTaskId
    : selectedTaskId ?? aggregateTaskId;
  const displayedIdentity = packageWorkflowIdentity(projectId, displayedTaskId);
  const displayedIdentityRef = useRef(displayedIdentity);
  displayedIdentityRef.current = displayedIdentity;
  const displayedTaskStatus = taskStatus ?? (aggregateTaskId === displayedTaskId ? readString(handoff, "status") : undefined);
  const persistedIssues = readValidationIssues(mutationFeedback?.result);
  const displayedInstruction = instruction ?? mutationFeedback?.instruction;
  const identity = readPackageIdentity(readiness) ?? readPackageIdentity(preview);
  const evidence = { preview: preview ?? packageAction?.evidence?.preview,
    readiness: readiness ?? packageAction?.evidence?.readiness,
    approval: workflow?.packageApproval.state === "available" && isRecord(workflow.packageApproval.value) ? workflow.packageApproval.value : packageAction?.evidence?.approval };
  const manifest = readRecord(evidence.preview, "manifest") ?? readRecord(evidence.readiness, "manifest");
  const warningMessages = readPackageWarningMessages(evidence.preview, evidence.readiness, manifest);
  const attributionIds = readPackageAttributionIds(manifest);
  const controlsDisabled = disabled || operation !== undefined || packageAction?.phase === "mutating" || packageAction?.phase === "checking";
  const domainIssues = workflow === undefined ? [] : packageDomainIssues(workflow);
  const recoveryTaskStatus = packageAction?.kind === "import" && packageAction.phase !== "mutating" ? packageAction.inspectedTaskStatus : displayedTaskStatus;
  const domainRecoveryRequired = domainIssues.length > 0 || recoveryTaskStatus === "recovery-required" || recoveryTaskStatus === "failed" || persistedIssues.length > 0 || issues.length > 0;
  const preflight = readRenderStageData(stageData).preflight;
  const inspectionUnavailable = [workflow?.packageHandoffs, workflow?.packageHandoff, workflow?.packagePreview, workflow?.packageReadiness, workflow?.packageApproval]
    .some(resource => resource?.state === "unavailable") || preflight.status === "unavailable"
    || preflight.blockingIssues.some(issue => issue.code.startsWith("inspection-"));
  const readinessInspection = packageAction?.phase === "checking" ? "checking" as const
    : packageAction?.phase === "refresh-failed" || workflow?.packageReadiness.state === "unavailable" ? "unavailable" as const : undefined;
  const evidenceFreshness = (readableNow: boolean): PackageEvidenceFreshness =>
    readinessInspection ?? (readableNow ? "current" : "prior");
  const packagePresentation = presentPackageLifecycle({
    inputPreparationRequired: preparation?.required,
    preparedRequestAvailable: preparedRequest !== undefined,
    ...(displayedTaskId === undefined ? {} : { taskId: displayedTaskId }),
    ...(displayedTaskStatus === undefined ? {} : { taskStatus: displayedTaskStatus }),
    packageReady: readiness?.status === "ready" && !domainRecoveryRequired,
    packageApproved: workflow?.packageApproval.state === "available" && !domainRecoveryRequired,
    readinessInspection,
    domainRecoveryRequired
  });
  const actionsById = new Map(packagePresentation.actions.map((action) => [action.id, action]));
  const primaryAction = packagePresentation.actions.find((action) => action.primary);

  useEffect(() => {
    const aggregateStatus = readString(handoff, "status");
    if (aggregateTaskId === displayedTaskId && aggregateStatus !== undefined) setTaskStatus(aggregateStatus);
  }, [aggregateTaskId, displayedTaskId, handoff]);

  useEffect(() => {
    setTaskStatus(undefined);
    setInstruction(undefined);
    setOperation(undefined);
    setIssues([]);
  }, [displayedIdentity]);

  if (workflow === undefined) {
    return <section aria-label="Render package workflow" className="vc-work-panel"><p>Production package workflow is unavailable.</p></section>;
  }

  return (
    <section aria-label="Render package workflow" className="vc-work-panel">
      <h3>Render package</h3>
      {packageAction !== undefined || !inspectionUnavailable ? null : <section aria-label="Render readiness check">
        <p>Readiness check unavailable.</p>
        <button type="button" disabled={disabled} onClick={() => void onReadinessRetry()}>Retry readiness check</button>
      </section>}
      {packageAction === undefined || packageAction.phase === "mutating" ? null : (
        <section aria-label={packageAction.kind === "inspect" ? "Render readiness check" : "Saved package action"}>
          <p role="status">
            {packageAction.kind === "import" ? "Package imported. " : packageAction.kind === "approve" ? "Approval saved. " : ""}
            {packageAction.phase === "checking" ? "Checking render readiness…" : packageAction.phase === "refreshed" ? "Readiness refreshed." : "Readiness refresh failed."}
          </p>
          {packageAction.identity === undefined ? null : <p>Saved package: {packageAction.identity.packageId ?? "current package"} · version {packageAction.identity.packageVersion} · {packageAction.identity.packageHash}</p>}
          {packageAction.readiness?.status === "failed" && packageAction.readiness.value === undefined ? [...new Set(packageAction.readiness.failures.map(failure => failure.message))].map(message => <p key={message}>{message}</p>) : null}
          {packageAction.readiness?.status !== "failed" && !(packageAction.kind === "inspect" && packageAction.phase === "checking") ? null : <>
            <button type="button" disabled={disabled || packageAction.phase === "checking"} onClick={() => void onReadinessRetry()}>Retry readiness check</button>
            {packageAction.phase !== "refresh-failed" || packageAction.readiness?.status !== "failed" ? null : <details>
              <summary>Readiness check details</summary>
              {[...new Map(packageAction.readiness.failures.map(failure => [JSON.stringify(failure), failure])).values()].map(failure => <div key={JSON.stringify(failure)}>
                <p>Check: {failure.check}</p>
                <p>Outcome: {failure.code}</p>
                {failure.budgetMs === undefined ? null : <p>Budget: {failure.budgetMs} ms</p>}
                {failure.elapsedMs === undefined ? null : <p>Elapsed: {failure.elapsedMs} ms</p>}
              </div>)}
            </details>}
          </>}
          {packageAction.dashboard?.status === "failed" ? <>
            <p>Dashboard refresh failed.</p>
            {packageAction.dashboard.failures.map(failure => <p key={failure.check}>{failure.message}</p>)}
          </> : null}
        </section>
      )}
      <p>External authoring: use Codex with the video-render-package skill.</p>
      <p>The application does not run Codex or supervise the external authoring task.</p>
      <p>After changing an image or framing, preserve prior tasks, packages and outputs. Current inputs require a fresh request → external authoring → import → review and approval → render.</p>
      <p className="workflow-step-summary">Current package step: {packagePresentation.currentStep}</p>
      {primaryAction === undefined ? null : <p className="workflow-next-action">Primary next action: {primaryAction.label}</p>}
      {collection === undefined ? null : (
        <div className="vc-work-fields">
          <label htmlFor="render-package-handoff">Render package handoff</label>
          <select
            id="render-package-handoff"
            value={collection.tasks.some((task) => task.taskId === displayedTaskId) ? displayedTaskId : ""}
            disabled={controlsDisabled}
            onChange={(event) => {
              if (event.currentTarget.value.length > 0) onSelectTask(event.currentTarget.value);
            }}
          >
            <option value="">Select a handoff</option>
            {collection.tasks.map((task) => (
              <option key={task.taskId} value={task.taskId}>
                {formatPackageTaskSummary(task.taskId, task.taskStatus)}
              </option>
            ))}
          </select>
          {collection.issues.map((issue) => <p key={`${issue.taskId}-${issue.artifact}-${issue.code}`}>{issue.message}</p>)}
        </div>
      )}
      {preparedRequest === undefined ? null : (
        <section aria-label="Prepared render package request" className="vc-work-inset">
          <h4>Backend-prepared request</h4>
          {preparedRequest.expectedInputs.map((input) => <p className="vc-work-reference" key={input.inputId}>{input.path}</p>)}
          {preparedRequest.expectedOutputs.map((output) => <p className="vc-work-reference" key={output.outputId}>{output.path}</p>)}
        </section>
      )}
      {preparation === undefined ? null : (
        <section aria-label="Visual authoring preparation">
          {preparation.required ? <p>Creating a request prepares the missing visual records for external authoring.</p> : null}
          {preparation.pendingGraphics.length === 0 ? null : <p>{preparation.pendingGraphics.length} original {preparation.pendingGraphics.length === 1 ? "graphic" : "graphics"} pending external authoring.</p>}
          {preparation.visualReadiness === "blocked" ? <p>Package sealing, import and rendering require completed visual fulfillment.</p> : null}
        </section>
      )}
      {workflow.packageRequest.state === "blocked" ? workflow.packageRequest.issues.map((issue) => (
        <div key={`preparation-${issue.code}-${issue.sceneId}-${issue.requirementId}`}>
          {packageIssueSubject(issue) === undefined ? null : <p>{packageIssueSubject(issue)}</p>}
          {issue.recovery === undefined ? null : <p>Recovery: {issue.recovery}</p>}
          {issue.sceneId === undefined ? null : <button type="button" onClick={() => onNavigate("storyboard", `scene-image-${issue.sceneId}`)}>Resolve {issue.sceneId} visual on Storyboard</button>}
        </div>
      )) : null}
      {displayedTaskId === undefined ? null : <p>{displayedTaskId}</p>}
      {displayedTaskStatus === undefined ? null : <p>{displayedTaskStatus}</p>}
      {displayedInstruction === undefined ? null : <p>{displayedInstruction}</p>}
      {operation === undefined ? null : <p role="status">{formatPackageOperation(operation)}</p>}
      {productionResourceMessages(workflow, packageAction?.phase === "checking").map((message) => <p key={message}>{message}</p>)}
      {domainIssues.map(issue => packageIssueSubject(issue) === undefined ? null : <p key={`domain-${issue.code}-${packageIssueSubject(issue)}`}>{packageIssueSubject(issue)}</p>)}
      {[...persistedIssues, ...issues].map((issue) => (
        <div key={`${issue.code}-${issue.message}`}>
          <p>{issue.message}</p>
          {packageIssueSubject(issue) === undefined ? null : <p>{packageIssueSubject(issue)}</p>}
        </div>
      ))}
      <ActionGroup label="Render package actions">
        <button
          className={primaryAction?.id === "request" ? "vc-primary-action" : undefined}
          type="button"
          disabled={isPackageActionDisabled(actionsById, "request", controlsDisabled)}
          onClick={() => void createRequest()}
        >
          {actionsById.get("request")?.label}
        </button>
        <button
          className={primaryAction?.id === "status" ? "vc-primary-action" : undefined}
          type="button"
          disabled={isPackageActionDisabled(actionsById, "status", controlsDisabled)}
          onClick={() => void refreshTaskStatus()}
        >
          {actionsById.get("status")?.label}
        </button>
        <button
          className={primaryAction?.id === "instructions" ? "vc-primary-action" : undefined}
          type="button"
          disabled={isPackageActionDisabled(actionsById, "instructions", controlsDisabled)}
          onClick={() => void loadInstructions("instructions")}
        >
          {actionsById.get("instructions")?.label}
        </button>
        <button
          className={primaryAction?.id === "import" ? "vc-primary-action" : undefined}
          type="button"
          disabled={isPackageActionDisabled(actionsById, "import", controlsDisabled)}
          onClick={() => void importPackage()}
        >
          {actionsById.get("import")?.label}
        </button>
      </ActionGroup>
      <PackageEvidencePanel evidence={evidence} freshness={{ preview: evidenceFreshness(preview !== undefined), readiness: evidenceFreshness(readiness !== undefined), approval: evidenceFreshness(workflow.packageApproval.state === "available") }} warnings={warningMessages} attributions={attributionIds} />
      <button
        className={primaryAction?.id === "approve" ? "vc-primary-action" : undefined}
        type="button"
        disabled={isPackageActionDisabled(actionsById, "approve", controlsDisabled)}
        onClick={() => void approvePackage()}
      >
        {actionsById.get("approve")?.label}
      </button>
      {packagePresentation.actions.flatMap((action) => action.enabled ? [] : [
        <section key={`${action.id}-prerequisites`} aria-label={`${action.label} prerequisites`} className="prerequisite-summary">
          {action.unmetPrerequisites.map((prerequisite) => <p key={prerequisite}>{prerequisite}</p>)}
        </section>
      ])}
    </section>
  );

  async function createRequest(): Promise<void> {
    if (preparedRequest === undefined) return;
    await runPackageOperation("request", async (initiatingIdentity) => {
      const result = await apiClient.createProductionPackageRequest(projectId, { request: preparedRequest });
      if (!isCurrentIdentity(initiatingIdentity)) return;
      if (isRecord(result) && result.status !== "created") {
        onMutationFeedback({ projectId, ...(displayedTaskId === undefined ? {} : { taskId: displayedTaskId }), result });
        return;
      }
      const resultRecord = isRecord(result) ? result : undefined;
      const createdTaskId = readString(readRecord(resultRecord, "taskStatus"), "taskId")
        ?? readString(readRecord(resultRecord, "request"), "taskId");
      if (createdTaskId !== undefined) onSelectTask(createdTaskId);
      setTaskStatus(readString(readRecord(resultRecord, "taskStatus"), "status"));
    });
  }

  async function loadInstructions(kind: PackageOperation): Promise<void> {
    if (displayedTaskId === undefined) return;
    await runPackageOperation(kind, async (initiatingIdentity) => {
      const result = await apiClient.generateProductionPackageRerun(projectId, displayedTaskId);
      if (!isCurrentIdentity(initiatingIdentity)) return;
      const resultRecord = isRecord(result) ? result : undefined;
      const instructionRecord = readRecord(resultRecord, "instruction") ?? resultRecord;
      setInstruction(readString(instructionRecord, "instructionText"));
    }, false);
  }

  async function refreshTaskStatus(): Promise<void> {
    if (displayedTaskId === undefined) return;
    await runPackageOperation("status", async (initiatingIdentity) => {
      const result = await apiClient.readProductionPackageTask(projectId, displayedTaskId);
      if (!isCurrentIdentity(initiatingIdentity)) return;
      const resultRecord = isRecord(result) ? result : undefined;
      const resultStatus = readRecord(resultRecord, "taskStatus") ?? resultRecord;
      setTaskStatus(readString(resultStatus, "status"));
    }, false);
  }

  async function importPackage(): Promise<void> {
    if (displayedTaskId === undefined || preparedRequest === undefined) return;
    await runPackageOperation("import", async (initiatingIdentity, isCurrent) => {
      const result = await apiClient.importProductionPackage(projectId, {
        taskId: displayedTaskId,
        outputRefs: preparedRequest.expectedOutputs.map((output) => output.path)
      });
      if (!isCurrent() || !isCurrentIdentity(initiatingIdentity) || !isPackageRecoveryResult(result)) return result;
      const rerun = await apiClient.generateProductionPackageRerun(projectId, displayedTaskId);
      if (!isCurrent() || !isCurrentIdentity(initiatingIdentity)) return result;
      const rerunRecord = isRecord(rerun) ? rerun : undefined;
      const instructionRecord = readRecord(rerunRecord, "instruction") ?? rerunRecord;
      onMutationFeedback({
        projectId,
        taskId: displayedTaskId,
        result,
        ...(readString(instructionRecord, "instructionText") === undefined
          ? {}
          : { instruction: readString(instructionRecord, "instructionText") })
      });
      return result;
    });
  }

  async function approvePackage(): Promise<void> {
    if (identity === undefined) return;
    await runPackageOperation("approve", () => apiClient.approveProductionPackage(projectId, {
      packageVersion: identity.packageVersion,
      packageHash: identity.packageHash,
      approver: "local-operator"
    }));
  }

  async function runPackageOperation(
    nextOperation: PackageOperation,
    action: (initiatingIdentity: string, isCurrent: () => boolean) => Promise<unknown>,
    refresh = true
  ): Promise<void> {
    const operationId = ++operationSequence.current;
    const initiatingIdentity = displayedIdentityRef.current;
    onMutationFeedback(undefined);
    setOperation(nextOperation);
    setIssues([]);
    const savedOperation = nextOperation === "import" || nextOperation === "approve";
    if (!savedOperation) onActionStart();
    try {
      const outcome = savedOperation
        ? await onPackageMutation(nextOperation, isCurrent => action(initiatingIdentity, isCurrent), identity)
        : (await action(initiatingIdentity, () => isCurrentIdentity(initiatingIdentity)), undefined);
      if (outcome?.status === "superseded") {
        if (operationSequence.current === operationId && isCurrentIdentity(initiatingIdentity)) setOperation(undefined);
        return;
      }
      if (!isCurrentIdentity(initiatingIdentity)) return;
      setOperation(undefined);
      if (outcome?.status === "saved") return;
      if (outcome?.status === "domain-failed" && nextOperation === "approve") setIssues(readValidationIssues(outcome.result));
      if (refresh) onActionComplete();
      else onActionCompleteWithoutRefresh();
    } catch (error) {
      if (!isCurrentIdentity(initiatingIdentity)) return;
      const actionIssues = readPackageActionIssues(error);
      setIssues(actionIssues);
      setOperation(undefined);
      if (actionIssues.length === 0) onActionError(safeShellErrorMessage(error));
      else onActionCompleteWithoutRefresh();
    }
  }

  function isCurrentIdentity(identity: string): boolean {
    return displayedIdentityRef.current === identity;
  }

  function onActionCompleteWithoutRefresh(): void {
    // The shared callback refreshes the stage. A local-only action can safely
    // use the same completion path; component state remains mounted.
    onActionComplete();
  }
}

function isPackageActionDisabled(
  actions: ReadonlyMap<PackagePresentationActionId, PackagePresentationAction>,
  actionId: PackagePresentationActionId,
  controlsDisabled: boolean
): boolean {
  return controlsDisabled || actions.get(actionId)?.enabled !== true;
}

function packageWorkflowIdentity(projectId: string, taskId: string | undefined): string {
  return `${projectId}\u0000${taskId ?? ""}`;
}

interface PackageIdentityView {
  readonly packageId?: string;
  readonly packageVersion: number;
  readonly packageHash: string;
}

function readProductionWorkflowStageData(value: unknown): ShellProductionWorkflowDto | undefined {
  if (!isRecord(value) || !isRecord(value.productionWorkflow) || typeof value.productionWorkflow.projectId !== "string") {
    return undefined;
  }
  return value.productionWorkflow as unknown as ShellProductionWorkflowDto;
}

function readPackageIdentity(value: Record<string, unknown> | undefined): PackageIdentityView | undefined {
  const identity = readRecord(value, "identity");
  if (identity === undefined || typeof identity.packageVersion !== "number" || typeof identity.packageHash !== "string") return undefined;
  return {
    packageVersion: identity.packageVersion,
    packageHash: identity.packageHash,
    ...(typeof identity.packageId === "string" ? { packageId: identity.packageId } : {})
  };
}

function readPackageWarningMessages(...values: readonly (Record<string, unknown> | undefined)[]): readonly string[] {
  const messages = new Set<string>();
  for (const value of values) {
    if (!Array.isArray(value?.warnings)) continue;
    for (const warning of value.warnings) {
      if (isRecord(warning) && typeof warning.message === "string") messages.add(warning.message);
    }
  }
  return [...messages];
}

function readPackageAttributionIds(manifest: Record<string, unknown> | undefined): readonly string[] {
  const qualityReview = readRecord(manifest, "qualityReview");
  if (!Array.isArray(qualityReview?.attributions)) return [];
  return qualityReview.attributions.flatMap((attribution) =>
    isRecord(attribution) && typeof attribution.attributionId === "string" ? [attribution.attributionId] : []);
}

function productionResourceMessages(workflow: ShellProductionWorkflowDto, checking = false): readonly string[] {
  const messages = new Set<string>();
  for (const resource of [workflow.packageRequest, workflow.packageHandoff, workflow.packagePreview, workflow.packageReadiness, workflow.packageApproval]) {
    if (resource.state === "unavailable" || resource.state === "empty" && !checking) messages.add(resource.message);
    if (resource.state === "blocked") resource.issues.forEach((issue) => messages.add(issue.message));
  }
  return [...messages];
}

function packageDomainIssues(workflow: ShellProductionWorkflowDto): readonly ValidationIssueView[] {
  const issues = [workflow.packageHandoff, workflow.packagePreview, workflow.packageReadiness]
    .flatMap(resource => resource.state === "blocked" ? resource.issues : []);
  if (workflow.packageApproval.state === "blocked") {
    issues.push(...workflow.packageApproval.issues.filter(issue => issue.code !== "stale"));
  }
  const readiness = workflow.packageReadiness;
  if (readiness.state === "available" && readiness.value.status !== "ready") issues.push(...readiness.value.issues);
  return issues.filter(isValidationIssueView).filter(issue => !issue.code.startsWith("inspection-"));
}

function readPackageActionIssues(error: unknown): readonly ValidationIssueView[] {
  const payload = error instanceof ShellApiError ? error.payload : error;
  return readValidationIssues(payload);
}

function isPackageRecoveryResult(value: unknown): boolean {
  return isRecord(value) && (value.status === "invalid" || value.status === "recovery-required");
}

function packageIssueSubject(issue: ValidationIssueView): string | undefined {
  return issue.memberPath ?? issue.upstream ?? issue.field ?? issue.outputId ??
    (issue.sceneId === undefined ? undefined : `${issue.sceneId}${issue.requirementId === undefined ? "" : ` / ${issue.requirementId}`}`);
}

function readRecord(value: Record<string, unknown> | undefined, key: string): Record<string, unknown> | undefined {
  const candidate = value?.[key];
  return isRecord(candidate) ? candidate : undefined;
}

function readString(value: Record<string, unknown> | undefined, key: string): string | undefined {
  const candidate = value?.[key];
  return typeof candidate === "string" ? candidate : undefined;
}

function formatPackageOperation(operation: PackageOperation): string {
  if (operation === "request") return "Requesting render package";
  if (operation === "status") return "Refreshing package task status";
  if (operation === "instructions") return "Preparing external authoring instructions";
  if (operation === "import") return "Importing render package";
  return "Approving current render package";
}

function formatPackageTaskSummary(taskId: string, taskStatus?: string): string {
  return `${taskId} — ${taskStatus ?? "status unavailable"}`;
}

interface ProductionQualityWorkflowProps {
  readonly selectedTaskId?: string;
  readonly onNavigate: (stageId: ShellStageId, targetId?: string) => void;
  readonly apiClient: ShellApiClient;
  readonly projectId: string;
  readonly stageData: unknown;
  readonly disabled: boolean;
  readonly onActionStart: () => void;
  readonly onActionComplete: () => Promise<unknown>;
  readonly onActionError: (message: string) => void;
  readonly assessmentTrackingOptions: AssessmentTrackingOptions;
  readonly assessmentHistory: Map<string, AssessmentObservation>;
  readonly assessmentResume: { current: (() => Promise<void>) | undefined };
  readonly onAssessmentStart: () => string;
  readonly onAssessmentRelease: (token: string) => void;
  readonly onAssessmentRefresh: (token: string, signal: AbortSignal) => Promise<unknown>;
}

const qualityChecklistLabels = {
  narrationIntelligible: "Narration intelligible",
  captionsReadable: "Captions readable",
  visualIntentionSatisfied: "Visual intention satisfied",
  representativeFramesReviewed: "Representative frames reviewed",
  attributionReviewed: "Attribution reviewed"
} as const;

type QualityChecklistKey = keyof typeof qualityChecklistLabels;
type QualityDecisionKind = "accepted" | "rejected" | "request-changes";

function ProductionQualityWorkflow({
  apiClient,
  projectId,
  stageData,
  disabled,
  onActionStart,
  onActionComplete,
  onActionError,
  assessmentTrackingOptions,
  assessmentHistory,
  assessmentResume,
  onAssessmentStart,
  onAssessmentRelease,
  onAssessmentRefresh,
  selectedTaskId,
  onNavigate
}: ProductionQualityWorkflowProps): ReactElement {
  const workflow = readProductionWorkflowStageData(stageData);
  const frameVideo = useRef<HTMLVideoElement | null>(null);
  const pendingFrameSeek = useRef<number | undefined>(undefined);
  const output = readCurrentTechnicalOutput(workflow);
  const report = readQualityReport(workflow);
  const frames = readQualityFrames(workflow, report);
  const reviewValue = readQualityReviewValue(workflow);
  const classification = readRecord(reviewValue, "classification");
  const decisions = Array.isArray(reviewValue?.decisions) ? reviewValue.decisions.filter(isRecord) : [];
  const [assessmentUi, setAssessmentUi] = useState<{
    readonly identity: string;
    readonly pending: boolean;
    readonly issues: readonly ValidationIssueView[];
    readonly observation?: AssessmentObservation;
  }>({ identity: "", pending: false, issues: [] });
  const [frameUi, setFrameUi] = useState<{
    readonly identity: string;
    readonly sources: Readonly<Record<string, string>>;
    readonly failedIds: readonly string[];
    readonly retryRevision: number;
  }>({ identity: "", sources: {}, failedIds: [], retryRevision: 0 });
  const frameSessionRef = useRef<FrameLoadSession | undefined>(undefined);
  const [baselineId, setBaselineId] = useState<string | undefined>(() => readString(classification, "baselineId"));
  const [checklist, setChecklist] = useState<Record<QualityChecklistKey, boolean>>({
    narrationIntelligible: false,
    captionsReadable: false,
    visualIntentionSatisfied: false,
    representativeFramesReviewed: false,
    attributionReviewed: false
  });
  const [warningDispositions, setWarningDispositions] = useState<Readonly<Record<string, string>>>({});
  const [decisionReasons, setDecisionReasons] = useState<Readonly<Record<"rejected" | "request-changes", string>>>({
    rejected: "",
    "request-changes": ""
  });
  const [decisionResult, setDecisionResult] = useState<Record<string, unknown> | undefined>();
  const [mutationPending, setMutationPending] = useState(false);
  const qualityIdentity = qualityWorkflowIdentity(projectId, readString(output, "outputHash"));
  const reviewIdentity = JSON.stringify([qualityIdentity, readString(report, "reportId"), readString(report, "reportHash")]);
  useEffect(() => {
    setBaselineId(readString(classification, "baselineId"));
    setChecklist({ narrationIntelligible: false, captionsReadable: false, visualIntentionSatisfied: false, representativeFramesReviewed: false, attributionReviewed: false });
    setWarningDispositions({});
    setDecisionResult(undefined);
    pendingFrameSeek.current = undefined;
  }, [reviewIdentity, readString(classification, "baselineId")]);
  const qualityIdentityRef = useRef(qualityIdentity);
  qualityIdentityRef.current = qualityIdentity;
  const assessmentSession = useRef<{ controller: AbortController; release: () => void; identity: string } | undefined>(undefined);
  useEffect(() => () => {
    const session = assessmentSession.current;
    if (session?.identity !== qualityIdentity) return;
    session.controller.abort();
    session.release();
    assessmentSession.current = undefined;
    const prior = assessmentHistory.get(qualityIdentity);
    if (prior !== undefined && ["execution", "publication"].includes(prior.phase)) {
      assessmentHistory.set(qualityIdentity, { ...prior, phase: "suspended" });
    }
  }, [qualityIdentity, assessmentHistory]);
  const aggregateAssessment = workflow?.qualityAssessment?.state === "available" ? workflow.qualityAssessment.value : undefined;
  const aggregateObservation: AssessmentObservation | undefined = aggregateAssessment && aggregateAssessment.input.output.outputHash === readString(output, "outputHash") &&
    ["queued", "running"].includes(aggregateAssessment.status)
    ? { assessmentId: aggregateAssessment.assessmentId, status: aggregateAssessment.status as "queued" | "running", phase: "suspended", issues: aggregateAssessment.issues } : undefined;
  const localObservation = assessmentUi.identity === qualityIdentity ? assessmentUi.observation ?? assessmentHistory.get(qualityIdentity) : assessmentHistory.get(qualityIdentity);
  // A completed observer belongs to one assessment, not every future assessment
  // of the same output. Preserve an active local observer during its own reads.
  const observation = aggregateObservation && localObservation &&
    ["applied", "terminal"].includes(localObservation.phase) &&
    aggregateObservation.assessmentId !== localObservation.assessmentId
    ? aggregateObservation : localObservation ?? aggregateObservation;
  const assessmentPending = assessmentUi.identity === qualityIdentity && assessmentUi.pending;
  const assessmentIssues = assessmentUi.identity === qualityIdentity ? assessmentUi.issues : observation?.issues ?? [];
  const historicalEvidence = assessmentPending || (observation !== undefined && observation.phase !== "applied");
  const resumable = observation !== undefined && !["applied", "terminal"].includes(observation.phase);
  const assessmentStatus = observation === undefined ? "Quality assessment queued"
    : observation.phase === "publication" ? "Quality assessment succeeded — awaiting report publication"
    : resumable && !assessmentPending ? "Quality assessment status needs a refresh"
    : `Quality assessment ${observation.status}`;
  const resumeLatest = useRef<(() => Promise<void>) | undefined>(undefined);
  resumeLatest.current = resumable ? () => observeAssessment(observation) : undefined;
  useEffect(() => {
    if (!resumable) return;
    const resume = async () => { await resumeLatest.current?.(); };
    assessmentResume.current = resume;
    return () => { if (assessmentResume.current === resume) assessmentResume.current = undefined; };
  }, [qualityIdentity, resumable, assessmentResume]);
  const reportAssessmentId = readString(report, "assessmentId");
  const frameIdentity = qualityFrameIdentity(projectId, reportAssessmentId);
  const frameSources = frameUi.identity === frameIdentity ? frameUi.sources : {};
  const failedFrameIds = frameUi.identity === frameIdentity ? frameUi.failedIds : [];
  const frameIds = [...new Set(frames.flatMap((frame) => {
    const frameId = readString(frame, "frameId");
    return frameId === undefined ? [] : [frameId];
  }))];
  const frameRequestKey = frameIds.join("\u0000");

  useEffect(() => {
    if (reportAssessmentId === undefined) {
      cleanupFrameSession(frameSessionRef.current);
      frameSessionRef.current = undefined;
      return;
    }

    let session = frameSessionRef.current;
    if (session?.identity !== frameIdentity) {
      cleanupFrameSession(session);
      session = {
        identity: frameIdentity,
        controller: new AbortController(),
        requestedIds: new Set(),
        objectUrls: new Set()
      };
      frameSessionRef.current = session;
      setFrameUi({ identity: frameIdentity, sources: {}, failedIds: [], retryRevision: 0 });
    }

    const missingIds = frameIds.filter((frameId) => !session.requestedIds.has(frameId));
    if (missingIds.length === 0) return;
    missingIds.forEach((frameId) => session.requestedIds.add(frameId));
    const currentSession = session;
    void Promise.allSettled(missingIds.map(async (frameId) => ({
      frameId,
      result: await apiClient.readProductionFrame(projectId, reportAssessmentId, frameId, {
        signal: currentSession.controller.signal
      })
    }))).then((results) => {
      if (frameSessionRef.current !== currentSession || currentSession.controller.signal.aborted) return;
      const nextSources: Record<string, string> = {};
      const failedIds: string[] = [];
      for (const [index, result] of results.entries()) {
        if (result.status === "rejected") {
          failedIds.push(missingIds[index]);
          continue;
        }
        const source = frameObjectUrl(result.value.result);
        if (source === undefined) {
          failedIds.push(result.value.frameId);
          continue;
        }
        nextSources[result.value.frameId] = source.value;
        if (source.objectUrl) currentSession.objectUrls.add(source.value);
      }
      setFrameUi((current) => current.identity !== frameIdentity ? current : {
        ...current,
        sources: { ...current.sources, ...nextSources },
        failedIds: [...new Set([...current.failedIds.filter((frameId) => !(frameId in nextSources)), ...failedIds])]
      });
    });
  }, [apiClient, frameIdentity, frameRequestKey, frameUi.retryRevision, projectId, reportAssessmentId]);

  useEffect(() => () => {
    cleanupFrameSession(frameSessionRef.current);
    frameSessionRef.current = undefined;
  }, []);

  if (workflow === undefined || output === undefined) {
    return (
      <section aria-label="Production quality workflow" className="vc-work-panel">
        <h3>Quality and publish review</h3>
        <p>No exact technical output is available for quality assessment.</p>
      </section>
    );
  }

  const outputHash = readString(output, "outputHash");
  const reportId = readString(report, "reportId");
  const reportHash = readString(report, "reportHash");
  const classificationLabel = formatQualityClassification(workflow, classification, decisionResult);
  const frameComparison = workflow.frameComparison?.state === "available" ? workflow.frameComparison.value : undefined;
  const comparisonRows = frameComparison && "comparisons" in frameComparison && frameComparison.reportId === reportId && !historicalEvidence ? frameComparison.comparisons : [];
  const exactFrameOutput = readString(output, "attemptId") !== undefined && readString(output, "outputHash") === readString(readRecord(readRecord(report, "inputs"), "output"), "outputHash") && typeof apiClient.buildOutputMediaUrl === "function"
    ? { projectId, attemptId: readString(output, "attemptId")!, outputHash: readString(output, "outputHash")! } : undefined;
  const frameMediaUrl = exactFrameOutput === undefined ? undefined : apiClient.buildOutputMediaUrl(exactFrameOutput);
  const warningFindings = readReportArray(report, "findings").filter((finding) => readString(finding, "severity") === "warning");
  const displayedDecisions = deduplicateQualityDecisions([
    ...decisions,
    ...(decisionResult === undefined ? [] : [readRecord(decisionResult, "decision") ?? decisionResult])
  ]);
  const exactReviewIdentityAvailable = outputHash !== undefined && reportId !== undefined && reportHash !== undefined;
  const exactEvidenceAvailable = outputHash !== undefined && reportId !== undefined && reportHash !== undefined && frames.length > 0;
  const currentReviewEvidenceAvailable =
    exactReviewIdentityAvailable && !historicalEvidence &&
    workflow.qualityReport.state === "available" &&
    readString(classification, "status") === "current" &&
    readString(readRecord(readRecord(report, "inputs"), "output"), "outputHash") === outputHash &&
    readString(classification, "outputHash") === outputHash &&
    readString(classification, "reportId") === reportId &&
    readString(classification, "reportHash") === reportHash;
  const passingReviewEvidenceAvailable = currentReviewEvidenceAvailable &&
    ["review-candidate", "publish-candidate"].includes(readString(classification, "candidateClassification") ?? "");
  const acceptancePrerequisites = reviewPrerequisites("accepted");
  const rejectionPrerequisites = reviewPrerequisites("rejected");
  const requestChangesPrerequisites = reviewPrerequisites("request-changes");

  return (
    <section aria-label="Production quality workflow" className="vc-work-panel">
      <h3 id="quality-review" tabIndex={-1}>Quality and publish review</h3>
      <p>{historicalEvidence && report !== undefined ? "Prior evidence — " : ""}{classificationLabel}</p>
      {qualityResourceMessages(workflow).map((message) => <p key={message}>{message}</p>)}
      {assessmentPending || observation !== undefined ? <p role="status">{assessmentStatus}</p> : null}
      {assessmentIssues.map((issue) => <p key={`${issue.code}-${issue.message}`}>{issue.message}</p>)}
      {observation?.diagnostic === undefined ? null : (
        <InspectorRegion summary="Assessment read diagnostics"><pre>{observation.diagnostic}</pre></InspectorRegion>
      )}
      <button
        className="vc-primary-action"
        type="button"
        disabled={disabled || assessmentPending || resumable || outputHash === undefined}
        onClick={() => void startAssessment()}
        id="quality-assessment"
      >
        Assess technical render
      </button>
      {resumable ? <button type="button" disabled={disabled || assessmentPending} onClick={() => void observeAssessment(observation)}>Resume assessment tracking</button> : null}
      {report === undefined ? null : (
        <section aria-label={historicalEvidence ? "Prior quality report" : "Current quality report"}>
          <h3>{historicalEvidence ? "Prior quality report" : "Current quality report"}</h3>
          <QualityReportPanel
            key={JSON.stringify([projectId, selectedTaskId ?? readDisplayedPackageTaskId(stageData), outputHash, reportId, reportHash])}
            apiClient={apiClient}
            report={report as unknown as import("../quality/index.js").PublishCandidateQualityReport}
            eligible={currentReviewEvidenceAvailable}
            scope={(() => {
              const taskId = selectedTaskId ?? readDisplayedPackageTaskId(stageData);
              const typed = report as unknown as import("../quality/index.js").PublishCandidateQualityReport;
              if (!taskId || !typed.inputs?.output || !typed.policy) return undefined;
              return { projectId, taskId, packageId: typed.inputs.packageId, packageVersion: typed.inputs.packageVersion,
                packageHash: typed.inputs.packageHash, artifactId: typed.inputs.output.artifactId, attemptId: typed.inputs.output.attemptId,
                outputHash: typed.inputs.output.outputHash, reportId: typed.reportId, reportHash: typed.reportHash,
                assessmentId: typed.assessmentId, policyId: typed.policy.policyId };
            })()}
            onNavigate={onNavigate}
          />
        </section>
      )}
      {frames.length === 0 ? null : (
        <section aria-label="Representative frames">
          <h3>Representative frames</h3>
          <p>Baseline acceptance records reviewed frames for this exact report. Publish acceptance is a separate human decision. Successor frames require explicit review; they are never automatically accepted.</p>
          {frameMediaUrl === undefined ? <p>Exact-output playback is unavailable. Restore the output delivery identity to seek these frames.</p> : <video
            key={JSON.stringify(exactFrameOutput)} ref={frameVideo} aria-label="Exact output for frame review" src={frameMediaUrl}
            controls playsInline preload="metadata" onLoadedMetadata={() => {
              if (pendingFrameSeek.current !== undefined && frameVideo.current) { frameVideo.current.currentTime = pendingFrameSeek.current; pendingFrameSeek.current = undefined; }
            }} />}
          {workflow.frameComparison?.state === "unavailable" ? <p>{workflow.frameComparison.message}</p> : null}
          {workflow.frameComparison?.state === "blocked" ? workflow.frameComparison.issues.map(issue => <p key={issue.code}>{issue.message}</p>) : null}
          {frameComparison === undefined || historicalEvidence ? <p>Baseline comparison unavailable for the displayed current evidence.</p> : <p>Baseline comparison: {frameComparison.status}{"baselineId" in frameComparison && frameComparison.baselineId ? ` · ${frameComparison.baselineId}` : ""}</p>}
          {comparisonRows.length === 0 ? null : <section aria-label="Frame baseline comparison">
            {comparisonRows.map(entry => <article key={entry.frameId}>
              <p>{entry.frameId} · {entry.status} · {entry.sceneId} · {entry.role}</p>
              {entry.acceptedHash ? <p>Accepted hash: {entry.acceptedHash}</p> : null}
              {entry.currentHash ? <p>Current hash: {entry.currentHash}</p> : null}
              {entry.reviewRequired ? <p>Explicit frame review required.</p> : null}
            </article>)}
          </section>}
          {frames.map((frame) => {
            const frameId = readString(frame, "frameId") ?? "unknown-frame";
            return (
              <article key={frameId}>
                <img src={frameSources[frameId] ?? transparentPngDataUrl} alt={`${frameId} representative frame`} />
                <p>{readString(frame, "role") ?? frameId}</p>
                <p>Scene {readString(frame, "sceneId") ?? "unavailable"} · {readString(frame, "role") ?? "unavailable"} · {formatFrameTimestamp(frame.timestampMs)} · {String(frame.width ?? "?")} × {String(frame.height ?? "?")}</p>
                {frameMediaUrl === undefined || typeof frame.timestampMs !== "number" ? null : <>
                  <button type="button" onClick={() => {
                    const seconds = Number(frame.timestampMs) / 1000;
                    pendingFrameSeek.current = seconds;
                    if (frameVideo.current) { frameVideo.current.currentTime = seconds; frameVideo.current.focus(); }
                  }}>Seek {frameId} to {formatFrameTimestamp(frame.timestampMs)}</button>
                  <a href={`${frameMediaUrl}#t=${frame.timestampMs / 1000}`} target="_blank" rel="noreferrer">Open {frameId} at {formatFrameTimestamp(frame.timestampMs)}</a>
                </>}
              </article>
            );
          })}
          <button
            type="button"
            disabled={disabled || mutationPending || !exactEvidenceAvailable}
            onClick={() => void acceptBaseline()}
          >
            Accept representative frame baseline
          </button>
          {failedFrameIds.length === 0 ? null : (
            <button type="button" onClick={retryFailedFrames}>Retry representative frames</button>
          )}
        </section>
      )}
      <fieldset className="vc-work-fields vc-work-inset" disabled={disabled || mutationPending || report === undefined}>
        <legend>Human publish checklist</legend>
        {(Object.keys(qualityChecklistLabels) as QualityChecklistKey[]).map((key) => (
          <label key={key} className="vc-work-choice">
            <input
              type="checkbox"
              checked={checklist[key]}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                setChecklist((current) => ({ ...current, [key]: checked }));
              }}
            />
            {qualityChecklistLabels[key]}
          </label>
        ))}
        {warningFindings.map((finding) => {
          const findingId = readString(finding, "findingId") ?? "unknown-warning";
          return (
            <label key={findingId}>
              Warning disposition for {findingId}
              <input
                aria-label={`Warning disposition for ${findingId}`}
                value={warningDispositions[findingId] ?? ""}
                onChange={(event) => {
                  const disposition = event.currentTarget.value;
                  setWarningDispositions((current) => ({ ...current, [findingId]: disposition }));
                }}
              />
            </label>
          );
        })}
      </fieldset>
      <div className="vc-work-fields">
        <label htmlFor="quality-rejection-reason">Rejection reason</label>
        <textarea
          id="quality-rejection-reason"
          value={decisionReasons.rejected}
          disabled={disabled || mutationPending || report === undefined}
          onChange={(event) => {
            const reason = event.currentTarget.value;
            setDecisionReasons((current) => ({ ...current, rejected: reason }));
          }}
        />
        <label htmlFor="quality-requested-changes">Requested changes</label>
        <textarea
          id="quality-requested-changes"
          value={decisionReasons["request-changes"]}
          disabled={disabled || mutationPending || report === undefined}
          onChange={(event) => {
            const reason = event.currentTarget.value;
            setDecisionReasons((current) => ({ ...current, "request-changes": reason }));
          }}
        />
      </div>
      <ReviewPrerequisiteSummary title="Acceptance prerequisites" prerequisites={acceptancePrerequisites} />
      <ReviewPrerequisiteSummary title="Rejection prerequisites" prerequisites={rejectionPrerequisites} />
      <ReviewPrerequisiteSummary title="Request changes prerequisites" prerequisites={requestChangesPrerequisites} />
      <ActionGroup label="Publish review decisions">
        <button className="vc-primary-action" type="button" disabled={!canSubmitReview("accepted")} onClick={() => void submitDecision("accepted")}>Accept publish candidate</button>
        <button type="button" disabled={!canSubmitReview("rejected")} onClick={() => void submitDecision("rejected")}>Reject publish candidate</button>
        <button type="button" disabled={!canSubmitReview("request-changes")} onClick={() => void submitDecision("request-changes")}>Request publish changes</button>
      </ActionGroup>
      {displayedDecisions.length === 0 ? null : (
        <section aria-label="Publish review history">
          <h3>Publish review history</h3>
          {displayedDecisions.map((decision, index) => (
            <article key={readString(decision, "decisionId") ?? `decision-${index}`}>
              <p>{readString(decision, "decisionId") ?? `decision-${index}`}</p>
              <p>{readString(decision, "decision") ?? "unknown"}</p>
            </article>
          ))}
        </section>
      )}
    </section>
  );

  async function startAssessment(): Promise<void> {
    if (outputHash === undefined || assessmentSession.current !== undefined) return;
    // Re-read a suspended job before considering another start. Backend duplicate suppression remains authoritative.
    const prior = assessmentHistory.get(qualityIdentity);
    if (prior !== undefined && !["applied", "terminal"].includes(prior.phase)) {
      await observeAssessment(prior);
      return;
    }
    await observeAssessment();
  }

  async function observeAssessment(prior?: AssessmentObservation): Promise<void> {
    if (outputHash === undefined || assessmentSession.current !== undefined) return;
    const initiatingIdentity = qualityIdentity;
    const controller = new AbortController();
    const token = onAssessmentStart();
    let released = false;
    const release = () => { if (!released) { released = true; onAssessmentRelease(token); } };
    const session = { controller, release, identity: initiatingIdentity };
    assessmentSession.current = session;
    const current = () => assessmentSession.current === session && qualityIdentityRef.current === initiatingIdentity && !controller.signal.aborted;
    setAssessmentUi({ identity: initiatingIdentity, pending: true, issues: [], observation: prior });
    try {
      let initial = prior;
      if (initial === undefined) {
        const result = await apiClient.startProductionAssessment(projectId, { outputHash });
        const assessment = assessmentRecord(result);
        if (assessment === undefined || !isAssessmentStatus(assessment.status)) {
          if (current()) setAssessmentUi({ identity: initiatingIdentity, pending: false, issues: readValidationIssues(isRecord(result) ? result : undefined) });
          return;
        }
        initial = { assessmentId: String(assessment.assessmentId), status: assessment.status, phase: "execution", issues: readValidationIssues(assessment) };
        // Retain an allocated job even when observation detached while its start response was pending.
        assessmentHistory.set(initiatingIdentity, { ...initial, phase: current() ? "execution" : "suspended" });
      }
      if (!current()) return;
      if (initial.status === "failed" || initial.status === "interrupted") {
        const terminal: AssessmentObservation = { ...initial, phase: "terminal" };
        assessmentHistory.set(initiatingIdentity, terminal);
        setAssessmentUi({ identity: initiatingIdentity, pending: false, issues: terminal.issues, observation: terminal });
        return;
      }
      await trackAssessment({
        initial, projectId, outputHash, controller, options: assessmentTrackingOptions,
        read: signal => apiClient.readProductionAssessment(projectId, initial.assessmentId, { signal }),
        refresh: signal => onAssessmentRefresh(token, signal),
        matchesReport: value => hasExactAssessmentReport(value, initial.assessmentId, outputHash),
        observe: value => {
          if (!current()) return;
          assessmentHistory.set(initiatingIdentity, value);
          setAssessmentUi({ identity: initiatingIdentity, pending: ["execution", "publication"].includes(value.phase), issues: value.issues, observation: value });
        }
      });
    } catch (error) {
      if (!current()) return;
      const issues = readPackageActionIssues(error);
      setAssessmentUi({ identity: initiatingIdentity, pending: false, issues: issues.length > 0 ? issues : [{ code: "assessment-start-failed", message: safeShellErrorMessage(error) }] });
    } finally {
      release();
      if (assessmentSession.current === session) assessmentSession.current = undefined;
    }
  }

  function retryFailedFrames(): void {
    const session = frameSessionRef.current;
    if (session?.identity !== frameIdentity || failedFrameIds.length === 0) return;
    failedFrameIds.forEach((frameId) => session.requestedIds.delete(frameId));
    setFrameUi((current) => current.identity !== frameIdentity ? current : {
      ...current,
      failedIds: [],
      retryRevision: current.retryRevision + 1
    });
  }

  async function acceptBaseline(): Promise<void> {
    if (outputHash === undefined || reportId === undefined || reportHash === undefined) return;
    setMutationPending(true);
    onActionStart();
    try {
      const result = await apiClient.acceptProductionBaseline(projectId, {
        outputHash,
        reportId,
        reportHash,
        frames: frames.flatMap((frame) => {
          const frameId = readString(frame, "frameId");
          const contentHash = readString(frame, "contentHash");
          return frameId === undefined || contentHash === undefined ? [] : [{ frameId, contentHash }];
        }),
        acceptedBy: "local-operator",
        notes: "Representative frames reviewed in the local shell."
      });
      const baseline = readRecord(isRecord(result) ? result : undefined, "baseline");
      setBaselineId(readString(baseline, "baselineId"));
      setMutationPending(false);
      onActionComplete();
    } catch (error) {
      setMutationPending(false);
      onActionError(safeShellErrorMessage(error));
    }
  }

  async function submitDecision(decision: QualityDecisionKind): Promise<void> {
    if (outputHash === undefined || reportId === undefined || reportHash === undefined || (decision === "accepted" && baselineId === undefined)) return;
    setMutationPending(true);
    onActionStart();
    try {
      const identity = {
        outputHash,
        reportId,
        reportHash,
        reviewer: "local-operator"
      };
      const result = await apiClient.submitProductionReview(projectId, decision === "accepted" ? {
        ...identity,
        decision,
        baselineId: baselineId!,
        checklist,
        warningDispositions: warningFindings.map((finding) => ({
          findingId: readString(finding, "findingId") ?? "unknown-warning",
          disposition: warningDispositions[readString(finding, "findingId") ?? ""] ?? ""
        })),
        notes: "Accepted in the local shell."
      } : {
        ...identity,
        decision,
        reason: decisionReasons[decision].trim()
      });
      setDecisionResult(isRecord(result) ? result : undefined);
      setMutationPending(false);
      onActionComplete();
    } catch (error) {
      setMutationPending(false);
      onActionError(safeShellErrorMessage(error));
    }
  }

  function canSubmitReview(decision: QualityDecisionKind): boolean {
    return !disabled && !mutationPending && reviewPrerequisites(decision).length === 0;
  }

  function reviewPrerequisites(decision: QualityDecisionKind): readonly string[] {
    const prerequisites: string[] = [];
    if (!currentReviewEvidenceAvailable) prerequisites.push("Load a current quality report for this exact output.");
    if (decision === "accepted") {
      if (!passingReviewEvidenceAvailable) prerequisites.push("Load a current passing quality report.");
      if (baselineId === undefined) prerequisites.push("Accept the current representative frame baseline.");
      if (!Object.values(checklist).every(Boolean)) prerequisites.push("Complete every positive publish checklist item.");
      if (!warningFindings.every((finding) => {
        const findingId = readString(finding, "findingId");
        return findingId !== undefined && (warningDispositions[findingId]?.trim().length ?? 0) > 0;
      })) prerequisites.push("Disposition every quality warning.");
    } else if (decisionReasons[decision].trim().length === 0) {
      prerequisites.push(decision === "rejected" ? "Enter a rejection reason." : "Describe the requested changes.");
    }
    return prerequisites;
  }
}

function ReviewPrerequisiteSummary({
  title,
  prerequisites
}: {
  readonly title: string;
  readonly prerequisites: readonly string[];
}): ReactElement {
  return (
    <section aria-label={title} className="prerequisite-summary">
      <h3>{title}</h3>
      {prerequisites.length === 0
        ? <p>All prerequisites are met.</p>
        : prerequisites.map((prerequisite) => <p key={prerequisite}>{prerequisite}</p>)}
    </section>
  );
}

function hasExactAssessmentReport(stageData: unknown, assessmentId: string, outputHash: string): boolean {
  const workflow = readProductionWorkflowStageData(stageData);
  const report = readQualityReport(workflow);
  const output = readCurrentTechnicalOutput(workflow);
  const reportOutput = readRecord(readRecord(report, "inputs"), "output");
  return workflow?.qualityReport.state === "available" && readString(report, "assessmentId") === assessmentId &&
    readString(output, "outputHash") === outputHash && readString(reportOutput, "outputHash") === outputHash;
}
function qualityWorkflowIdentity(projectId: string, outputHash: string | undefined): string {
  return `${projectId}\u0000${outputHash ?? ""}`;
}

const transparentPngDataUrl = "data:image/png;base64,iVBORw0KGgo=";

function readCurrentTechnicalOutput(workflow: ShellProductionWorkflowDto | undefined): Record<string, unknown> | undefined {
  if (workflow?.technicalRender.state !== "available" || !isRecord(workflow.technicalRender.value)) return undefined;
  const outputs = workflow.technicalRender.value.outputs;
  return Array.isArray(outputs) ? outputs.find((candidate) => isRecord(candidate) && typeof candidate.outputHash === "string") as Record<string, unknown> | undefined : undefined;
}

function readQualityReport(workflow: ShellProductionWorkflowDto | undefined): Record<string, unknown> | undefined {
  if (workflow?.qualityReport.state === "available" && isRecord(workflow.qualityReport.value)) return workflow.qualityReport.value;
  if (workflow?.qualityReport.state === "blocked" && isRecord(workflow.qualityReport.value)) return workflow.qualityReport.value;
  return undefined;
}

function formatFrameTimestamp(value: unknown): string {
  if (typeof value !== "number" || value < 0 || !Number.isFinite(value)) return "Time unavailable";
  const minutes = Math.floor(value / 60000);
  const seconds = Math.floor(value % 60000 / 1000);
  const milliseconds = Math.floor(value % 1000);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
}

function readQualityFrames(workflow: ShellProductionWorkflowDto | undefined, report: Record<string, unknown> | undefined): readonly Record<string, unknown>[] {
  if (workflow?.frames.state === "available" && Array.isArray(workflow.frames.value)) return workflow.frames.value.filter(isRecord);
  if (workflow?.frames.state === "blocked" && Array.isArray(workflow.frames.value)) return workflow.frames.value.filter(isRecord);
  return readReportArray(report, "representativeFrames");
}

function readQualityReviewValue(workflow: ShellProductionWorkflowDto | undefined): Record<string, unknown> | undefined {
  if (workflow?.review.state === "available" && isRecord(workflow.review.value)) return workflow.review.value;
  if (workflow?.review.state === "blocked" && isRecord(workflow.review.value)) return workflow.review.value;
  return undefined;
}

function readReportArray(value: Record<string, unknown> | undefined, key: string): readonly Record<string, unknown>[] {
  return Array.isArray(value?.[key]) ? (value[key] as unknown[]).filter(isRecord) : [];
}

function qualityResourceMessages(workflow: ShellProductionWorkflowDto): readonly string[] {
  const messages = new Set<string>();
  for (const resource of [workflow.qualityReport, workflow.frames, workflow.review]) {
    if (resource.state === "empty" || resource.state === "unavailable") messages.add(resource.message);
    if (resource.state === "blocked") resource.issues.forEach((issue) => messages.add(issue.message));
  }
  return [...messages];
}

function formatQualityClassification(
  workflow: ShellProductionWorkflowDto,
  classification: Record<string, unknown> | undefined,
  decisionResult: Record<string, unknown> | undefined
): string {
  if (readString(decisionResult, "candidateClassification") === "publish-candidate") return "Publish candidate";
  if (workflow.qualityReport.state === "blocked" || readString(classification, "status") === "stale") return "Stale assessment";
  const candidate = readString(classification, "candidateClassification");
  if (candidate === "publish-candidate") return "Publish candidate";
  if (candidate === "review-candidate") return "Review candidate";
  return "Technical render";
}

interface FrameLoadSession {
  readonly identity: string;
  readonly controller: AbortController;
  readonly requestedIds: Set<string>;
  readonly objectUrls: Set<string>;
}

function cleanupFrameSession(session: FrameLoadSession | undefined): void {
  if (session === undefined) return;
  session.controller.abort();
  if (typeof URL.revokeObjectURL === "function") {
    session.objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
  }
  session.objectUrls.clear();
}

function qualityFrameIdentity(projectId: string, assessmentId: string | undefined): string {
  return `${projectId}\u0000${assessmentId ?? ""}`;
}

function frameObjectUrl(value: unknown): { readonly value: string; readonly objectUrl: boolean } | undefined {
  const values = frameBytes(value);
  if (values === undefined) return undefined;
  if (typeof URL.createObjectURL !== "function") return { value: frameDataUrlFromBytes(values), objectUrl: false };
  return { value: URL.createObjectURL(new Blob([new Uint8Array(values)], { type: "image/png" })), objectUrl: true };
}

function frameDataUrl(value: unknown): string | undefined {
  const values = frameBytes(value);
  return values === undefined ? undefined : frameDataUrlFromBytes(values);
}

function frameBytes(value: unknown): number[] | undefined {
  const result = isRecord(value) ? value : undefined;
  const evidence = readRecord(result, "value") ?? result;
  const bytes = evidence?.pngBytes;
  if (Array.isArray(bytes)) return bytes.filter((byte): byte is number => typeof byte === "number");
  if (isRecord(bytes)) return Object.keys(bytes).sort((a, b) => Number(a) - Number(b)).flatMap((key) => typeof bytes[key] === "number" ? [bytes[key] as number] : []);
  return undefined;
}

function frameDataUrlFromBytes(values: readonly number[]): string {
  return `data:image/png;base64,${btoa(String.fromCharCode(...values))}`;
}

function deduplicateQualityDecisions(decisions: readonly Record<string, unknown>[]): readonly Record<string, unknown>[] {
  const unique = new Map<string, Record<string, unknown>>();
  decisions.forEach((decision, index) => unique.set(readString(decision, "decisionId") ?? `decision-${index}`, decision));
  return [...unique.values()];
}

interface RenderStageDataView {
  readonly preflight:
    | {
        readonly status: "ready" | "blocked";
        readonly blockingIssues: readonly ValidationIssueView[];
        readonly warnings: readonly ValidationIssueView[];
      }
    | {
        readonly status: "unavailable";
        readonly message: string;
      };
  readonly status?: {
    readonly status: string;
    readonly attempt?: { readonly attemptId: string };
    readonly stage?: string;
    readonly lastStage?: string;
    readonly completedAt?: string;
    readonly outputRef?: string;
    readonly recoveryMessage?: string;
    readonly blockingIssues: readonly ValidationIssueView[];
  };
  readonly logs?: {
    readonly entries: readonly { readonly timestamp: string; readonly stage: string; readonly message: string }[];
  };
  readonly outputs: readonly OutputSummaryView[];
  readonly resourceMessages: readonly string[];
}

function canStartRender(props: StageContentProps): boolean {
  const { actionDisabled, readinessReadPending, packageAuthorityBlocked, packageAction, packageMutationFeedback,
    stageData, projectId, selectedPackageTaskId, renderObservation } = props;
  if (actionDisabled || readinessReadPending || packageAuthorityBlocked || packageMutationFeedback !== undefined
    || (packageAction !== undefined && packageAction.phase !== "refreshed")) return false;
  if (renderObservation !== undefined) {
    const attempt = readObservedRenderAttempt(readExactRenderAttempt(stageData, projectId));
    if (renderObservation.phase !== "terminal" || attempt?.attemptId !== renderObservation.attempt.attemptId
      || attempt?.status !== renderObservation.attempt.status) return false;
  }
  return hasCurrentRenderAuthority(stageData, projectId, selectedPackageTaskId, packageAction?.identity);
}

/** Current route evidence grants authority. A saved identity can veto it, never grant it. */
function hasCurrentRenderAuthority(value: unknown, projectId: string, taskId?: string, savedIdentity?: PackageIdentityView): boolean {
  if (!isRecord(value)) return false;
  const preflight = readRenderStageResource(value.preflight);
  const attempt = readRenderStageResource(value.attempt);
  if (preflight?.state !== "available" || !isRecord(preflight.data) || preflight.data.status !== "ready"
    || !Array.isArray(preflight.data.blockingIssues) || preflight.data.blockingIssues.length !== 0
    || !attempt || !isRecord(attempt.data)) return false;
  if (attempt.data.status === "none") {
    if (attempt.state !== "empty" || attempt.data.attempt !== undefined) return false;
  } else {
    const evidence = readObservedRenderAttempt(attempt.data.attempt);
    if (attempt.state !== "available" || evidence === undefined || evidence.status !== attempt.data.status || isActiveRenderAttempt(evidence)) return false;
  }
  const approved = readRecord(preflight.data, "renderPackage");
  if (!approved || approved.projectId !== projectId || typeof approved.packageId !== "string"
    || typeof approved.packageVersion !== "number" || typeof approved.packageHash !== "string"
    || typeof approved.approvalId !== "string") return false;
  if (savedIdentity && (savedIdentity.packageId !== approved.packageId || savedIdentity.packageVersion !== approved.packageVersion
    || savedIdentity.packageHash !== approved.packageHash)) return false;
  const workflow = readProductionWorkflowStageData(value);
  if (!workflow) return taskId === undefined;
  if (workflow.projectId !== projectId || packageDomainIssues(workflow).length > 0) return false;
  if (workflow.packagePreview.state !== "available" || workflow.packageReadiness.state !== "available"
    || workflow.packageApproval.state !== "available") return false;
  if (taskId !== undefined) {
    if (workflow.packageHandoffs.state !== "available" || workflow.packageHandoff.state !== "available") return false;
    const handoff = workflow.packageHandoff.value;
    if (!isRecord(handoff) || handoff.taskId !== taskId || ["recovery-required", "failed"].includes(String(handoff.status))) return false;
  }
  const preview = workflow.packagePreview.value;
  const readiness = workflow.packageReadiness.value;
  const approval = workflow.packageApproval.value;
  const matches = (candidate: unknown): boolean => isRecord(candidate) && candidate.projectId === projectId
    && candidate.packageId === approved.packageId && candidate.packageVersion === approved.packageVersion && candidate.packageHash === approved.packageHash;
  return preview.status === "active" && matches(preview.identity) && isRecord(readiness) && readiness.status === "ready"
    && matches(readiness.identity) && isRecord(approval)
    && approval.approvalId === approved.approvalId && approval.artifactVersion === approved.packageVersion
    && approval.artifactHash === approved.packageHash;
}

function readRenderStageData(value: unknown): RenderStageDataView {
  if (!isRecord(value)) {
    return {
      preflight: {
        status: "unavailable",
        message: "Renderer stage data is unavailable."
      },
      outputs: [],
      resourceMessages: []
    };
  }

  const preflightResource = readRenderStageResource(value.preflight);
  if (preflightResource === undefined) {
    return {
      preflight: { status: "unavailable", message: "Renderer stage data is unavailable." },
      outputs: [],
      resourceMessages: []
    };
  }
  const preflightData = isRecord(preflightResource.data) ? preflightResource.data : undefined;
  const preflight =
    preflightData !== undefined && (preflightData.status === "ready" || preflightData.status === "blocked")
      ? {
          status: preflightData.status as "ready" | "blocked",
          blockingIssues: Array.isArray(preflightData.blockingIssues) ? preflightData.blockingIssues.filter(isValidationIssueView) : [],
          warnings: Array.isArray(preflightData.warnings) ? preflightData.warnings.filter(isValidationIssueView) : []
        }
      : {
          status: "unavailable" as const,
          message: preflightResource.message ?? "Renderer service is unavailable."
        };

  const attemptResource = readRenderStageResource(value.attempt);
  const attemptData = isRecord(attemptResource?.data) ? attemptResource.data : undefined;
  const logsResource = readRenderStageResource(value.logs);
  const logsData = isRecord(logsResource?.data) ? logsResource.data : undefined;
  const outputsResource = readRenderStageResource(value.outputs);
  const outputsData = isRecord(outputsResource?.data) ? outputsResource.data : undefined;
  const attempt = attemptData !== undefined && isRecord(attemptData.attempt) ? attemptData.attempt : undefined;
  const attemptStatus = attemptData !== undefined && typeof attemptData.status === "string" ? attemptData.status : undefined;
  const resourceMessages = [attemptResource, logsResource, outputsResource]
    .flatMap((resource) => resource?.state === "unavailable" && resource.message !== undefined ? [resource.message] : []);
  const outputs = outputsData !== undefined && Array.isArray(outputsData.outputs) ? outputsData.outputs.filter(isOutputSummaryView) : [];

  return {
    preflight,
    ...(attemptData !== undefined
      ? {
          status: {
            status: attemptStatus ?? "none",
            ...(attempt !== undefined && typeof attempt.attemptId === "string"
              ? { attempt: { attemptId: attempt.attemptId } }
              : {}),
            ...(attempt !== undefined && typeof (attempt.stage ?? attempt.lastStage) === "string"
              ? { stage: (attempt.stage ?? attempt.lastStage) as string }
              : {}),
            ...(attempt !== undefined && typeof attempt.lastStage === "string"
              ? { lastStage: attempt.lastStage }
              : {}),
            ...(attempt !== undefined && typeof attempt.completedAt === "string"
              ? { completedAt: attempt.completedAt }
              : {}),
            ...(outputs[0] === undefined ? {} : { outputRef: outputs[0].artifactRef }),
            ...(attempt !== undefined && isRecord(attempt.recovery) && typeof attempt.recovery.message === "string"
              ? { recoveryMessage: attempt.recovery.message }
              : {}),
            blockingIssues: Array.isArray(attemptData.blockingIssues) ? attemptData.blockingIssues.filter(isValidationIssueView) : []
          }
        }
      : {}),
    ...(logsData !== undefined && Array.isArray(logsData.entries)
      ? {
          logs: {
            entries: logsData.entries.filter(isRenderLogView)
          }
        }
      : {}),
    outputs,
    resourceMessages
  };
}

interface RenderStageResourceView {
  readonly state: "available" | "blocked" | "empty" | "unavailable";
  readonly data?: unknown;
  readonly message?: string;
}

function readRenderStageResource(value: unknown): RenderStageResourceView | undefined {
  if (!isRecord(value) || !["available", "blocked", "empty", "unavailable"].includes(String(value.state))) {
    return undefined;
  }
  return {
    state: value.state as RenderStageResourceView["state"],
    ...(value.data === undefined ? {} : { data: value.data }),
    ...(typeof value.message === "string" ? { message: value.message } : {})
  };
}

function isRenderLogView(value: unknown): value is { readonly timestamp: string; readonly stage: string; readonly message: string } {
  return isRecord(value) && typeof value.timestamp === "string" && typeof value.stage === "string" && typeof value.message === "string";
}

function OutputsTab({
  apiClient,
  projectId,
  stageData,
  renderObservation,
  onNavigate
}: StageContentProps): ReactElement {
  const discovery = readOutputsStageData(stageData);
  const [selectedOutputKey, setSelectedOutputKey] = useState<string | undefined>();
  const [copyFeedback, setCopyFeedback] = useState<{ readonly outputKey: string; readonly message: string } | undefined>();
  const selectedOutput = discovery.outputs.find((output) => outputSelectionKey(output) === selectedOutputKey) ?? discovery.outputs[0];
  const displayedOutputKey = selectedOutput === undefined ? undefined : outputSelectionKey(selectedOutput);
  const selectedIdentity = selectedOutput?.attemptId === undefined || selectedOutput.outputHash === undefined
    ? undefined
    : { projectId, attemptId: selectedOutput.attemptId, outputHash: selectedOutput.outputHash };
  const workflow = readProductionWorkflowStageData(stageData);
  const quality = selectedIdentity === undefined || workflow === undefined || !matchesOutputQuality(workflow, selectedIdentity)
    ? undefined : presentQualityOutput(workflow);
  const target = quality?.action === "correct" ? "quality-correction" : quality?.action === "review" ? "quality-review" : "quality-assessment";
  const navigationLabel = quality?.action === "correct" ? "Open Render correction guidance" : quality?.action === "review" ? "Open Render human review" : "Open Render quality assessment";
  const selectedVtt = selectedOutput?.subtitleArtifactRefs.find((artifactRef) => artifactRef.toLowerCase().endsWith(".vtt"));
  const latestAttempt = renderObservation?.phase === "terminal" ? renderObservation.attempt : discovery.latestAttempt;
  if (discovery.status === "unavailable") {
    return (
      <section aria-label="Render outputs" className="vc-stage-workspace">
        <p className="vc-work-inset vc-work-inset--warning">{discovery.message}</p>
      </section>
    );
  }

  return (
    <section aria-label="Render outputs" className="vc-stage-workspace">
      {discovery.status === "no-outputs-yet" ? <p className="vc-work-panel">No outputs yet</p> : null}
      {quality === undefined || !quality.technicalRenderAvailable || quality.state === "accepted" ? null : <section aria-label="Outstanding publication gate" className="vc-work-panel vc-work-inset--warning">
        <h3>Quality review required</h3><p>{quality.summary}</p>
        <button type="button" onClick={() => onNavigate("render", target)}>{navigationLabel}</button>
      </section>}
      {selectedOutput === undefined ? null : (
        <section id="selected-deliverable" aria-label="Selected deliverable" className="vc-work-panel selected-deliverable">
          <header className="vc-work-panel__heading">
            <h3>Selected deliverable</h3>
            <p className="vc-work-tag" data-tone={selectedOutput.qualityAssessment?.currency === "stale" ? "warning" : undefined}>
              Selected classification: {formatOutputClassification(selectedOutput)}
            </p>
          </header>
          {selectedIdentity === undefined ? (
            <p>This historical output does not have a complete delivery identity.</p>
          ) : (
            <video
              aria-label="Selected output video"
              controls
              playsInline
              preload="metadata"
              src={apiClient.buildOutputMediaUrl(selectedIdentity)}
            >
              {selectedVtt === undefined ? null : (
                <track
                  default
                  kind="captions"
                  label="Captions"
                  srcLang="en"
                  src={apiClient.buildOutputCaptionUrl({ ...selectedIdentity, captionKind: "captions-vtt" })}
                />
              )}
            </video>
          )}
          <p className="vc-work-reference">Selected path: {selectedOutput.artifactRef}</p>
          <ActionGroup label="Deliverable actions">
            {selectedIdentity === undefined ? null : (
              <a
                className="vc-primary-action"
                href={apiClient.buildOutputDownloadUrl({ ...selectedIdentity, artifactKind: "video" })}
                download
              >
                Download video
              </a>
            )}
            <button type="button" onClick={() => void copySelectedPath(selectedOutput)}>
              Copy project-relative path
            </button>
          </ActionGroup>
          {copyFeedback !== undefined && copyFeedback.outputKey === displayedOutputKey ? <p role="status">{copyFeedback.message}</p> : null}
        </section>
      )}
      {discovery.outputs.length === 0 ? null : <>
        <h3>Successful technical renders</h3>
        <div className="vc-output-list">
          {discovery.outputs.map((output) => {
            const outputKey = outputSelectionKey(output);
            const selected = displayedOutputKey === outputKey;
            const outputLabel = discovery.outputs.some((other) => other !== output && other.artifactId === output.artifactId)
              ? `${output.artifactId} from ${output.attemptId ?? output.artifactRef}` : output.artifactId;
            return (
              <article key={outputKey} aria-label={`${outputLabel} output`} className="vc-work-panel output-card" data-selected={selected}>
                <header className="vc-work-panel__heading">
                  <h4>{output.artifactId}</h4>
                  <button
                    type="button"
                    aria-label={`Select ${outputLabel}`}
                    aria-pressed={selected}
                    onClick={() => setSelectedOutputKey(outputKey)}
                  >
                    {selected ? "Selected output" : "View output"}
                  </button>
                </header>
                <div role="group" aria-label="Output metadata" className="output-metadata">
                  <p>Classification: {formatOutputClassification(output)}</p>
                  {output.attemptId === undefined ? null : <p>Attempt: {output.attemptId}</p>}
                  <p>Storyboard version: {output.sourceStoryboardVersion}</p>
                  <p>Rendered at: {output.renderedAt}</p>
                  {output.inspection?.measuredDurationSeconds === undefined ? null : (
                    <p>Duration: {formatDuration(output.inspection.measuredDurationSeconds)}</p>
                  )}
                  {output.sizeBytes === undefined ? null : <p>Size: {formatFileSize(output.sizeBytes)}</p>}
                  <p className="vc-work-reference">Path: <span>{output.artifactRef}</span></p>
                  {output.subtitleArtifactRefs.map((subtitleRef) => (
                    <p className="vc-work-reference" key={subtitleRef}>Caption: <span>{subtitleRef}</span></p>
                  ))}
                  {output.qualityAssessment?.reportId === undefined ? null : (
                    <p>Quality report: {output.qualityAssessment.reportId}</p>
                  )}
                  {output.qualityAssessment?.decisionId === undefined ? null : (
                    <p>Publish decision: {output.qualityAssessment.decisionId}</p>
                  )}
                  {output.qualityAssessment?.staleReasons?.map((reason) => (
                    <p key={reason}>Stale reason: {reason}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </>}
      {latestAttempt === undefined ? null : (
        <section aria-label="Render attempt history" className="vc-work-panel">
          <h3>Render attempt history</h3>
          <p>Attempt: <span>{latestAttempt.attemptId}</span></p>
          <p>Status: {formatMetadataValue(latestAttempt.status)}</p>
          <InspectorRegion summary="Raw attempt diagnostics">
            <p>{latestAttempt.status}</p>
          </InspectorRegion>
        </section>
      )}
    </section>
  );

  async function copySelectedPath(output: OutputSummaryView): Promise<void> {
    const outputKey = outputSelectionKey(output);
    try {
      if (navigator.clipboard?.writeText === undefined) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(output.artifactRef);
      setCopyFeedback({ outputKey, message: "Path copied" });
    } catch {
      setCopyFeedback({ outputKey, message: "Could not copy path; select the displayed path manually." });
    }
  }
}

function outputSelectionKey(output: OutputSummaryView): string {
  return output.attemptId !== undefined && output.outputHash !== undefined
    ? JSON.stringify([output.attemptId, output.outputHash])
    : JSON.stringify([output.artifactId, output.artifactRef]);
}

function matchesOutputQuality(workflow: ShellProductionWorkflowDto, identity: {
  readonly projectId: string;
  readonly attemptId: string;
  readonly outputHash: string;
}): boolean {
  const output = workflow.technicalRender.state === "available" ? workflow.technicalRender.value.outputs[0] : undefined;
  if (workflow.projectId !== identity.projectId || output?.attemptId !== identity.attemptId || output.outputHash !== identity.outputHash) return false;
  const reportOutput = workflow.qualityReport.state === "available" ? workflow.qualityReport.value.inputs.output : undefined;
  const assessmentOutput = workflow.qualityAssessment?.state === "available" ? workflow.qualityAssessment.value.input.output : undefined;
  return [reportOutput, assessmentOutput].every((evidence) => evidence === undefined || (
    evidence.projectId === identity.projectId && evidence.attemptId === identity.attemptId && evidence.outputHash === identity.outputHash
  ));
}

interface OutputsStageDataView {
  readonly status: "available" | "no-outputs-yet" | "unavailable";
  readonly message?: string;
  readonly outputs: readonly OutputSummaryView[];
  readonly latestAttempt?: { readonly attemptId: string; readonly status: string };
}

interface OutputSummaryView {
  readonly artifactId: string;
  readonly artifactRef: string;
  readonly outputHash?: string;
  readonly attemptId?: string;
  readonly sizeBytes?: number;
  readonly renderedAt: string;
  readonly sourceStoryboardVersion: number;
  readonly subtitleArtifactRefs: readonly string[];
  readonly candidateClassification?: "technical-render" | "review-candidate" | "publish-candidate";
  readonly inspection?: { readonly measuredDurationSeconds?: number };
  readonly qualityAssessment?: {
    readonly currency?: "not-assessed" | "current" | "stale";
    readonly candidateClassification?: "technical-render" | "review-candidate" | "publish-candidate";
    readonly reportId?: string;
    readonly decisionId?: string;
    readonly staleReasons?: readonly string[];
  };
}

function readOutputsStageData(value: unknown): OutputsStageDataView {
  const outputsResource = isRecord(value) ? readRenderStageResource(value.outputs) : undefined;
  const discovery = outputsResource?.data;
  if (outputsResource?.state === "unavailable") {
    return { status: "unavailable", message: outputsResource.message, outputs: [] };
  }
  if (!isRecord(discovery)) {
    return { status: "unavailable", message: "Output discovery is unavailable.", outputs: [] };
  }
  if (discovery.status === "unavailable") {
    return {
      status: "unavailable",
      message: typeof discovery.message === "string" ? discovery.message : "Renderer output discovery is unavailable.",
      outputs: []
    };
  }
  return {
    status: discovery.status === "available" ? "available" : "no-outputs-yet",
    outputs: Array.isArray(discovery.outputs) ? discovery.outputs.filter(isOutputSummaryView) : [],
    ...(isRecord(discovery.latestAttempt) &&
    typeof discovery.latestAttempt.attemptId === "string" &&
    typeof discovery.latestAttempt.status === "string"
      ? { latestAttempt: { attemptId: discovery.latestAttempt.attemptId, status: discovery.latestAttempt.status } }
      : {})
  };
}

function isOutputSummaryView(value: unknown): value is OutputSummaryView {
  return (
    isRecord(value) &&
    typeof value.artifactId === "string" &&
    typeof value.artifactRef === "string" &&
    (value.outputHash === undefined || typeof value.outputHash === "string") &&
    typeof value.renderedAt === "string" &&
    typeof value.sourceStoryboardVersion === "number" &&
    (value.attemptId === undefined || typeof value.attemptId === "string") &&
    (value.sizeBytes === undefined || typeof value.sizeBytes === "number") &&
    Array.isArray(value.subtitleArtifactRefs) &&
    value.subtitleArtifactRefs.every((subtitleRef) => typeof subtitleRef === "string") &&
    (value.candidateClassification === undefined || ["technical-render", "review-candidate", "publish-candidate"].includes(String(value.candidateClassification))) &&
    (value.inspection === undefined || isRecord(value.inspection)) &&
    (value.qualityAssessment === undefined || isRecord(value.qualityAssessment))
  );
}

function formatOutputClassification(output: OutputSummaryView): string {
  if (output.qualityAssessment?.currency === "stale") return "Technical render — stale assessment";
  const classification = output.qualityAssessment?.candidateClassification ?? output.candidateClassification ?? "technical-render";
  const words = classification.replaceAll("-", " ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

function formatDuration(durationSeconds: number): string {
  return `${Number.isInteger(durationSeconds) ? durationSeconds : durationSeconds.toFixed(1)} seconds`;
}

function formatFileSize(sizeBytes: number): string {
  return `${(sizeBytes / 1_000_000).toFixed(1)} MB`;
}

function formatMetadataValue(value: string): string {
  return value
    .split("-")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function readNarrationIssuesFromError(error: unknown): readonly ShellNarrationIssueDto[] {
  const payload = error instanceof ShellApiError ? error.payload : error;
  if (!isRecord(payload) || payload.status !== "blocked" || !Array.isArray(payload.issues)) {
    return [];
  }

  return payload.issues.filter(isValidationIssueView);
}

function isReviewableStageId(value: unknown): value is ReviewableArtifactStageId {
  return reviewableArtifactStageIds.includes(value as ReviewableArtifactStageId);
}

interface PlaceholderTabProps {
  readonly stageId: PlaceholderStageId;
  readonly stageData: unknown;
}

function PlaceholderTab({ stageId, stageData }: PlaceholderTabProps): ReactElement {
  const placeholder = readPlaceholderSummaries(stageData).find((candidate) => candidate.stageId === stageId);
  if (placeholder === undefined) {
    return <p>Placeholder readiness unavailable</p>;
  }

  return (
    <section aria-label={`${formatStageLabel(stageId)} readiness`}>
      <p>{placeholder.readiness}</p>
      <p>{placeholder.summary}</p>
      {placeholder.waitingOnStage === undefined ? null : <p>Waiting on {placeholder.waitingOnStage}</p>}
    </section>
  );
}

interface PlaceholderSummaryView {
  readonly stageId: PlaceholderStageId;
  readonly readiness: string;
  readonly summary: string;
  readonly waitingOnStage?: ReviewableArtifactStageId;
}

function readPlaceholderSummaries(value: unknown): readonly PlaceholderSummaryView[] {
  if (!isRecord(value) || !Array.isArray(value.placeholders)) {
    return [];
  }

  return value.placeholders.filter(isPlaceholderSummaryView);
}

function isPlaceholderSummaryView(value: unknown): value is PlaceholderSummaryView {
  return (
    isRecord(value) &&
    isPlaceholderStageId(value.stageId) &&
    typeof value.readiness === "string" &&
    typeof value.summary === "string" &&
    (value.waitingOnStage === undefined || isReviewableStageId(value.waitingOnStage))
  );
}

function isPlaceholderStageId(value: unknown): value is PlaceholderStageId {
  return placeholderStageIds.includes(value as PlaceholderStageId);
}

function isSourceSummaryView(value: unknown): value is SourceSummaryView {
  return (
    isRecord(value) &&
    typeof value.sourceId === "string" &&
    typeof value.url === "string" &&
    (value.title === undefined || typeof value.title === "string") &&
    (value.status === undefined || typeof value.status === "string") &&
    (value.origin === undefined || isSourceOriginView(value.origin)) &&
    (value.resolvedUrl === undefined || typeof value.resolvedUrl === "string") &&
    (value.publisher === undefined || typeof value.publisher === "string") &&
    (value.fetchedAt === undefined || typeof value.fetchedAt === "string") &&
    (value.artifacts === undefined || (Array.isArray(value.artifacts) && value.artifacts.every(isSourceArtifactView))) &&
    Array.isArray(value.issues) &&
    value.issues.every(isSourceIssueView)
  );
}

function isSourceOriginView(value: unknown): value is SourceOriginView {
  return (
    isRecord(value) &&
    ((value.kind === "manual") ||
      (value.kind === "provider" && typeof value.providerId === "string" && typeof value.query === "string"))
  );
}

function isSourceArtifactView(value: unknown): value is SourceArtifactView {
  return isRecord(value) && typeof value.kind === "string" && typeof value.path === "string";
}

function isSourceIssueView(value: unknown): value is SourceIssueView {
  return (
    isRecord(value) &&
    typeof value.code === "string" &&
    typeof value.message === "string" &&
    Array.isArray(value.actions) &&
    value.actions.every((action) => typeof action === "string") &&
    typeof value.recordedAt === "string"
  );
}

function isSourceReadinessView(value: unknown): value is NonNullable<SourceWorkflowView["readiness"]> {
  return (
    isRecord(value) &&
    typeof value.readyCount === "number" &&
    typeof value.pendingCount === "number" &&
    typeof value.issueCount === "number" &&
    Array.isArray(value.activeSourceIds) &&
    value.activeSourceIds.every((sourceId) => typeof sourceId === "string")
  );
}

function isSourceApprovalView(value: unknown): value is NonNullable<SourceWorkflowView["approval"]> {
  return isRecord(value) && typeof value.status === "string" && (value.approver === undefined || typeof value.approver === "string");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function handleStageActionError(
  error: unknown,
  onActionError: (message: string) => void,
  onRecovery: (recovery: ShellRecoveryDto) => void
): void {
  const recovery = readRecoveryFromError(error);
  if (recovery === undefined) {
    onActionError(error instanceof Error ? error.message : String(error));
    return;
  }

  onRecovery(recovery);
}

function readRecoveryFromError(error: unknown): ShellRecoveryDto | undefined {
  const payload = error instanceof ShellApiError ? error.payload : error;
  if (
    !isRecord(payload) ||
    typeof payload.kind !== "string" ||
    typeof payload.message !== "string" ||
    !Array.isArray(payload.choices) ||
    !payload.choices.every((choice) => typeof choice === "string") ||
    (payload.stageId !== undefined && typeof payload.stageId !== "string")
  ) {
    return undefined;
  }

  return {
    kind: payload.kind as ShellRecoveryDto["kind"],
    message: payload.message,
    choices: payload.choices as ShellRecoveryDto["choices"],
    ...(payload.stageId === undefined ? {} : { stageId: payload.stageId as ShellRecoveryDto["stageId"] })
  };
}

async function readWorkflowActionStage(
  apiClient: ShellApiClient, projectId: string, stage: ShellStageId, taskId: string | undefined,
  lifetime: AbortSignal, onDelayed: () => void
): Promise<unknown> {
  const data = await observeStageData(apiClient, projectId, stage, taskId, lifetime, onDelayed);
  if (!isRecord(data) || (typeof data.projectId === "string" && data.projectId !== projectId)) {
    throw new Error("The stage response could not be verified for this project.");
  }
  const editorial = readRecord(data, "editorialResource");
  if (editorial?.state === "unavailable") throw new Error(String(editorial.message));
  if ((stage === "sources" && (data.status !== "ready" || !Array.isArray(data.sources))) ||
      (reviewableArtifactStageIds.some(stageId => stageId === stage) && !Array.isArray(data.artifacts))) {
    const detail = typeof data.message === "string" ? data.message : "Current stage evidence is unavailable.";
    throw new Error(detail);
  }
  return data;
}

function readPackageTaskIdFromUrl(): string | undefined {
  const value = new URL(window.location.href).searchParams.get("packageTaskId")?.trim();
  return value === undefined || value.length === 0 ? undefined : value;
}

function writePackageTaskIdToUrl(taskId: string | undefined, mode: "push" | "replace"): void {
  const url = new URL(window.location.href);
  if (taskId === undefined) url.searchParams.delete("packageTaskId");
  else url.searchParams.set("packageTaskId", taskId);
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

function readDisplayedPackageTaskId(stageData: unknown): string | undefined {
  const resource = readProductionWorkflowStageData(stageData)?.packageHandoffs;
  const collection = resource?.state === "available" || resource?.state === "blocked" ? resource.value : undefined;
  return collection?.selection.state === "explicit" || collection?.selection.state === "recommended" ? collection.selection.taskId : undefined;
}

function readRecommendedPackageTaskId(stageData: unknown): string | undefined {
  const workflow = readProductionWorkflowStageData(stageData);
  const packageHandoffs = workflow?.packageHandoffs;
  const collection = packageHandoffs?.state === "available"
    ? packageHandoffs.value
    : packageHandoffs?.state === "blocked"
      ? packageHandoffs.value
      : undefined;
  return collection?.selection.state === "recommended" ? collection.selection.taskId : undefined;
}

function readExactRenderAttempt(value: unknown, projectId: string): unknown {
  if (!isRecord(value) || readRecord(value, "productionWorkflow")?.projectId !== projectId) return undefined;
  const resource = readRenderStageResource(value.attempt);
  if (resource?.state !== "available" || !isRecord(resource.data)) return undefined;
  const { attempt, status } = resource.data;
  return isRecord(attempt) && attempt.status === status ? attempt : undefined;
}

function safeShellErrorMessage(error: unknown): string {
  if (error instanceof ShellApiError && isRecord(error.payload) && typeof error.payload.message === "string") {
    return error.payload.message;
  }
  return error instanceof Error ? error.message : String(error);
}
