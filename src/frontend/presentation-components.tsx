/**
 * Semantic, display-only building blocks for the guided production workspace.
 * They render authoritative presentation data and delegate actions to owners;
 * they do not load routes or decide whether a workflow mutation is valid.
 */
import type { ReactElement, ReactNode } from "react";

import type { ShellStageId } from "../shared/index.js";
import type {
  WorkflowDisplayStatus,
  WorkflowGuidancePresentation,
  WorkflowStepPresentation
} from "./workflow-presentation.js";

export type PresentationStatus = WorkflowDisplayStatus | "empty" | "loading" | "recovery" | "partial-data";

const statusLabels: Record<PresentationStatus, string> = {
  complete: "Complete",
  current: "In progress",
  "needs-attention": "Needs attention",
  blocked: "Blocked",
  stale: "Stale",
  pending: "Readiness pending",
  upcoming: "Upcoming",
  empty: "Nothing here yet",
  loading: "Loading",
  recovery: "Recovery available",
  "partial-data": "Some details unavailable"
};

export interface StatusBadgeProps {
  readonly status: PresentationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps): ReactElement {
  const label = statusLabels[status];
  return <span className="vc-status-badge" data-status={status} aria-label={`${label} status`}>{label}</span>;
}

export interface StatusRegionProps {
  readonly status: PresentationStatus;
  readonly message: string;
  readonly urgency?: "polite" | "assertive";
}

export function StatusRegion({ status, message, urgency = "polite" }: StatusRegionProps): ReactElement {
  return (
    <div
      className="vc-status-region"
      role={urgency === "assertive" ? "alert" : "status"}
      aria-label={message}
      aria-live={urgency}
    >
      <StatusBadge status={status} />
      <span>{message}</span>
    </div>
  );
}

export interface ProjectCardProps {
  readonly title: string;
  readonly currentStep: string;
  readonly status: WorkflowDisplayStatus;
  readonly completedSteps: number;
  readonly totalSteps: number;
  readonly updatedAt: string;
  readonly resumeLabel: string;
  readonly onResume: () => void;
  readonly pending?: boolean;
  readonly delayed?: boolean;
  readonly error?: string;
}

export function DiscoveryProjectCard({ title, updatedAt, pending, delayed, error, onOpen }: {
  readonly title: string; readonly updatedAt: string; readonly pending: boolean;
  readonly delayed?: boolean; readonly error?: string; readonly onOpen: () => void;
}): ReactElement {
  return <article className="vc-project-card vc-project-card--discovery" aria-label={title}>
    <div className="vc-project-card__identity"><h3>{title}</h3></div>
    <p>Workflow status pending</p>
    <time dateTime={updatedAt}>{formatActivityTime(updatedAt)}</time>
    {delayed ? <p role="status">Still checking project status…</p> : null}
    {error === undefined ? null : <p role="alert">{error}</p>}
    <button type="button" className="vc-primary-action" disabled={pending} onClick={onOpen}>
      {pending ? "Opening project…" : error ? "Retry opening project" : "Open project"}
    </button>
  </article>;
}

export function ProjectCard({
  title,
  currentStep,
  status,
  completedSteps,
  totalSteps,
  updatedAt,
  resumeLabel,
  onResume,
  pending,
  delayed,
  error
}: ProjectCardProps): ReactElement {
  return (
    <article className="vc-project-card" aria-label={title}>
      <div className="vc-project-card__identity">
        <h3>{title}</h3>
        <StatusBadge status={status} />
      </div>
      <div className="vc-project-card__step">
        <span>Current step</span>
        <strong>{currentStep}</strong>
      </div>
      <div className="vc-project-card__progress">
        <progress value={completedSteps} max={totalSteps} aria-label={`${completedSteps} of ${totalSteps} steps complete`} />
        <span>{completedSteps} of {totalSteps} steps complete</span>
      </div>
      <time dateTime={updatedAt}>{formatActivityTime(updatedAt)}</time>
      {delayed ? <p role="status">Still checking project status…</p> : null}
      {error === undefined ? null : <p role="alert">{error}</p>}
      <button type="button" className="vc-primary-action" disabled={pending} onClick={onResume}>
        {pending ? "Opening project…" : error ? "Retry opening project" : resumeLabel}
      </button>
    </article>
  );
}

export interface WorkflowStepProps {
  readonly step: WorkflowStepPresentation;
  readonly focusable?: boolean;
  readonly recommended?: boolean;
  readonly currentLabel?: string;
  readonly detail?: ReactNode;
  readonly onSelect: (stageId: ShellStageId) => void;
}

