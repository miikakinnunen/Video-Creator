/**
 * Application state model for the local React operator shell.
 * This module owns reducer transitions for project selection and stage state,
 * but it does not fetch backend routes or render browser DOM.
 */
import type { ShellDashboardDto, ShellProjectListDto, ShellProjectDiscoveryDto, ShellDiscoveredProjectDto, ShellProjectSummaryDto, ShellProjectWorkspaceDto, ShellRecoveryDto, ShellStageId, ShellProductionPackageReadinessDto } from "../shared/index.js";

export interface ShellBrowserProjects {
  readonly projects: readonly (ShellDiscoveredProjectDto | ShellProjectSummaryDto)[];
  readonly invalidProjects: ShellProjectDiscoveryDto["invalidProjects"];
}

/** Named async work slots used to disable controls while route actions run. */
export type ShellActionKey = "project-list" | "project-create" | "project-open" | "stage-action";

/** Resolved package mutation evidence retained across aggregate refreshes. */
export interface ShellPackageMutationFeedback {
  readonly projectId: string;
  /** Absent for request-creation failure before any task was allocated. */
  readonly taskId?: string;
  readonly result: unknown;
  readonly instruction?: string;
}

/** State container consumed by the top-level React app. */
export interface ShellAppState {
  /** Discovery metadata enriched only by authoritative dashboard results. */
  readonly projectList?: ShellBrowserProjects;
  readonly projectErrors?: Readonly<Record<string, string | undefined>>;
  readonly openingProjectId?: string;
  readonly projectOpenDelayed?: boolean;
  readonly navigationRequest?: number;
  readonly discoveryRequest?: number;
  readonly creationRequest?: number;
  readonly projectRevisions?: Readonly<Record<string, number>>;
  readonly workflowRequest?: number;
  readonly workspace?: ShellProjectWorkspaceDto;
  readonly stageSelectedByOperator?: boolean;
  readonly backgroundDashboardError?: string;
  /** Selected dashboard state returned by project open/select routes. */
  readonly dashboard?: ShellDashboardDto;
  /** Active stage tab visible in the dashboard. */
  readonly selectedStage: ShellStageId;
  /** Current route-backed recovery banner, if any. */
  readonly recovery?: ShellRecoveryDto;
  /** Latest selected-stage payload returned by a backend route. */
  readonly stageData?: unknown;
  /** Render-package task selected for one exact project. */
  readonly packageTaskSelection?: { readonly projectId: string; readonly taskId: string };
  /** Latest structured package mutation outcome for the exact selected task. */
  readonly packageMutationFeedback?: ShellPackageMutationFeedback;
  /** Human-readable error returned by the latest failed route. */
  readonly routeError?: string;
  /** Async work slots currently disabling related controls. */
  readonly pendingActions: ReadonlySet<ShellActionKey>;
  /** Only this observer may release its stage action; unowned reads preserve it. */
  readonly stageActionToken?: string;
}

