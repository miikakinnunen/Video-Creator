(function () {
  "use strict";

  const app = document.getElementById("app");
  const announcer = document.getElementById("status-announcer");
  const projectList = document.getElementById("project-list");
  const projectScenario = document.getElementById("project-scenario");
  const projectCountLabel = document.getElementById("project-count-label");
  const projectUpdateLabel = document.getElementById("project-update-label");
  const newProjectButton = document.getElementById("new-project-button");
  const workflowList = document.getElementById("workflow-list");
  const stageContent = document.getElementById("stage-content");
  const workspaceDiagnostics = document.getElementById("workspace-diagnostics");
  const reviewScenario = document.getElementById("review-scenario");
  const reviewStatus = document.getElementById("review-status");
  const reviewAction = document.getElementById("review-primary-action");
  const candidateStatus = document.getElementById("candidate-status");
  const reviewHeading = document.getElementById("review-heading");
  const reviewLede = document.getElementById("review-lede");
  const viewportToggle = document.getElementById("viewport-toggle");
  const createDialog = document.getElementById("create-project-dialog");
  const createForm = document.getElementById("create-project-form");
  const workflowNav = document.querySelector(".workflow-nav");
  const workflowDisclosure = document.getElementById("workflow-disclosure");

  const projects = [
    {
      id: "weekly-ai",
      title: "Weekly AI briefing",
      detail: "Six sources · editorial review in progress",
      stage: "Script",
      stageDetail: "Last valid: Script",
      status: "Needs attention",
      state: "needs-attention",
      progress: 43,
      progressText: "3 of 7 stages ready",
      updated: "Today, 16:42",
      updateDetail: "Citation review requested",
      action: "Review script",
      route: "workspace"
    },
    {
      id: "chip-policy",
      title: "Chip policy explainer",
      detail: "Render package selected",
      stage: "Review & Publish",
      stageDetail: "Last valid: Render",
      status: "In progress",
      state: "in-progress",
      progress: 86,
      progressText: "6 of 7 stages ready",
      updated: "Today, 14:08",
      updateDetail: "Candidate ready to inspect",
      action: "Review candidate",
      route: "review"
    },
    {
      id: "local-models",
      title: "Local models field note",
      detail: "Storyboard changed after narration",
      stage: "Narration & Subtitles",
      stageDetail: "Last valid: Storyboard",
      status: "Stale",
      state: "stale",
      progress: 57,
      progressText: "4 of 7 stages ready",
      updated: "Yesterday, 19:26",
      updateDetail: "Narration refresh available",
      action: "Inspect stale work",
      route: "workspace"
    },
    {
      id: "eu-ai-act",
      title: "EU AI Act — May update",
      detail: "Source fetch requires recovery",
      stage: "Sources",
      stageDetail: "Last valid: none",
      status: "Blocked",
      state: "blocked",
      progress: 8,
      progressText: "Sources incomplete",
      updated: "Monday, 09:12",
      updateDetail: "One source failed to load",
      action: "Recover sources",
      route: "workspace"
    },
    {
      id: "open-weights",
      title: "Open weights retrospective",
      detail: "Published package retained locally",
      stage: "Review & Publish",
      stageDetail: "Last valid: Review & Publish",
      status: "Complete",
      state: "complete",
      progress: 100,
      progressText: "7 of 7 stages complete",
      updated: "May 12, 11:34",
      updateDetail: "Publication decision recorded",
      action: "Open deliverables",
      route: "review"
    }
  ];

  const stages = [
    {
      id: "sources",
      label: "Sources",
      status: "Complete",
      state: "complete",
      purpose: "Collect and verify the reporting material that every later stage depends on.",
      guidance: "Source evidence is complete. Continue to the first unresolved stage: Storyboard.",
      action: "Inspect Storyboard",
      actionTarget: "storyboard",
      completion: "All six selected sources are readable, dated, and included in the research set.",
      prerequisite: "No blockers. Six source records passed the latest read.",
      evidence: "Six source records are retained locally, including two primary announcements, three reporting sources, and one transcript."
    },
    {
      id: "research_brief",
      label: "Research Brief",
      status: "Complete",
      state: "complete",
      purpose: "Synthesize the source record into an evidence-backed angle and reporting structure.",
      guidance: "The brief is complete. Continue to the first unresolved stage: Storyboard.",
      action: "Inspect Storyboard",
      actionTarget: "storyboard",
      completion: "Claims, counterpoints, source links, and the editorial angle are recorded.",
      prerequisite: "Sources complete. No research blockers remain.",
      evidence: "The brief frames the episode around the shift from frontier-scale systems toward smaller local deployments."
    },
    {
      id: "script",
      label: "Script",
      status: "In progress · needs attention",
      state: "in-progress",
      purpose: "Turn the research brief into a paced, attributable narration ready for visual planning.",
      guidance: "Confirm the flagged citation, then mark the script ready for Storyboard.",
      action: "Confirm citation and continue",
      completion: "Every narration beat is attributable, timed, and marked ready for visual planning.",
      prerequisite: "Sources and Research Brief are complete. One citation date needs operator confirmation.",
      evidence: "script"
    },
    {
      id: "storyboard",
      label: "Storyboard",
      status: "Needs attention",
      state: "needs-attention",
      purpose: "Translate each script beat into a concrete visual, timing, and evidence plan.",
      guidance: "Frame 12 retained its annotation, but its image subread failed. Replace or recover that frame.",
      action: "Recover frame 12",
      completion: "Every script beat has a timed visual with readable evidence and no unresolved frame warnings.",
      prerequisite: "Script content is readable. Its final readiness awaits the citation confirmation.",
      evidence: "Eleven of twelve storyboard frames are readable. Frame 12 keeps its caption and source path while the image is unavailable."
    },
    {
      id: "narration_subtitles",
      label: "Narration & Subtitles",
      status: "Blocked",
      state: "blocked",
      purpose: "Produce synchronized narration and captions from the approved script.",
      guidance: "This stage is inspectable, but generation is unavailable until Script and Storyboard are ready.",
      action: null,
      completion: "Narration audio and subtitle cues cover the approved script and pass timing review.",
      prerequisite: "Blocked by the unconfirmed script citation and storyboard frame 12.",
      evidence: "No current narration package. A prior timing estimate is retained for reference and labeled non-authoritative."
    },
    {
      id: "render",
      label: "Render",
      status: "Stale",
      state: "stale",
      purpose: "Assemble the selected narration, captions, and visuals into a technical render package.",
      guidance: "The retained render predates the latest subtitle correction. It remains inspectable but is not a publish candidate.",
      action: null,
      completion: "A render package matches the latest approved inputs and passes technical validation.",
      prerequisite: "Narration & Subtitles is blocked. No lifecycle-valid render mutation is exposed.",
      evidence: "One older render package is retained. Package selection remains URL-backed and unchanged."
    },
    {
      id: "outputs",
      label: "Review & Publish",
      status: "Upcoming",
      state: "upcoming",
      purpose: "Consume, verify, download, and record the publication decision for finished deliverables.",
      guidance: "This stage is inspectable. A current technical render is required before review can begin.",
      action: null,
      completion: "The selected deliverable is reviewed, its decision recorded, and publication files are ready to consume.",
      prerequisite: "Blocked by Narration & Subtitles and the stale Render package.",
      evidence: "The latest retained package can be inspected as historical evidence, but it is not eligible for approval."
    }
  ];

  const reviewStates = {
    attention: {
      status: "Needs attention",
      heading: "A publishable cut, with one check left.",
      lede: "The selected video and captions are intact. Confirm the spoken citation correction before approving this candidate.",
      message: "One editorial check remains",
      detail: "Confirm the spoken citation correction. The selected video and caption evidence remain readable.",
      action: "Review flagged line",
      disabled: false,
      next: "normal",
      technical: ["Passed", "Video, audio, and caption streams are readable. Package manifest matches the selected render."],
      review: ["Needs attention", "Citation correction is present in captions; the spoken line still needs operator confirmation."],
      publish: ["Not yet approved", "Approval becomes available after the remaining review check is resolved."],
      stale: ["Current", "The selected package was rendered after the latest script and subtitle changes."]
    },
    blocked: {
      status: "Blocked",
      heading: "Readable evidence, but no valid approval path.",
      lede: "The selected package remains inspectable. It cannot be approved because it predates the latest subtitle revision.",
      message: "Approval is currently unavailable",
      detail: "The selected package no longer matches the latest subtitle revision. Return to Render and select a current package.",
      action: "Approval unavailable",
      disabled: true,
      next: null,
      technical: ["Out of date", "Streams remain readable, but the package manifest predates the latest subtitle revision."],
      review: ["Blocked", "Review evidence is preserved while a current render package is selected."],
      publish: ["Unavailable", "Publishing requires a current package and a recorded review decision."],
      stale: ["Stale", "The selected package is older than the latest subtitle evidence."]
    },
    normal: {
      status: "Ready for review",
      heading: "The candidate is ready for a decision.",
      lede: "Technical checks passed and the citation correction is confirmed. Review the selected video and captions, then record the decision.",
      message: "Evidence is current and ready",
      detail: "Technical render checks passed. Review the selected video and captions before approving this candidate.",
      action: "Approve candidate",
      disabled: false,
      next: "completed",
      technical: ["Passed", "Video, audio, and caption streams are readable. Package manifest matches the selected render."],
      review: ["Ready", "The corrected spoken line and caption cue are confirmed against source 03."],
      publish: ["Awaiting decision", "The package becomes publishable when the operator records approval."],
      stale: ["Current", "The selected package was rendered after the latest script and subtitle changes."]
    },
    completed: {
      status: "Complete",
      heading: "Approved deliverables, retained locally.",
      lede: "The publication decision is recorded. Playback, download, project-relative paths, and the audit trail remain available.",
      message: "Publication decision recorded",
      detail: "The approved deliverable remains available for playback, download, path copying, and audit review.",
      action: "Approval recorded",
      disabled: true,
      next: null,
      technical: ["Passed", "Video, audio, captions, and the package manifest remain available for verification."],
      review: ["Approved", "The corrected line was confirmed and the operator recorded approval."],
      publish: ["Approved", "The selected package is the recorded publish candidate."],
      stale: ["Current", "No upstream changes have superseded the approved package."]
    }
  };

  let activeStageId = "script";
  let userProjects = [];

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function announce(message) {
    announcer.textContent = "";
    window.setTimeout(function () { announcer.textContent = message; }, 20);
  }

  function projectRow(project, index) {
    return `
      <article class="project-row" data-project-id="${escapeHtml(project.id)}" data-od-id="project-row-${escapeHtml(project.id)}">
        <div class="project-title">
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.detail)}</p>
          <div class="progress-track" role="progressbar" aria-label="Pipeline progress for ${escapeHtml(project.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${project.progress}">
            <div class="progress-fill" style="width:${project.progress}%"></div>
          </div>
          <span class="progress-label">${escapeHtml(project.progressText)}</span>
        </div>
        <div class="project-stage"><strong>${escapeHtml(project.stage)}</strong><p>${escapeHtml(project.stageDetail)}</p></div>
        <div class="project-update"><span class="state-line" data-state="${escapeHtml(project.state)}">${escapeHtml(project.status)}</span><strong>${escapeHtml(project.updated)}</strong><p>${escapeHtml(project.updateDetail)}</p></div>
        <a class="resume-link" href="#${escapeHtml(project.route)}" data-route="${escapeHtml(project.route)}" data-project-index="${index}" data-od-id="resume-${escapeHtml(project.id)}">${escapeHtml(project.action)}</a>
      </article>`;
  }

  function renderProjects(mode) {
    const allProjects = userProjects.concat(projects);
    projectList.setAttribute("aria-busy", mode === "loading" ? "true" : "false");
    newProjectButton.hidden = mode === "empty";

    if (mode === "loading") {
      projectCountLabel.textContent = `${allProjects.length} known projects`;
      projectUpdateLabel.textContent = "Refreshing local index";
      projectList.innerHTML = `
        <div class="partial-banner" data-od-id="project-loading-state"><strong>Refreshing the local project index</strong><p>Last readable project evidence remains available below. Navigation and resume actions do not change workflow state.</p><div class="loading-rule" aria-hidden="true"><span></span></div></div>
        <div class="preserved-projects">${allProjects.map(projectRow).join("")}</div>`;
      bindProjectActions();
      announce("Loading projects from the local workspace.");
      return;
    }

    if (mode === "empty") {
      projectCountLabel.textContent = "0 projects";
      projectUpdateLabel.textContent = "Local workspace";
      projectList.innerHTML = `
        <div class="state-canvas" data-od-id="project-empty-state"><div>
          <p class="eyebrow">Nothing here yet</p><h2>Begin with a source set.</h2>
          <p>Create a local production, then add the reporting material that will support its Research Brief and Script.</p>
          <button class="primary-button" type="button" data-open-create data-od-id="empty-create-project-button">Create first project</button>
        </div></div>`;
      bindProjectActions();
      announce("Project browser is empty. Create a project to begin with Sources.");
      return;
    }

    let visible = allProjects;
    let prefix = "";
    if (mode === "completed") visible = allProjects.filter(function (project) { return project.state === "complete"; });
    if (mode === "recovery") {
      visible = allProjects.filter(function (project) { return project.id === "weekly-ai" || project.id === "eu-ai-act"; });
      prefix = `<div class="partial-banner" data-od-id="project-partial-data-state"><strong>Some project summaries are unavailable</strong><p>Two readable projects are preserved below. A local index subread failed; retry is safe and does not change workflow state.</p><button class="secondary-button" type="button" data-retry-project-index data-od-id="retry-project-index-button">Retry index read</button></div>`;
    }
    if (mode === "completed") {
      projectCountLabel.textContent = `${visible.length} complete`;
      projectUpdateLabel.textContent = "Decisions retained locally";
    } else if (mode === "recovery") {
      projectCountLabel.textContent = `${visible.length} readable · summaries partial`;
      projectUpdateLabel.textContent = "Last valid read retained";
    } else {
      const completeCount = allProjects.filter(function (project) { return project.state === "complete"; }).length;
      projectCountLabel.textContent = `${allProjects.length - completeCount} active · ${completeCount} complete`;
      projectUpdateLabel.textContent = "Updated locally";
    }
    projectList.innerHTML = prefix + visible.map(projectRow).join("");
    bindProjectActions();
    announce(mode === "recovery" ? "Partial project data loaded. Readable evidence is preserved." : `${visible.length} projects shown.`);
  }

  function bindProjectActions() {
    document.querySelectorAll("[data-open-create]").forEach(function (button) {
      button.addEventListener("click", openCreateDialog);
    });
    document.querySelectorAll(".resume-link").forEach(function (link) {
      link.addEventListener("click", function () {
        announce(`${link.textContent.trim()}. Opening the selected production context.`);
      });
    });
    document.querySelectorAll("[data-retry-project-index]").forEach(function (button) {
      button.addEventListener("click", function () {
        projectScenario.value = "mixed";
        renderProjects("mixed");
        announce("Project index read restored. All readable projects are shown.");
      });
    });
  }

  function renderWorkflow() {
    workflowList.innerHTML = stages.map(function (stage) {
      const current = stage.id === activeStageId ? ' aria-current="step"' : "";
      return `<li data-stage-id="${stage.id}" data-stage-state="${stage.state}" data-od-id="workflow-step-${stage.id}">
        <button class="stage-button" type="button" data-stage-select="${stage.id}" aria-label="${stage.label}, ${stage.status}"${current}>
          <span><strong>${stage.label}</strong><small>${stage.status}</small></span>
        </button>
      </li>`;
    }).join("");
    workflowList.querySelectorAll("[data-stage-select]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeStageId = button.dataset.stageSelect;
        renderWorkflow();
        renderStage();
        const stage = stages.find(function (item) { return item.id === activeStageId; });
        workflowList.querySelector(`[data-stage-select="${activeStageId}"]`).focus({ preventScroll: true });
        announce(`${stage.label} selected. Status: ${stage.status}. Inspection does not change workflow state.`);
      });
    });
  }

  function scriptEvidence() {
    return `
      <section class="editor-panel" aria-labelledby="working-script-heading" data-od-id="working-script-evidence">
        <div class="editor-toolbar"><span id="working-script-heading">Working script · 8:42 target</span><span>Saved locally · 16:39</span></div>
        <div class="editor-body">
          <div class="script-block"><span class="beat">OPEN · 00:00–00:32</span><p>AI’s biggest story this week is not another benchmark. It is where capable models are beginning to run: closer to the people and systems using them.</p></div>
          <div class="script-block"><span class="beat">CONTEXT · 00:33–01:48</span><p>Three releases point in the same direction. Smaller open-weight models are gaining better tool use, longer context, and deployment paths that do not begin in a hyperscale cloud.</p><div class="citation-flag"><strong>Needs attention:</strong> confirm the May 14 publication date against source 03 before approval.</div></div>
          <div class="script-block"><span class="beat">TURN · 01:49–03:06</span><p>That changes the practical question from “Which model wins?” to “Which parts of this workflow can now stay local?”</p></div>
        </div>
      </section>`;
  }

  function genericEvidence(stage) {
    return `<section class="editor-panel" aria-labelledby="stage-evidence-heading" data-od-id="stage-evidence-${stage.id}">
      <div class="editor-toolbar"><span id="stage-evidence-heading">Readable stage evidence</span><span>${stage.status}</span></div>
      <div class="editor-body"><div class="script-block"><span class="beat">${stage.id}</span><p>${stage.evidence}</p></div></div>
    </section>`;
  }

  function renderStage() {
    const stage = stages.find(function (item) { return item.id === activeStageId; });
    const index = stages.indexOf(stage) + 1;
    document.getElementById("health-selection").textContent = stage.id;
    const actionMarkup = stage.action
      ? `<button class="primary-button" type="button" data-stage-action="${stage.actionTarget || stage.id}" data-od-id="recommended-action-${stage.id}">${stage.action}</button>`
      : `<div><button class="primary-button" type="button" aria-disabled="true" aria-describedby="unavailable-${stage.id}" data-od-id="unavailable-action-${stage.id}">No action available</button><span class="unavailable-label" id="unavailable-${stage.id}">${stage.prerequisite}</span></div>`;

    stageContent.innerHTML = `
      <header class="stage-header" data-stage-id="${stage.id}" data-od-id="stage-header-${stage.id}">
        <div class="stage-context"><span class="stage-number">Stage ${index} of 7 · ${stage.id}</span><span class="stage-status">${stage.status}</span></div>
        <h1 id="workspace-heading" tabindex="-1">${stage.label}</h1>
        <p class="stage-purpose">${stage.purpose}</p>
      </header>
      <section class="recommended-action${stage.action ? "" : " action-unavailable"}" aria-label="Recommended continuation" data-od-id="recommended-action-panel-${stage.id}">
        <div><strong>${stage.action ? "Recommended continuation" : "Continuation unavailable"}</strong><p>${stage.guidance}</p></div>
        ${actionMarkup}
      </section>
      <div class="work-grid">
        ${stage.evidence === "script" ? scriptEvidence() : genericEvidence(stage)}
        <aside class="stage-info-panel" aria-label="Stage readiness" data-od-id="stage-readiness-${stage.id}">
          <section><h3>Prerequisites and blockers</h3><p>${stage.prerequisite}</p></section>
          <section><h3>Completion condition</h3><p>${stage.completion}</p></section>
          <section><h3>Authoritative readiness</h3><ul class="check-list"><li>Stage remains inspectable</li><li>Readable evidence retained</li><li class="${stage.state === "complete" ? "" : "unmet"}">${stage.state === "complete" ? "Completion recorded" : "Completion not yet recorded"}</li></ul></section>
        </aside>
      </div>`;

    workspaceDiagnostics.innerHTML = `<details class="diagnostics" data-od-id="stage-diagnostics-${stage.id}">
      <summary>Technical details</summary>
      <dl><div><dt>Route</dt><dd><code>/projects/weekly-ai/stages/${stage.id}</code></dd></div><div><dt>Internal stage</dt><dd><code>${stage.id}</code></dd></div><div><dt>Authoritative state</dt><dd><code>${stage.state}</code></dd></div></dl>
    </details>`;

    const stageAction = stageContent.querySelector("[data-stage-action]");
    if (stageAction) {
      stageAction.addEventListener("click", function () {
        const target = stageAction.dataset.stageAction;
        if (target && target !== stage.id) {
          activeStageId = target;
          renderWorkflow();
          renderStage();
          document.getElementById("workspace-heading").focus({ preventScroll: true });
          announce(`${stageAction.textContent.trim()}. ${stages.find(function (item) { return item.id === target; }).label} selected.`);
        } else {
          announce(`${stageAction.textContent.trim()} is exposed as route-valid in this scenario. No backend mutation is performed by the prototype.`);
        }
      });
    }
    const unavailableAction = stageContent.querySelector('[aria-disabled="true"]');
    if (unavailableAction) {
      unavailableAction.addEventListener("click", function () {
        announce(`Action unavailable. ${stage.prerequisite}`);
      });
    }
  }

  function setAssessment(prefix, values) {
    document.getElementById(`${prefix}-status`).textContent = values[0];
    document.getElementById(`${prefix}-copy`).textContent = values[1];
  }

  function renderReviewState(mode, shouldAnnounce) {
    const state = reviewStates[mode];
    reviewStatus.innerHTML = `<strong>${state.message}</strong><p>${state.detail}</p>`;
    reviewStatus.dataset.state = mode;
    reviewHeading.textContent = state.heading;
    reviewLede.textContent = state.lede;
    reviewAction.textContent = state.action;
    reviewAction.setAttribute("aria-disabled", String(state.disabled));
    reviewAction.dataset.nextScenario = state.next || "";
    reviewAction.setAttribute("aria-describedby", "review-status");
    candidateStatus.textContent = state.status;
    setAssessment("technical-render", state.technical);
    setAssessment("review-candidate", state.review);
    setAssessment("publish-candidate", state.publish);
    setAssessment("stale-assessment", state.stale);
    if (shouldAnnounce !== false) announce(`Review scenario: ${state.status}. ${state.detail}`);
  }

  function setRoute(route, shouldFocus) {
    const validRoute = ["projects", "workspace", "review"].includes(route) ? route : "projects";
    document.querySelectorAll(".route-view").forEach(function (view) {
      view.hidden = view.dataset.view !== validRoute;
    });
    document.querySelectorAll("[data-route]").forEach(function (link) {
      if (link.closest(".view-nav")) {
        if (link.dataset.route === validRoute) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    });
    if (validRoute === "workspace") { renderWorkflow(); renderStage(); }
    if (validRoute === "review") renderReviewState(reviewScenario.value, false);
    if (shouldFocus) {
      const headingId = validRoute === "projects" ? "projects-heading" : validRoute === "workspace" ? "workspace-heading" : "review-heading";
      document.getElementById(headingId).focus({ preventScroll: true });
      announce(`${validRoute === "projects" ? "Projects" : validRoute === "workspace" ? "Script workspace" : "Review and Publish"} view opened.`);
    }
  }

  function routeFromHash() {
    return window.location.hash.replace(/^#/, "").split("?")[0] || "projects";
  }

  function openCreateDialog() {
    if (typeof createDialog.showModal === "function") createDialog.showModal();
  }

  projectScenario.addEventListener("change", function () { renderProjects(projectScenario.value); });
  reviewScenario.addEventListener("change", function () { renderReviewState(reviewScenario.value, true); });

  viewportToggle.addEventListener("click", function () {
    const narrow = app.classList.toggle("force-narrow");
    viewportToggle.setAttribute("aria-pressed", String(narrow));
    viewportToggle.textContent = narrow ? "Use responsive width" : "Preview narrow";
    announce(narrow ? "Narrow 430 pixel preview enabled." : "Responsive viewport width restored.");
  });

  document.getElementById("new-project-button").addEventListener("click", openCreateDialog);
  createForm.addEventListener("submit", function (event) {
    const submitter = event.submitter;
    if (!submitter || submitter.value !== "create") return;
    event.preventDefault();
    const title = document.getElementById("new-project-title").value.trim();
    if (!title) return;
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "new-project";
    userProjects.unshift({
      id: id,
      title: title,
      detail: "Local project created · no sources yet",
      stage: "Sources",
      stageDetail: "Last valid: none",
      status: "Nothing here yet",
      state: "in-progress",
      progress: 0,
      progressText: "0 of 7 stages complete",
      updated: "Just now",
      updateDetail: "Ready to add sources",
      action: "Add sources",
      route: "workspace"
    });
    createDialog.close();
    projectScenario.value = "mixed";
    renderProjects("mixed");
    announce(`${title} created. Sources is the first valid stage.`);
  });

  workflowDisclosure.addEventListener("click", function () {
    const open = workflowNav.classList.toggle("is-open");
    workflowDisclosure.setAttribute("aria-expanded", String(open));
    workflowDisclosure.textContent = open ? "Hide the seven-stage navigator" : "Show all seven stages";
  });

  document.querySelectorAll("[data-copy-target]").forEach(function (button) {
    button.addEventListener("click", async function () {
      const text = document.getElementById(button.dataset.copyTarget).textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        announce(`Copied project-relative path: ${text}`);
      } catch (_error) {
        const input = document.createElement("textarea");
        input.value = text;
        input.setAttribute("readonly", "");
        input.className = "visually-hidden";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
        announce(`Copied project-relative path: ${text}`);
      }
    });
  });

  document.getElementById("download-video").addEventListener("click", function () {
    announce("Download affordance confirmed. This design prototype does not bundle the referenced video binary.");
  });

  reviewAction.addEventListener("click", function () {
    if (reviewAction.getAttribute("aria-disabled") === "true") {
      announce(reviewStatus.textContent.trim());
      return;
    }
    const nextScenario = reviewAction.dataset.nextScenario;
    if (!nextScenario) return;
    reviewScenario.value = nextScenario;
    renderReviewState(nextScenario, true);
  });

  window.addEventListener("hashchange", function () { setRoute(routeFromHash(), true); });
  document.addEventListener("click", function (event) {
    const routeLink = event.target.closest("[data-route]");
    if (routeLink && window.location.hash === `#${routeLink.dataset.route}`) setRoute(routeLink.dataset.route, true);
  });

  renderProjects("mixed");
  renderWorkflow();
  renderStage();
  setRoute(routeFromHash(), false);
}());