export function WorkflowStep({ step, focusable = step.selected, recommended, currentLabel, detail, onSelect }: WorkflowStepProps): ReactElement {
  const stateLabel = step.status === "current" && currentLabel !== undefined ? currentLabel : statusLabels[step.status];
  const showRecommendation = recommended && stateLabel !== "Recommended step";
  const descriptionId = `vc-workflow-tab-${step.stageId}-description`;
  const recoveryLabels = step.recoveryLabels ?? [];
  return (
    <button
      id={`vc-workflow-tab-${step.stageId}`}
      type="button"
      role="tab"
      className="vc-workflow-step"
      aria-label={[`${step.number} ${step.label} ${stateLabel}`, ...recoveryLabels].join(", ")}
      aria-describedby={showRecommendation || detail !== undefined ? descriptionId : undefined}
      aria-selected={step.selected}
      aria-controls={`vc-stage-panel-${step.stageId}`}
      tabIndex={focusable ? 0 : -1}
      data-status={step.status}
      onClick={() => onSelect(step.stageId)}
      onKeyDown={(event) => {
        if (moveWorkflowFocus(event.currentTarget, event.key)) event.preventDefault();
      }}
    >
      <span className="vc-workflow-step__number" aria-hidden="true">{String(step.number).padStart(2, "0")}</span>
      <span>
        <strong>{step.label}</strong>
        <small>{stateLabel}</small>
        {recoveryLabels.map((label) => <small key={label}>{label}</small>)}
        {showRecommendation || detail !== undefined ? (
          <span id={descriptionId}>
            {showRecommendation ? <small>Recommended step</small> : null}
            {detail}
          </span>
        ) : null}
      </span>
    </button>
  );
}

function moveWorkflowFocus(current: HTMLButtonElement, key: string): boolean {
  if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"].includes(key)) return false;
  const tabs = [...(current.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])];
  if (tabs.length === 0) return false;
  const currentIndex = tabs.indexOf(current);
  const nextIndex = key === "Home"
    ? 0
    : key === "End"
      ? tabs.length - 1
      : (currentIndex + (["ArrowDown", "ArrowRight"].includes(key) ? 1 : -1) + tabs.length) % tabs.length;
  tabs[nextIndex]?.focus();
  return true;
}

function formatActivityTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export interface PrerequisiteItem {
  readonly label: string;
  readonly resolved: boolean;
}

export interface PrerequisiteListProps {
  readonly items: readonly PrerequisiteItem[];
  readonly label?: string;
}