/** User or route event applied to the shell state model. */
export type ShellAppAction = (
  | { readonly type: "load-projects-start" }
  | { readonly type: "load-projects-success"; readonly projectList: ShellProjectListDto | ShellProjectDiscoveryDto }
  | { readonly type: "route-error"; readonly message: string }
  | { readonly type: "load-projects-error"; readonly message: string }
  | { readonly type: "create-project-error"; readonly message: string }
  | { readonly type: "create-project-complete" }
  | { readonly type: "project-create-summary"; readonly project: ShellProjectSummaryDto }
  | { readonly type: "workflow-refresh-start"; readonly background?: boolean }
  | { readonly type: "package-readiness-start" }
  | { readonly type: "package-readiness-result"; readonly value: ShellProductionPackageReadinessDto; readonly taskId?: string }
  | { readonly type: "package-dashboard-result"; readonly dashboard: ShellDashboardDto; readonly taskId?: string }
  | { readonly type: "render-refresh-dashboard"; readonly dashboard: ShellDashboardDto }
  | { readonly type: "background-dashboard-result"; readonly dashboard: ShellDashboardDto; readonly requestId: number }
  | { readonly type: "background-dashboard-error"; readonly projectId: string; readonly message: string; readonly requestId: number }
  | { readonly type: "workflow-action-dashboard-result"; readonly dashboard: ShellDashboardDto; readonly requestId: number }
  | { readonly type: "workflow-action-advance"; readonly projectId: string; readonly expectedStage: ShellStageId;
      readonly stageId: ShellStageId; readonly stageData: unknown }
  | { readonly type: "render-refresh-evidence"; readonly projectId: string; readonly stageId: ShellStageId;
      readonly taskId?: string; readonly stagePatch?: Record<string, unknown>; readonly workflowPatch?: Record<string, unknown> }
  | { readonly type: "create-project-start" }
  | { readonly type: "open-project-start"; readonly projectId?: string }
  | { readonly type: "open-project-delayed" }
  | { readonly type: "open-project-error"; readonly projectId: string; readonly message: string }
  | { readonly type: "open-workspace-success"; readonly workspace: ShellProjectWorkspaceDto }
  | { readonly type: "open-project-success"; readonly dashboard: ShellDashboardDto }
  | { readonly type: "return-to-browser" }
  | { readonly type: "select-package-task"; readonly projectId: string; readonly taskId: string }
  | { readonly type: "set-package-mutation-feedback"; readonly feedback?: ShellPackageMutationFeedback }
  | { readonly type: "select-stage"; readonly stageId: ShellStageId }
  | { readonly type: "set-recovery"; readonly recovery?: ShellRecoveryDto }
  | { readonly type: "stage-action-start"; readonly token?: string }
  /** Applies authoritative workflow evidence without reopening the project or losing inspection state. */
  | { readonly type: "workflow-refresh-success"; readonly dashboard: ShellDashboardDto;
      readonly expectedStage?: ShellStageId; readonly stageId?: ShellStageId; readonly stageData?: unknown }
  | { readonly type: "stage-load-success"; readonly stageData: unknown }
  | { readonly type: "stage-observation-start" }
  | { readonly type: "stage-observation-success"; readonly stageData: unknown }
  | { readonly type: "stage-action-complete"; readonly token?: string }
) & { readonly requestId?: number };

/** Initial state used before project discovery completes. */
export const initialShellAppState: ShellAppState = {
  selectedStage: "sources",
  pendingActions: new Set()
};

/**
 * Applies one state transition for project browser and dashboard state.
 *
 * @param state - Current immutable app state.
 * @param action - Route or UI event to apply.
 * @returns Next immutable app state.
 */
