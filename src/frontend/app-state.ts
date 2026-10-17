/**
 * Application state model for the local React operator shell.
 * This module owns reducer transitions for project selection and stage state,
 * but it does not fetch backend routes or render browser DOM.
 */
import type { ShellDashboardDto, ShellProjectListDto, ShellRecoveryDto, ShellStageId } from "../shared/index.js";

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
  /** Project browser data returned by `/api/projects`. */
  readonly projectList?: ShellProjectListDto;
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
export type ShellAppAction =
  | { readonly type: "load-projects-start" }
  | { readonly type: "load-projects-success"; readonly projectList: ShellProjectListDto }
  | { readonly type: "route-error"; readonly message: string }
  | { readonly type: "create-project-start" }
  | { readonly type: "open-project-start" }
  | { readonly type: "open-project-success"; readonly dashboard: ShellDashboardDto }
  | { readonly type: "project-created"; readonly dashboard: ShellDashboardDto }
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
  | { readonly type: "stage-action-complete"; readonly token?: string };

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
      return { ...state, routeError: undefined, pendingActions: addPending(state.pendingActions, "project-list") };
    case "load-projects-success":
      return {
        ...state,
        projectList: action.projectList,
        routeError: undefined,
        pendingActions: removePending(state.pendingActions, "project-list")
      };
    case "route-error":
      return { ...state, routeError: action.message, pendingActions: state.stageActionToken === undefined ? new Set() : new Set(["stage-action"]) };
    case "create-project-start":
      return { ...state, routeError: undefined, pendingActions: addPending(state.pendingActions, "project-create") };
    case "open-project-start":
      return {
        ...state,
        dashboard: undefined,
        recovery: undefined,
        stageData: undefined,
        packageTaskSelection: undefined,
        packageMutationFeedback: undefined,
        routeError: undefined,
        selectedStage: "sources",
        pendingActions: addPending(state.pendingActions, "project-open")
      };
    case "open-project-success":
      return {
        ...state,
        dashboard: action.dashboard,
        selectedStage: action.dashboard.selectedStage,
        recovery: action.dashboard.recovery,
        stageData: undefined,
        routeError: undefined,
        pendingActions: removePending(state.pendingActions, "project-open")
      };
    case "project-created":
      return {
        ...state,
        projectList: {
          projects: [...(state.projectList?.projects ?? []), action.dashboard.project],
          invalidProjects: state.projectList?.invalidProjects ?? []
        },
        dashboard: action.dashboard,
        selectedStage: action.dashboard.selectedStage,
        recovery: action.dashboard.recovery,
        stageData: undefined,
        routeError: undefined,
        pendingActions: removePending(state.pendingActions, "project-create")
      };
    case "return-to-browser":
      return {
        ...state,
        stageActionToken: undefined,
        dashboard: undefined,
        recovery: undefined,
        packageTaskSelection: undefined,
        packageMutationFeedback: undefined,
        routeError: undefined,
        pendingActions: new Set()
      };
    case "select-package-task":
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
    case "select-stage":
      if (state.selectedStage === action.stageId) return state;
      return { ...state, selectedStage: action.stageId, stageData: undefined, routeError: undefined };
    case "set-recovery":
      return { ...state, recovery: action.recovery };
    case "stage-action-start":
      return { ...state, stageActionToken: action.token, routeError: undefined, pendingActions: addPending(state.pendingActions, "stage-action") };
    case "workflow-refresh-success": {
      if (state.dashboard?.project.projectId !== action.dashboard.project.projectId) return state;
      // A tab chosen while the read was pending owns its content and selection.
      const stillSelected = state.selectedStage === action.expectedStage && action.stageId !== undefined;
      return {
        ...state,
        dashboard: action.dashboard,
        projectList: state.projectList === undefined ? undefined : {
          ...state.projectList,
          projects: state.projectList.projects.map((project) => project.projectId === action.dashboard.project.projectId
            ? action.dashboard.project : project)
        },
        ...(stillSelected ? { selectedStage: action.stageId, stageData: action.stageData } : {}),
        recovery: action.dashboard.recovery,
        routeError: undefined,
        pendingActions: state.stageActionToken === undefined ? removePending(state.pendingActions, "stage-action") : state.pendingActions
      };
    }
    case "stage-load-success":
      return {
        ...state,
        stageData: action.stageData,
        routeError: undefined,
        pendingActions: state.stageActionToken === undefined ? removePending(state.pendingActions, "stage-action") : state.pendingActions
      };
    case "stage-action-complete":
      if (state.stageActionToken !== action.token) return state;
      return { ...state, stageActionToken: undefined, pendingActions: removePending(state.pendingActions, "stage-action") };
  }
}

function addPending(actions: ReadonlySet<ShellActionKey>, action: ShellActionKey): ReadonlySet<ShellActionKey> {
  return new Set([...actions, action]);
}

function removePending(actions: ReadonlySet<ShellActionKey>, action: ShellActionKey): ReadonlySet<ShellActionKey> {
  const next = new Set(actions);
  next.delete(action);
  return next;
}