export function PrerequisiteList({ items, label = "Prerequisites" }: PrerequisiteListProps): ReactElement {
  return (
    <ul className="vc-prerequisite-list" aria-label={label}>
      {items.map((item) => (
        <li key={item.label} data-resolved={item.resolved}>
          <span aria-hidden="true">{item.resolved ? "✓" : "—"}</span>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

export interface GuidancePanelProps {
  readonly guidance: WorkflowGuidancePresentation;
  readonly onAction?: (actionId: string) => void;
}

export function GuidancePanel({ guidance, onAction }: GuidancePanelProps): ReactElement {
  const action = guidance.recommendedAction;
  return (
    <section className="vc-guidance-panel" aria-label="Recommended next action">
      <StatusBadge status={guidance.status} />
      <p>{guidance.summary}</p>
      {guidance.blockers.length === 0 ? null : (
        <PrerequisiteList items={guidance.blockers.map((label) => ({ label, resolved: false }))} />
      )}
      <p className="vc-guidance-panel__completion">{guidance.completion}</p>
      {action === undefined || onAction === undefined ? null : (
        <button type="button" onClick={() => onAction(action.id)}>
          {action.label}
        </button>
      )}
    </section>
  );
}

export interface ActionGroupProps {
  readonly label: string;
  readonly children: ReactNode;
  readonly focusTargetId?: string;
}

export function ActionGroup({ label, children, focusTargetId }: ActionGroupProps): ReactElement {
  return (
    <div className="vc-action-group" role="group" aria-label={label} id={focusTargetId}
      tabIndex={focusTargetId === undefined ? undefined : -1}>
      {children}
    </div>
  );
}

export interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
  readonly action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps): ReactElement {
  return (
    <section className="vc-empty-state" aria-label={title}>
      <StatusBadge status="empty" />
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}

export interface RecoveryNoticeProps {
  readonly summary: string;
  readonly children: ReactNode;
}

export function RecoveryNotice({ summary, children }: RecoveryNoticeProps): ReactElement {
  return (
    <section className="vc-recovery-notice" role="alert" aria-label={summary}>
      <strong>{summary}</strong>
      <div>{children}</div>
    </section>
  );
}

export interface ActionableFeedbackProps {
  readonly summary: string;
  readonly action: string;
  readonly technicalDetail?: string;
}

/** Keeps operator impact and recovery primary while retaining exact diagnostics on demand. */
export function ActionableFeedback({ summary, action, technicalDetail }: ActionableFeedbackProps): ReactElement {
  return (
    <section className="vc-actionable-feedback" role="alert" aria-label={summary}>
      <div className="vc-actionable-feedback__summary">
        <StatusBadge status="needs-attention" />
        <strong>{summary}</strong>
      </div>
      <p>{action}</p>
      {technicalDetail === undefined ? null : (
        <InspectorRegion summary="Technical details"><code>{technicalDetail}</code></InspectorRegion>
      )}
    </section>
  );
}

export interface InspectorRegionProps {
  readonly summary: string;
  readonly children: ReactNode;
}

export function InspectorRegion({ summary, children }: InspectorRegionProps): ReactElement {
  return (
    <details className="vc-inspector-region">
      <summary>{summary}</summary>
      <div className="vc-inspector-region__content">{children}</div>
    </details>
  );
}

export interface EvidenceCardProps {
  readonly title: string;
  readonly status: PresentationStatus;
  readonly children: ReactNode;
}

export function EvidenceCard({ title, status, children }: EvidenceCardProps): ReactElement {
  return (
    <article className="vc-evidence-card" aria-label={title}>
      <header><h3>{title}</h3><StatusBadge status={status} /></header>
      <div>{children}</div>
    </article>
  );
}

export function MediaEvidenceCard({ title, status, children }: EvidenceCardProps): ReactElement {
  return (
    <figure className="vc-media-evidence-card" aria-label={title}>
      <div className="vc-media-evidence-card__media">{children}</div>
      <figcaption><strong>{title}</strong><StatusBadge status={status} /></figcaption>
    </figure>
  );
}

export interface SelectedStageCompositionProps {
  readonly step: WorkflowStepPresentation;
  readonly purpose: string;
  readonly guidance: WorkflowGuidancePresentation;
  readonly prerequisites?: readonly PrerequisiteItem[];
  readonly primaryAction?: ReactNode;
  readonly recoveryActions?: ReactNode;
  readonly workingContent: ReactNode;
  readonly diagnostics?: ReactNode;
}

/**
 * Establishes the shared operator-facing hierarchy for a selected stage.
 * Route-backed stage owners supply controls and content; this boundary only
 * positions them and never infers action validity or performs mutations.
 */
export function SelectedStageComposition({
  step,
  purpose,
  guidance,
  prerequisites,
  primaryAction,
  recoveryActions,
  workingContent,
  diagnostics
}: SelectedStageCompositionProps): ReactElement {
  const headingId = `vc-selected-stage-${step.stageId}`;
  const prerequisiteItems = prerequisites
    ?? guidance.blockers.map((label) => ({ label, resolved: false }));

  return (
    <section className="vc-selected-stage" aria-labelledby={headingId}>
      <header className="vc-selected-stage__header">
        <div className="vc-selected-stage__title">
          <h2 id={headingId}><span>{step.number}</span> {step.label}</h2>
          <StatusBadge status={guidance.status} />
        </div>
        <p>{purpose}</p>
      </header>

      {guidance.status === "pending" ? null : <section className="vc-selected-stage__guidance" aria-labelledby={`${headingId}-guidance`}>
        <div>
          <h3 id={`${headingId}-guidance`}>Recommended next action</h3>
          <p>{guidance.summary}</p>
          {recoveryActions}
        </div>
        {primaryAction === undefined ? null : <div className="vc-selected-stage__primary-action">{primaryAction}</div>}
      </section>}

      {prerequisiteItems.length === 0 ? null : <PrerequisiteList items={prerequisiteItems} />}

      <section className="vc-selected-stage__working" aria-label={`${step.label} working content`}>
        {workingContent}
      </section>

      {guidance.status === "pending" ? null : <section className="vc-selected-stage__completion" aria-label="Completion condition">
        <h3>Complete when</h3>
        <p>{guidance.completion}</p>
      </section>}

      {diagnostics === undefined ? null : (
        <InspectorRegion summary="Technical diagnostics">{diagnostics}</InspectorRegion>
      )}
    </section>
  );
}

export interface WorkspaceShellProps {
  readonly header?: ReactNode;
  readonly navigation: ReactNode;
  readonly content: ReactNode;
  readonly health: ReactNode;
  readonly diagnostics?: ReactNode;
  readonly navigationLabel?: string;
  readonly contentLabel?: string;
  readonly healthLabel?: string;
  readonly diagnosticsLabel?: string;
}

export function WorkspaceShell({
  header,
  navigation,
  content,
  health,
  diagnostics,
  navigationLabel = "Production workflow",
  contentLabel = "Selected production stage",
  healthLabel = "Project health",
  diagnosticsLabel = "Technical diagnostics"
}: WorkspaceShellProps): ReactElement {
  return (
    <div className="vc-workspace-shell">
      {header === undefined ? null : <header className="vc-workspace-shell__header">{header}</header>}
      <nav className="vc-workspace-shell__workflow" aria-label={navigationLabel}>{navigation}</nav>
      <main className="vc-workspace-shell__stage" aria-label={contentLabel}>{content}</main>
      <aside className="vc-workspace-shell__health" aria-label={healthLabel}>{health}</aside>
      {diagnostics === undefined ? null : (
        <section className="vc-workspace-shell__diagnostics" aria-label={diagnosticsLabel}>{diagnostics}</section>
      )}
    </div>
  );
}