export function shellAppReducer(state: ShellAppState, action: ShellAppAction): ShellAppState {
  switch (action.type) {
    case "load-projects-start":
      return { ...state, discoveryRequest: action.requestId, routeError: undefined, pendingActions: addPending(state.pendingActions, "project-list") };
    case "load-projects-success":
      if (action.requestId !== undefined && state.discoveryRequest !== action.requestId) return state;
      return { ...state, projectList: mergeDiscovery(state, action.projectList, action.requestId),
        pendingActions: removePending(state.pendingActions, "project-list") };
    case "load-projects-error":
      if (action.requestId !== undefined && state.discoveryRequest !== action.requestId) return state;
      return { ...state, routeError: action.message, pendingActions: removePending(state.pendingActions, "project-list") };
    case "route-error":
      return { ...state, routeError: action.message, pendingActions: state.stageActionToken === undefined ? new Set() : new Set(["stage-action"]) };
    case "create-project-start":
      return { ...state, navigationRequest: action.requestId, creationRequest: action.requestId,
        openingProjectId: undefined, projectOpenDelayed: undefined, routeError: undefined,
        pendingActions: addPending(removePending(state.pendingActions, "project-open"), "project-create") };
    case "project-create-summary":
      return { ...state, ...withProject(state, action.project, action.requestId) };
    case "create-project-error":
      if (action.requestId !== undefined && state.creationRequest !== action.requestId) return state;
      return { ...state, creationRequest: undefined,
        ...(action.requestId === undefined || state.navigationRequest === action.requestId ? { routeError: action.message } : {}),
        pendingActions: removePending(state.pendingActions, "project-create") };
    case "create-project-complete":
      if (action.requestId !== undefined && state.creationRequest !== action.requestId) return state;
      return { ...state, creationRequest: undefined, pendingActions: removePending(state.pendingActions, "project-create") };
    case "workflow-refresh-start":
      return { ...state, workflowRequest: action.requestId, ...(action.background ? { backgroundDashboardError: undefined } : {}) };
    case "package-readiness-start":
      return { ...state, routeError: undefined,
        pendingActions: state.stageActionToken === undefined ? removePending(state.pendingActions, "stage-action") : state.pendingActions };
    case "package-readiness-result": {
      if (state.dashboard?.project.projectId !== action.value.projectId || state.packageTaskSelection?.taskId !== action.taskId
        || state.selectedStage !== "render" || !isRecord(state.stageData) || !isRecord(state.stageData.productionWorkflow)) return state;
      const { render, ...resources } = action.value;
      return { ...state, stageData: { ...state.stageData, ...render,
        productionWorkflow: { ...state.stageData.productionWorkflow, ...resources } } };
    }
    case "package-dashboard-result":
      if (state.dashboard?.project.projectId !== action.dashboard.project.projectId || state.packageTaskSelection?.taskId !== action.taskId) return state;
      return { ...state, dashboard: action.dashboard, recovery: action.dashboard.recovery,
        ...withProject(state, action.dashboard.project, action.requestId) };
    case "workflow-action-dashboard-result":
    case "background-dashboard-result":
    case "render-refresh-dashboard": {
      const { projectId } = action.dashboard.project;
      if ((state.workspace?.projectId ?? state.dashboard?.project.projectId) !== projectId ||
        (action.requestId !== undefined && action.requestId < (state.projectRevisions?.[projectId] ?? 0))) return state;
      if (action.type === "background-dashboard-result" && state.workflowRequest !== action.requestId) return state;
      const followRecommendation = state.dashboard === undefined && !state.stageSelectedByOperator;
      return { ...state, dashboard: action.dashboard, recovery: action.dashboard.recovery, backgroundDashboardError: undefined,
        ...(followRecommendation ? { selectedStage: action.dashboard.selectedStage } : {}),
        ...withProject(state, action.dashboard.project, action.requestId) };
    }
    case "background-dashboard-error":
      if (state.workspace?.projectId !== action.projectId || state.workflowRequest !== action.requestId ||
        action.requestId < (state.projectRevisions?.[action.projectId] ?? 0)) return state;
      return { ...state, backgroundDashboardError: action.message };
    case "render-refresh-evidence": {
      if (state.dashboard?.project.projectId !== action.projectId || state.selectedStage !== action.stageId
        || state.packageTaskSelection?.taskId !== action.taskId) return state;
      const currentStageData = isRecord(state.stageData) ? state.stageData : {};
      return { ...state, stageData: {
        ...currentStageData, ...readableResourceUpdates(currentStageData, action.stagePatch),
        ...(action.workflowPatch === undefined ? {} : {
          productionWorkflow: readableResourceUpdates(
            isRecord(currentStageData.productionWorkflow) ? currentStageData.productionWorkflow : {}, action.workflowPatch)
        })
      } };
    }
    case "open-project-start":
      return {
        ...state,
        navigationRequest: action.requestId,
        stageActionToken: undefined,
        openingProjectId: action.projectId,
        projectOpenDelayed: undefined,
        projectErrors: { ...state.projectErrors, ...(action.projectId ? { [action.projectId]: undefined } : {}) },
        workspace: undefined,
        stageSelectedByOperator: undefined,
        backgroundDashboardError: undefined,
        dashboard: undefined,
        recovery: undefined,
        stageData: undefined,
        packageTaskSelection: undefined,
        packageMutationFeedback: undefined,
        routeError: undefined,
        selectedStage: "sources",
        pendingActions: addPending(removePending(state.pendingActions, "stage-action"), "project-open")
      };
    case "open-project-delayed":
      if (state.navigationRequest !== action.requestId || state.openingProjectId === undefined) return state;
      return { ...state, projectOpenDelayed: true };
    case "open-project-error":
      if (action.requestId !== undefined && state.navigationRequest !== action.requestId) return state;
      return { ...state, openingProjectId: undefined, projectOpenDelayed: undefined,
        projectErrors: { ...state.projectErrors, [action.projectId]: action.message },
        pendingActions: removePending(state.pendingActions, "project-open") };
    case "open-workspace-success":
      if (state.navigationRequest !== action.requestId || state.openingProjectId !== action.workspace.projectId) return state;
      return {
        ...state, workspace: action.workspace, openingProjectId: undefined, projectOpenDelayed: undefined,
        pendingActions: removePending(state.pendingActions, "project-open")
      };
    case "open-project-success":
      if (action.requestId !== undefined && state.navigationRequest !== action.requestId) return state;
      return {
        ...state,
        ...withProject(state, action.dashboard.project, action.requestId),
        openingProjectId: undefined,
        projectOpenDelayed: undefined,
        dashboard: action.dashboard,
        selectedStage: action.dashboard.selectedStage,
        recovery: action.dashboard.recovery,
        stageData: undefined,
        routeError: undefined,
        pendingActions: removePending(state.pendingActions, "project-open")
      };
    case "return-to-browser":
      return {
        ...state,
        navigationRequest: action.requestId ?? (state.navigationRequest ?? 0) + 1,
        openingProjectId: undefined,
        projectOpenDelayed: undefined,
        stageData: undefined,
        stageActionToken: undefined,
        workspace: undefined,
        stageSelectedByOperator: undefined,
        backgroundDashboardError: undefined,
        dashboard: undefined,
        recovery: undefined,
        packageTaskSelection: undefined,
        packageMutationFeedback: undefined,
        routeError: undefined,
        pendingActions: removePending(removePending(state.pendingActions, "project-open"), "stage-action")
      };
    case "select-package-task":
      if (action.requestId !== undefined && state.navigationRequest !== action.requestId) return state;
      return {
        ...state,
        packageTaskSelection: { projectId: action.projectId, taskId: action.taskId },
        packageMutationFeedback:
          state.packageMutationFeedback?.projectId === action.projectId &&
          state.packageMutationFeedback.taskId === action.taskId
            ? state.packageMutationFeedback
            : undefined
      };
    case "set-package-mutation-feedback":
      return { ...state, packageMutationFeedback: action.feedback };
    case "select-stage": {
      const firstPendingSelection = state.workspace !== undefined && state.dashboard === undefined && !state.stageSelectedByOperator;
      if (state.selectedStage === action.stageId) {
        return firstPendingSelection ? { ...state, stageSelectedByOperator: true } : state;
      }
      return { ...state, selectedStage: action.stageId, stageData: undefined, routeError: undefined,
        ...(firstPendingSelection ? { stageSelectedByOperator: true } : {}) };
    }
    case "set-recovery":
      return { ...state, recovery: action.recovery };
    case "stage-action-start":
      return { ...state, stageActionToken: action.token, routeError: undefined, pendingActions: addPending(state.pendingActions, "stage-action") };
    case "workflow-refresh-success": {
      if (state.dashboard?.project.projectId !== action.dashboard.project.projectId
        || action.requestId !== undefined && state.workflowRequest !== action.requestId) return state;
      // A tab chosen while the read was pending owns its content and selection.
      const stillSelected = state.selectedStage === action.expectedStage && action.stageId !== undefined;
      const currentProjection = action.requestId === undefined
        || action.requestId >= (state.projectRevisions?.[action.dashboard.project.projectId] ?? 0);
      return {
        ...state,
        ...(currentProjection ? { dashboard: action.dashboard, recovery: action.dashboard.recovery,
          ...withProject(state, action.dashboard.project, action.requestId) } : {}),
        ...(stillSelected ? { selectedStage: action.stageId, stageData: action.stageData } : {}),
        routeError: undefined,
        pendingActions: state.stageActionToken === undefined ? removePending(state.pendingActions, "stage-action") : state.pendingActions
      };
    }
    case "stage-observation-start":
      return { ...state, routeError: undefined };
    case "stage-observation-success":
      return { ...state, stageData: action.stageData, routeError: undefined };
    case "stage-load-success":
      return {
        ...state,
        stageData: action.stageData,
        routeError: undefined,
        pendingActions: state.stageActionToken === undefined ? removePending(state.pendingActions, "stage-action") : state.pendingActions
      };
    case "workflow-action-advance":
      if (state.dashboard?.project.projectId !== action.projectId || state.selectedStage !== action.expectedStage) return state;
      return { ...state, selectedStage: action.stageId, stageData: action.stageData, routeError: undefined };
    case "stage-action-complete":
      if (state.stageActionToken !== action.token) return state;
      return { ...state, stageActionToken: undefined, pendingActions: removePending(state.pendingActions, "stage-action") };
  }
}

function addPending(actions: ReadonlySet<ShellActionKey>, action: ShellActionKey): ReadonlySet<ShellActionKey> {
  return new Set([...actions, action]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readableResourceUpdates(previous: Record<string, unknown>, incoming?: Record<string, unknown>): Record<string, unknown> {
  const updated: Record<string, unknown> = {};
  for (const [key, resource] of Object.entries(incoming ?? {})) {
    updated[key] = isRecord(resource) && resource.state === "unavailable" ? previous[key] ?? resource : resource;
  }
  return updated;
}

function removePending(actions: ReadonlySet<ShellActionKey>, action: ShellActionKey): ReadonlySet<ShellActionKey> {
  const next = new Set(actions);
  next.delete(action);
  return next;
}

/** A discovery response may update metadata, never replace authoritative progress. */
function mergeDiscovery(state: ShellAppState, incoming: ShellBrowserProjects, requestId?: number): ShellBrowserProjects {
  const previous = new Map(state.projectList?.projects.map(project => [project.projectId, project]));
  const seen = new Set(incoming.projects.map(project => project.projectId));
  const projects = incoming.projects.map(project => {
    const current = previous.get(project.projectId);
    if (!current) return project;
    if (requestId !== undefined && (state.projectRevisions?.[project.projectId] ?? 0) > requestId) return current;
    if ("workflowStatus" in project && "stages" in current) {
      const { workflowStatus, ...metadata } = project;
      return { ...current, ...metadata };
    }
    return project;
  });
  for (const project of previous.values()) {
    if (!seen.has(project.projectId) && requestId !== undefined && (state.projectRevisions?.[project.projectId] ?? 0) > requestId) projects.push(project);
  }
  return { projects, invalidProjects: incoming.invalidProjects };
}

function withProject(state: ShellAppState, project: ShellProjectSummaryDto, requestId?: number): Pick<ShellAppState, "projectList" | "projectRevisions"> {
  if (requestId !== undefined && (state.projectRevisions?.[project.projectId] ?? 0) > requestId) return {};
  const projects = [...(state.projectList?.projects ?? [])];
  const index = projects.findIndex(candidate => candidate.projectId === project.projectId);
  if (index < 0) projects.push(project); else projects[index] = project;
  return { projectList: { projects, invalidProjects: state.projectList?.invalidProjects ?? [] },
    projectRevisions: { ...state.projectRevisions, [project.projectId]: requestId ?? 0 } };
}
