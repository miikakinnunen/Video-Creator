(function () {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const storageKey = "vc-generated-storyboard-images-simulation-v1";
  const stages = [["sources", "Sources"], ["research_brief", "Research Brief"], ["script", "Script"], ["storyboard", "Storyboard"], ["narration_subtitles", "Narration & Subtitles"], ["render", "Render"], ["outputs", "Review & Publish"]];
  let model;
  let selected = "scene-02";
  let project = "weekly-ai";
  let scenario = "current";
  let editor = null;
  let draft = null;
  let reviewOpen = false;
  let reviewGuard = null;
  let reviewChecked = new Set();
  let busy = null;
  let epoch = 0;
  let message = "";
  let conflictStep = "";
  let oldResponse = null;
  let labMessage = "";
  let synthetic;

  function syntheticImage() {
    const canvas = document.createElement("canvas");
    canvas.width = 640; canvas.height = 800;
    const ctx = canvas.getContext("2d");
    const styles = getComputedStyle(document.documentElement);
    ctx.fillStyle = styles.getPropertyValue("--surface"); ctx.fillRect(0, 0, 640, 800);
    ctx.fillStyle = styles.getPropertyValue("--fg");
    ctx.fillRect(28, 28, 584, 50); ctx.fillRect(28, 722, 584, 50);
    ctx.font = "bold 28px Georgia"; ctx.textAlign = "center";
    ctx.fillText("LOCAL MODEL / TEST IMAGE", 320, 136);
    ctx.lineWidth = 10; ctx.strokeStyle = ctx.fillStyle;
    ctx.strokeRect(100, 220, 440, 330); ctx.fillRect(265, 550, 110, 55); ctx.fillRect(200, 605, 240, 15);
    ctx.font = "bold 100px Georgia"; ctx.fillText("AI", 320, 420);
    ctx.font = "24px Georgia"; ctx.fillText("TOP + BOTTOM MARKERS SHOW FIT", 320, 680);
    return canvas.toDataURL("image/png");
  }

  function initialModel() {
    return {
      version: 8, approval: true, research: true, script: true, ledger: "current", historyAvailable: true,
      canAttach: true, packageStale: false, reviewRevision: 1, history: [],
      scenes: [
        { id: "scene-01", requirement: "visual-01", script: "script-beat-01", timing: "00:00–00:12", title: "Where the model runs", kind: "graphic", brief: "Three labeled nodes show a model moving from cloud to a local device.", assignment: null },
        { id: "scene-02", requirement: "visual-02", script: "script-beat-02", timing: "00:12–00:24", title: "A model, closer to home", kind: "image", brief: "A clear, uncluttered image of a local AI workstation. Keep the display legible and the subject centered; no brand marks.", assignment: { name: "local-model-test.png", url: synthetic, fit: "fit", rights: "Operator-provided synthetic illustration", attribution: "Video Creator prototype", width: 640, height: 800, bytes: 0, demo: true }, verified: true },
        { id: "scene-03", requirement: "visual-03", script: "script-beat-03", timing: "00:24–00:36", title: "The announcement, in context", kind: "source", brief: "Capture the headline and release date from the required source, without altering its meaning.", source: "source-03 · May model release announcement", assignment: null },
        { id: "scene-04", requirement: "visual-04", script: "script-beat-04", timing: "00:36–00:48", title: "The approved system diagram", kind: "asset", brief: "Use the reviewed system diagram exactly as approved; do not substitute a look-alike file.", asset: "asset-local-topology · revision 2", assignment: null }
      ]
    };
  }

  const scene = () => model.scenes.find((item) => item.id === selected);
  const ownership = () => ({ project, selected, epoch, version: model.version, reviewRevision: model.reviewRevision });
  const matches = (guard) => guard.project === project && guard.selected === selected && guard.epoch === epoch && guard.version === model.version && guard.reviewRevision === model.reviewRevision;
  const isBusy = () => busy && matches(busy.guard);
  const canPick = () => model.approval && model.canAttach && model.ledger === "current" && scene().kind === "image" && !["missing", "tampered"].includes(scenario) && !isBusy() && !conflictStep;
  function announce(text) { $("#intake-status").textContent = text; }
  function notify(text) { message = text; announce(text); render(); }
  function persist() {
    if (scenario === "storage") throw new Error("Storage is unavailable. No simulated save was committed.");
    localStorage.setItem(storageKey, JSON.stringify({ project, model }));
  }
  function transact(change) {
    const previous = structuredClone(model);
    try { change(); persist(); return true; }
    catch (error) { model = previous; notify(`${error.message} Previous saved intent and assignment remain unchanged.`); return false; }
  }
  function invalidatePackage() { model.packageStale = true; }
  function clearTransient() { editor = null; draft = null; reviewOpen = false; reviewChecked.clear(); busy = null; conflictStep = ""; epoch++; }
  function setSelected(id) { selected = id; clearTransient(); message = ""; render(); announce(`${scene().title} selected. Unsaved scene drafts discarded; saved records unchanged.`); }
  function applyScenario(value) {
    clearTransient(); scenario = value; selected = "scene-02"; project = "weekly-ai"; model = initialModel(); message = "";
    if (["generated", "intent-editor", "saved-unapproved"].includes(value)) selected = "scene-01";
    if (value === "intent-editor") editor = { brief: "A centered local workstation with a legible display.", reviewed: false };
    if (value === "saved-unapproved") { scene().kind = "image"; scene().brief = "A centered local workstation with a legible display."; model.approval = false; model.research = false; model.script = false; model.version++; invalidatePackage(); }
    if (["stale", "review", "missing-history"].includes(value)) model.ledger = "stale";
    if (value === "missing-history") model.historyAvailable = false;
    if (value === "review") { reviewOpen = true; reviewGuard = ownership(); }
    if (value === "blocked") model.approval = false;
    if (value === "denied") model.canAttach = false;
    if (value === "conflict") { conflictStep = "refresh"; draft = { ...structuredClone(scene().assignment), name: "conflicted-replacement.png", mode: "replace" }; }
    if (value === "partial") message = "Some assignment details could not be refreshed. Last readable image and saved intent remain visible; no replacement has occurred.";
    if (value === "decoder") message = "The image decoder is unavailable. You can inspect existing evidence; attachment is blocked until decoding is available.";
    if (value === "storage") message = "Storage is unavailable. Existing image evidence is readable; save attempts will fail without replacing it.";
    if (value === "missing") message = "Assigned image is missing. Its saved record remains visible, but the bytes cannot be used for a new render. Resolve this exact scene before requesting a package.";
    if (value === "tampered") message = "Assigned image no longer matches the verified original. Do not render or silently replace it; inspect this scene and refresh authoritative evidence.";
    if (value === "pending") {
      draft = { ...structuredClone(scene().assignment), name: "pending-test.png", fit: "fill", mode: "replace" };
      busy = { action: "replace", guard: ownership() }; oldResponse = { ...busy, draft: structuredClone(draft) };
      message = "Replacing the image for scene-02 in this simulated project. Prior assignment remains visible. Use the scenario lab to deliver the response or change selection first.";
    }
    render(); announce(`${value} scenario loaded. Fixture state only; real projects are untouched.`);
  }

  function actionButton(action, label, primary = false, disabled = false) {
    return `<button type="button" class="${primary ? "primary-button" : "secondary-button"}" data-action="${action}" data-od-id="action-${action}" ${disabled ? "disabled" : ""}>${label}</button>`;
  }
  function nextAction() {
    if (isBusy()) return ["Working on this scene", `${busy.action === "framing" ? "Saving framing" : "Attaching image"}… Previous saved evidence remains available.`, "", ""];
    if (conflictStep === "refresh") return ["Assignment changed elsewhere", "Refresh the current scene, review its fresh assignments, then explicitly retry. Nothing will be overwritten automatically.", "refresh", "Refresh current scene"];
    if (conflictStep === "review") return ["Fresh state loaded", "Review the fresh scene and requirement before retrying your attachment.", "review-open", "Review visual assignments"];
    if (reviewOpen) return ["Review each carried-forward assignment", "Only unchanged, explicitly verified selections can carry forward. All other pairs stay unresolved.", "", ""];
    if (model.ledger !== "current") return ["Visual assignments need review", "The prior ledger belongs to an older Storyboard. Review assignments before choosing a file.", "review-open", "Review visual assignments"];
    if (!model.research) return ["Saved intent · approval review required", "The shared artifact bundle changed. Research Brief and Script approvals are stale even though their text is unchanged. Storyboard also needs full reapproval.", "review-research", "Review Research Brief"];
    if (!model.script) return ["Script approval is stale", "Review the unchanged Script against the current shared bundle before reapproving Storyboard.", "review-script", "Review Script"];
    if (!model.approval) return ["Storyboard approval required", "Review the complete Storyboard, not just this scene. Choosing a file stays unavailable until approval is current and canAttach is granted.", "review-storyboard", "Review complete Storyboard"];
    if (editor || draft) return [editor ? "Image intent draft" : "Local image draft", "Nothing changes until you explicitly save. The saved intent and prior assignment are shown separately below.", "", ""];
    if (["missing", "tampered"].includes(scenario)) return ["Image evidence is not render-ready", "Refresh this scene and review the affected assignment before replacing anything.", "refresh", "Refresh current scene"];
    if (scene().kind !== "image") return ["Visual requirement is explicit", "Inspect this scene’s visual contract. Changing a generated graphic to an image is an explicit intent edit, never an automatic attachment.", "", ""];
    if (!model.canAttach) return ["Attachment unavailable", "Storyboard approval is current, but the authoritative route does not permit attachment. Resolve its prerequisite; approval alone is not permission.", "", ""];
    return ["Image assignment is current", "Inspect the saved image, or choose a replacement. Framing changes never alter the original bytes.", "choose-file", "Choose replacement image"];
  }

  function render() {
    const current = scene(); const next = nextAction();
    $("#stage-state").textContent = model.approval ? "Editorial approval current" : "Full reapproval required";
    $("#continuation").innerHTML = `<div><strong>${next[0]}</strong><p>${next[1]}</p></div>${next[2] ? actionButton(next[2], next[3], true) : ""}`;
    $("#notice").hidden = !message; $("#notice").textContent = message;
    $("#scene-select").innerHTML = model.scenes.map((item, index) => `<option value="${item.id}" ${item.id === selected ? "selected" : ""}>${String(index + 1).padStart(2, "0")} · ${item.title}</option>`).join("");
    $("#scene-time").textContent = current.timing;
    $("#intake-workflow-list").innerHTML = stages.map(([id, title]) => `<li data-stage-id="${id}"><a class="stage-button" ${id === "storyboard" ? 'aria-current="step"' : ""} href="${id === "storyboard" ? "#stage-heading" : id === "outputs" ? "video-creator-prototype.html#review" : id === "research_brief" || id === "script" ? `#review-${id}` : "video-creator-prototype.html#workspace"}" ${["research_brief", "script"].includes(id) ? `data-action="review-${id === "research_brief" ? "research" : "script"}"` : ""}><span><strong>${title}</strong><small>${id === "research_brief" && !model.research || id === "script" && !model.script ? "Stale approval" : id === "storyboard" ? model.approval ? "Approved" : "Reapproval required" : id === "render" && model.packageStale ? "Package stale" : "Inspectable"}</small></span></a></li>`).join("");
    const kindLabel = { image: "Supplied image", graphic: "Generated graphic", source: "Source capture · required source", asset: "Approved asset · exact identity" }[current.kind];
    $("#scene-workspace").innerHTML = `<header class="scene-header" data-od-id="selected-scene-heading"><div><p class="section-kicker">Scene ${selected.slice(-2)} · ${kindLabel}</p><h2>${current.title}</h2></div>${current.kind === "graphic" && !editor ? actionButton("intent-edit", "Change visual to image") : ""}</header>
      <p class="identity-line"><span>Scene <code>${current.id}</code></span><span>Requirement <code>${current.requirement}</code></span><span>Script <code>${current.script}</code></span><span>Timing ${current.timing}</span></p>
      <section class="brief-evidence" data-od-id="image-requirement-brief"><h3>${current.kind === "image" ? "Image requirement brief" : "Visual requirement brief"}</h3><p>${escape(current.brief)}</p>${current.source ? `<p><strong>Required source:</strong> ${current.source}. A local upload cannot substitute for this source capture.</p>` : ""}${current.asset ? `<p><strong>Approved identity:</strong> <code>${current.asset}</code>. Only that exact approved asset is valid.</p>` : ""}</section>
      ${editor ? renderEditor() : ""}${reviewOpen ? renderReview() : ""}
      ${renderPersisted(current)}${renderStates(current)}
      ${current.kind === "image" ? renderPicker() : ""}${draft ? renderDraft() : ""}
      <section id="approval-review" hidden data-od-id="approval-review"></section>`;
    $("#health").innerHTML = `<div><dt>Selected stage</dt><dd>Storyboard · ${selected}</dd></div><div><dt>Bundle version</dt><dd>Simulated version ${model.version}</dd></div><div><dt>Research Brief approval</dt><dd>${model.research ? "Current" : "Stale · review required"}</dd></div><div><dt>Script approval</dt><dd>${model.script ? "Current" : "Stale · review required"}</dd></div><div><dt>Storyboard approval</dt><dd>${model.approval ? "Current" : "Not current"}</dd></div><div><dt>Visual assignments</dt><dd>${model.ledger === "current" ? "Current review" : "Review required"}</dd></div>`;
    $("#project-name").textContent = project === "weekly-ai" ? "Weekly AI briefing" : "Second simulated project";
    $("#package-state").textContent = model.packageStale ? "Previous package requests and packages are stale after the image/intent/framing change. Prior outputs are preserved, not deleted or relabeled as current." : "Current fixture package remains unchanged until you explicitly save an image, image intent or framing change. Prior outputs stay readable.";
    $("#guard-detail").textContent = JSON.stringify({ project, scene: selected, requirement: current.requirement, simulatedBundleVersion: model.version, freshReviewRevision: model.reviewRevision, canAttach: model.canAttach, pendingOwner: busy?.guard ?? null, historyRecords: model.history.length }, null, 2);
    $("#lab-result").textContent = labMessage;
    window.dispatchEvent(new Event("generated-intake-render"));
    $("#image-file")?.addEventListener("change", (event) => { const file = event.target.files[0]; if (file) void loadFile(file); });
    $("#brief-input")?.addEventListener("input", (event) => { editor.brief = event.target.value; editor.reviewed = false; $("#intent-review-copy").hidden = true; $("[data-action='intent-save']").disabled = true; });
    document.querySelectorAll("input[name='draft-fit']").forEach((input) => input.addEventListener("change", () => { draft.fit = input.value; $("#draft-frame").dataset.fit = input.value; announce(`${input.value === "fit" ? "Fit contains the complete image" : "Fill crops the centered image"}. Draft only; original bytes unchanged.`); }));
    $("#rights-input")?.addEventListener("input", (event) => { draft.rights = event.target.value; });
    $("#attribution-input")?.addEventListener("input", (event) => { draft.attribution = event.target.value; });
    document.querySelectorAll("[data-review-pair]").forEach((input) => input.addEventListener("change", () => { input.checked ? reviewChecked.add(input.dataset.reviewPair) : reviewChecked.delete(input.dataset.reviewPair); }));
  }

  function renderEditor() {
    return `<section class="inline-editor" aria-label="Image intent editor" data-od-id="image-intent-editor"><p class="section-kicker">Unsaved intent · memory only</p><h3>Describe the image this scene needs</h3><label class="field" for="brief-input"><span>Image requirement brief · required</span><textarea id="brief-input">${escape(editor.brief)}</textarea></label><p>Scene, requirement, script linkage and ${scene().timing} timing will not change. Cancel discards this edit completely.</p><div id="intent-review-copy" ${editor.reviewed ? "" : "hidden"}><strong>Review before saving</strong><p>${escape(editor.brief)}</p><p>Saving changes the shared bundle version: existing Research Brief and Script approvals become stale, even if their content is unchanged. The complete Storyboard must be reapproved. No image is attached.</p></div><div class="button-row">${actionButton("intent-review", "Review image intent")}${actionButton("intent-save", "Save image intent", true, !editor.reviewed)}${actionButton("intent-cancel", "Cancel")}</div></section>`;
  }
  function renderPersisted(current) {
    if (!current.assignment) return `<figure class="persisted-figure" data-od-id="persisted-visual"><div class="image-frame"><div class="graphic-frame"><span>${current.kind === "graphic" ? "Generated graphic · existing intent" : "No persisted image assignment"}</span><strong>${current.title}</strong>${current.kind === "graphic" ? '<div class="graphic-steps"><i>Cloud</i><i>Local model</i><i>Device</i></div>' : ""}</div></div><figcaption>Saved requirement evidence · ${current.kind === "image" ? "image not yet attached" : "not an image upload"}</figcaption></figure>`;
    return `<figure class="persisted-figure" data-od-id="persisted-image"><div class="image-frame" data-fit="${current.assignment.fit}">${["missing", "tampered"].includes(scenario) ? '<div class="graphic-frame"><strong>Verified image unavailable</strong><span>Saved assignment record preserved</span></div>' : `<img src="${escape(current.assignment.url)}" alt="Persisted ${escape(current.title)} image; centered ${current.assignment.fit}">`}</div><figcaption><span>Persisted simulation · ${escape(current.assignment.name)}</span><span>${current.assignment.fit === "fit" ? "Fit · whole image" : "Fill · centered crop"} · original bytes retained</span></figcaption></figure>`;
  }
  function renderStates(current) {
    return `<div class="status-strip" data-od-id="independent-readiness"><section><h3>Editorial approval</h3><p>${model.approval ? "Current Storyboard approval" : "Full Storyboard reapproval required"}</p></section><section><h3>Image assignment readiness</h3><p>${model.ledger !== "current" ? "Prior ledger · review required" : ["missing", "tampered"].includes(scenario) ? "Blocked · image bytes not verified" : current.assignment ? "Assigned · evidence available" : current.kind === "image" ? "Unresolved · image required" : "Different visual contract"}</p></section><section><h3>Rights &amp; attribution</h3><p>${escape(current.assignment?.rights || "No rights declaration recorded")}</p><p>${escape(current.assignment?.attribution || "Attribution not supplied")}</p><p>Operator declaration only. No legal inference.</p></section></div>`;
  }
  function renderPicker() {
    let reason = !model.approval ? "Current Storyboard approval required." : !model.canAttach ? "Authoritative canAttach is false." : model.ledger !== "current" ? "Review the stale visual assignments first." : conflictStep ? "Refresh, review and explicitly retry after conflict." : "Current approval and authoritative canAttach permit file selection in this fixture.";
    return `<section class="file-intake" aria-label="Choose final-video image" data-od-id="file-intake"><h3 class="small-heading">${scene().assignment ? "Replace this scene’s image" : "Attach an image to this scene"}</h3><p id="picker-prerequisite" class="support-copy">${reason}</p><label for="image-file">Choose a static image</label><input type="file" id="image-file" accept="image/png,image/jpeg,image/webp" ${!canPick() ? "disabled" : ""} aria-describedby="picker-prerequisite file-limits"><p id="file-limits" class="support-copy">PNG, JPEG or WebP only · static, one frame. Up to 20 MiB encoded, 40 megapixels decoded and 16,384 pixels per dimension. Video, GIF, SVG and animated images are not supported. The server is authoritative; local checks are a preview.</p><div class="button-row">${actionButton("refresh", "Refresh assignment evidence", false, !!isBusy())}${scene().assignment && canPick() ? actionButton("framing", "Edit saved framing") : ""}</div></section>`;
  }
  function renderDraft() {
    return `<section class="draft-panel" aria-label="Unsaved image draft" data-od-id="image-draft" aria-busy="${!!isBusy()}"><p class="section-kicker">${draft.mode === "framing" ? "Framing draft" : "Local file draft"} · not attached</p><h3>${escape(draft.name)}</h3><p class="support-copy">${draft.width} × ${draft.height} · ${draft.demo ? "synthetic fixture" : `${(draft.bytes / 1048576).toFixed(2)} MiB`} · browser-oriented preview</p><div class="image-frame" id="draft-frame" data-fit="${draft.fit}"><img src="${escape(draft.url)}" alt="Unsaved centered scene image preview"></div><fieldset class="fit-controls" ${isBusy() ? "disabled" : ""}><legend>16:9 framing · original bytes never cropped or re-encoded</legend><label><input type="radio" name="draft-fit" value="fit" ${draft.fit === "fit" ? "checked" : ""}>Fit (contain)</label><label><input type="radio" name="draft-fit" value="fill" ${draft.fit === "fill" ? "checked" : ""}>Fill (cover)</label></fieldset><div class="form-pair"><label class="field"><span>Rights declaration · operator supplied</span><input id="rights-input" value="${escape(draft.rights)}" ${isBusy() ? "disabled" : ""}></label><label class="field"><span>Attribution / credit</span><input id="attribution-input" value="${escape(draft.attribution)}" ${isBusy() ? "disabled" : ""}></label></div><p class="support-copy">Missing declarations remain rights warnings, not a legal decision or editorial approval. The prior persisted image above remains active until an explicit successful save.</p><div class="button-row">${actionButton("attach", isBusy() ? "Saving this scene…" : draft.mode === "framing" ? "Save framing" : scene().assignment ? "Replace image" : "Attach image", true, !canPick() || scenario === "decoder")}${actionButton("draft-cancel", "Cancel draft", false, !!isBusy())}</div></section>`;
  }
  function renderReview() {
    const missing = !model.historyAvailable;
    return `<section class="review-panel" aria-label="Review visual assignments" data-od-id="assignment-review"><p class="section-kicker">Fresh scene review · not a blind carry-forward</p><h3>Confirm only unchanged, verified pairs</h3><p>${missing ? "Exact prior history is unavailable. Carry-forward is blocked; an explicit reset is the only available recovery. Historical bytes and records are retained." : "This review uses the latest loaded Storyboard and assignment revision. A change before saving requires another refresh and review."}</p>${model.scenes.map((item, index) => { const eligible = index === 1 && !missing; return `<div class="review-row"><label><input type="checkbox" data-review-pair="${item.id}" ${eligible ? "" : "disabled"} ${reviewChecked.has(item.id) ? "checked" : ""}><span>${item.title}<br><code>${item.id} / ${item.requirement}</code></span></label><p>${eligible ? "Unchanged + verified. Check explicitly to carry this exact assignment forward." : missing ? "Cannot verify exact history. Carry-forward unavailable." : index === 0 ? "Changed intent · unresolved. Cannot carry forward." : "New / unverified pair · unresolved."}</p></div>`; }).join("")}<p>Unselected pairs remain unresolved. Reset removes current assignments from use, but retains their historical records and bytes.</p><div class="button-row">${actionButton("review-save", "Save reviewed selections", true, missing)}${actionButton("reset-confirm", "Reset current assignments")}${actionButton("review-cancel", "Cancel review")}</div></section>`;
  }

  async function loadFile(file) {
    const guard = ownership(); busy = { action: "decode", guard }; render(); announce(`Checking ${file.name} for this scene.`);
    try {
      if (scenario === "decoder") throw new Error("Image decoder unavailable. Keep the current assignment and retry when decoding is available.");
      if (file.size > 20 * 1048576) throw new Error("Image exceeds 20 MiB encoded. Choose a smaller static PNG, JPEG or WebP.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const signature = String.fromCharCode(...bytes.slice(0, 12));
      const png = bytes[0] === 137 && signature.slice(1, 4) === "PNG";
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      const webp = signature.startsWith("RIFF") && signature.slice(8, 12) === "WEBP";
      const expectedType = png ? "image/png" : jpeg ? "image/jpeg" : webp ? "image/webp" : "";
      if (!expectedType || (file.type && file.type !== expectedType)) throw new Error("Unsupported image. Choose a static PNG, JPEG or WebP; video, GIF, SVG and mismatched file types are not supported.");
      if (hasAnimation(bytes, png, webp)) throw new Error("Animated image rejected. Choose a single-frame static PNG, JPEG or WebP; APNG and animated WebP are not supported.");
      if (png && bytes.length >= 24) {
        const metadata = new DataView(bytes.buffer); const width = metadata.getUint32(16); const height = metadata.getUint32(20);
        if (width > 16384 || height > 16384 || width * height > 40000000) throw new Error("Decoded image exceeds 40 megapixels or 16,384 pixels per dimension. Choose a smaller static image.");
      }
      const url = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Could not read image bytes.")); reader.readAsDataURL(file); });
      const image = new Image(); image.src = url;
      try { await image.decode(); } catch (_) { throw new Error("Image could not be decoded as a static PNG, JPEG or WebP. Keep the current assignment and choose a readable single-frame image."); }
      const width = image.naturalWidth; const height = image.naturalHeight;
      if (width > 16384 || height > 16384 || width * height > 40000000) throw new Error("Decoded image exceeds 40 megapixels or 16,384 pixels per dimension. Choose a smaller static image.");
      if (!matches(guard)) return;
      draft = { url, name: file.name, fit: "fit", rights: "", attribution: "", bytes: file.size, width, height, mode: scene().assignment ? "replace" : "attach" };
      busy = null; notify("Local preview ready. This is an unsaved draft; no image has been attached. Review framing, rights and attribution, then explicitly save.");
    } catch (error) { if (matches(guard)) { busy = null; notify(`${error.message} Previous persisted assignment and saved intent are unchanged.`); } }
  }
  function hasAnimation(bytes, png, webp) {
    const view = new DataView(bytes.buffer);
    if (png) {
      for (let offset = 8; offset + 12 <= bytes.length;) {
        const size = view.getUint32(offset); const type = String.fromCharCode(...bytes.slice(offset + 4, offset + 8));
        if (type === "acTL") return true;
        if (size > bytes.length - offset - 12) break;
        offset += size + 12;
      }
    }
    if (webp) {
      for (let offset = 12; offset + 8 <= bytes.length;) {
        const size = view.getUint32(offset + 4, true); const type = String.fromCharCode(...bytes.slice(offset, offset + 4));
        if (type === "ANIM" || type === "ANMF" || type === "VP8X" && (bytes[offset + 8] & 2)) return true;
        if (size > bytes.length - offset - 8) break;
        offset += 8 + size + (size % 2);
      }
    }
    return false;
  }

  async function saveAttachment() {
    if (!draft || !canPick()) return;
    const guard = ownership(); const candidate = structuredClone(draft); busy = { action: candidate.mode, guard }; render(); announce(`Saving ${candidate.mode} for ${selected}.`);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (!matches(guard)) return;
    busy = null;
    if (scenario === "storage") { notify("Attachment failed: storage unavailable. The saved intent and previous persisted image remain intact; the local draft is available to retry."); return; }
    if (transact(() => { if (scene().assignment) model.history.push({ scene: selected, requirement: scene().requirement, assignment: scene().assignment }); scene().assignment = candidate; scene().verified = true; invalidatePackage(); })) {
      draft = null; notify("Image assignment saved in the browser simulation only. Original bytes retained. Previous package/request is stale; prior outputs remain available. No render or external authoring was started.");
    }
  }

  function openApproval(which) {
    const panel = $("#approval-review"); panel.hidden = false;
    const title = which === "research" ? "Research Brief" : which === "script" ? "Script" : "complete Storyboard";
    const invalid = which === "script" && !model.research || which === "storyboard" && (!model.research || !model.script);
    panel.innerHTML = `<section class="inline-editor"><p class="section-kicker">Explicit editorial review · simulation</p><h3>Review ${title}</h3><p>${which === "storyboard" ? "Review all four scenes, their requirement briefs, script linkage and timing. Image attachment and assignment readiness are separate from this editorial approval." : "The content is unchanged, but the shared artifact bundle version changed. Inspect the accepted original content before explicitly recording current-version approval."}</p><a href="video-creator-prototype.html#workspace" target="_blank" rel="noopener">Open accepted ${title} evidence in a separate view</a><p>${invalid ? "Review preceding stale approvals first." : "No approval is recorded by opening this view."}</p><div class="button-row">${actionButton(`approve-${which}`, `Record reviewed ${title} approval`, true, invalid)}${actionButton("approval-cancel", "Cancel approval review")}</div></section>`;
    $("#continuation .primary-button")?.classList.replace("primary-button", "secondary-button");
    panel.querySelector("h3").tabIndex = -1; panel.querySelector("h3").focus({ preventScroll: true });
    announce(`Review ${title}. Approval requires an explicit action.`);
  }
  function saveReview(reset) {
    if (!reset && !model.historyAvailable) return;
    if (!reviewGuard || !matches(reviewGuard)) { reviewOpen = false; conflictStep = "refresh"; notify("This assignment review is no longer current. Refresh, review the fresh scene/requirement pairs and retry explicitly. No assignments changed."); return; }
    if (transact(() => {
      for (const item of model.scenes) {
        if (item.assignment && (reset || !reviewChecked.has(item.id))) { model.history.push({ scene: item.id, requirement: item.requirement, assignment: item.assignment }); item.assignment = null; }
      }
      model.ledger = "current"; model.historyAvailable = true; model.reviewRevision++; invalidatePackage();
    })) { reviewOpen = false; reviewChecked.clear(); conflictStep = ""; notify(`${reset ? "Assignments reset explicitly; history and original bytes retained" : "Only checked unchanged + verified pairs carried forward; other pairs unresolved"}. Fresh review recorded in browser simulation. Retry attachment explicitly; no automatic overwrite.`); }
  }

  function handleAction(event) {
    event.preventDefault();
    const action = event.target.closest("[data-action]").dataset.action;
    if (action === "intent-edit") { editor = { brief: "", reviewed: false }; message = ""; render(); $("#brief-input").focus({ preventScroll: true }); }
    else if (action === "intent-review") { if (!editor.brief.trim()) { notify("Enter a nonempty image requirement brief before review or save."); return; } editor.reviewed = true; render(); announce("Image intent reviewed. Save explicitly to change the shared bundle."); }
    else if (action === "intent-cancel") { editor = null; notify("Intent edit canceled. Scene identity, requirement, timing, approvals and saved records are unchanged."); }
    else if (action === "intent-save") {
      if (!editor?.reviewed || !editor.brief.trim()) return;
      const brief = editor.brief.trim();
      if (transact(() => { scene().brief = brief; scene().kind = "image"; model.version++; model.approval = false; model.research = false; model.script = false; invalidatePackage(); })) { editor = null; notify("Image intent explicitly saved in browser simulation. It survives picker cancellation and attachment failure. Research Brief and Script approvals are stale because the shared bundle version changed; complete Storyboard reapproval is required. No image attached."); }
    }
    else if (action.startsWith("review-") && ["review-research", "review-script", "review-storyboard"].includes(action)) openApproval(action.slice(7));
    else if (action.startsWith("approve-")) {
      const which = action.slice(8);
      if (which === "script" && !model.research || which === "storyboard" && (!model.research || !model.script)) return;
      if (transact(() => { if (which === "storyboard") model.approval = true; else model[which] = true; })) notify(`${which === "storyboard" ? "Complete Storyboard" : which === "research" ? "Research Brief" : "Script"} approval explicitly recorded in simulation. Attachment still requires authoritative canAttach.`);
    }
    else if (action === "approval-cancel") { render(); announce("Approval review canceled; no approval recorded."); }
    else if (action === "review-open") { reviewOpen = true; reviewGuard = ownership(); reviewChecked.clear(); render(); announce("Review fresh assignments. No carry-forward selections are prechecked."); }
    else if (action === "review-cancel") { reviewOpen = false; reviewChecked.clear(); notify("Review canceled; saved ledger and assignments unchanged."); }
    else if (action === "review-save") saveReview(false);
    else if (action === "reset-confirm") {
      const panel = $(".review-panel"); panel.insertAdjacentHTML("beforeend", `<section aria-label="Confirm assignment reset"><p><strong>Reset all current assignments?</strong> They become unresolved. Exact historical records and bytes are retained.</p>${actionButton("reset-save", "Confirm reset", true)}${actionButton("reset-cancel", "Keep current assignments")}</section>`);
      panel.querySelector("[data-action='review-save']")?.classList.replace("primary-button", "secondary-button");
    }
    else if (action === "reset-cancel") render();
    else if (action === "reset-save") saveReview(true);
    else if (action === "draft-cancel") { draft = null; notify("Local draft canceled. Previous persisted assignment and saved image intent remain unchanged."); }
    else if (action === "framing") { draft = { ...structuredClone(scene().assignment), mode: "framing" }; render(); announce("Framing draft opened. Nothing saved yet."); }
    else if (action === "attach") void saveAttachment();
    else if (action === "choose-file") { if (canPick()) $("#image-file").click(); }
    else if (action === "refresh") {
      if (scenario === "partial") { notify("Refresh failed for assignment details. Previous persisted evidence is still visible; saved intent and image are unchanged."); return; }
      model.reviewRevision++;
      if (conflictStep || ["missing", "tampered"].includes(scenario)) { conflictStep = "review"; model.ledger = "stale"; }
      notify("Fresh scene state loaded in simulation. Review before retrying any conflicted assignment; your prior evidence and local draft remain available.");
    }
    else if (action === "render-check") {
      const blockers = model.scenes.filter((item) => item.kind === "image" && (!item.assignment || item.id === selected && ["missing", "tampered"].includes(scenario)));
      $("#render-blockers").hidden = false;
      $("#render-blockers").innerHTML = `<h3 class="small-heading">Render media readiness</h3>${blockers.length ? blockers.map((item) => `<p>Missing or unverified image: <button class="secondary-button" data-owning-scene="${item.id}">Review ${item.id} · ${item.title}</button></p>`).join("") : "<p>No missing-image blocker in this fixture. Editorial, package and other route checks remain separate.</p>"}`;
      document.querySelectorAll("[data-owning-scene]").forEach((button) => button.addEventListener("click", () => { setSelected(button.dataset.owningScene); $("#stage-heading").focus({ preventScroll: true }); }));
    }
    else if (action === "fixture") applyScenario($("#scenario-select").value);
    else if (action === "switch-project") { project = project === "weekly-ai" ? "second-project" : "weekly-ai"; clearTransient(); model = initialModel(); selected = "scene-02"; notify("Simulated project changed. Previous action ownership invalidated; late responses cannot affect this project."); }
    else if (action === "late-response") {
      if (oldResponse && matches(oldResponse.guard)) { busy = null; scene().assignment = oldResponse.draft; invalidatePackage(); oldResponse = null; labMessage = "Exact-owner response accepted in simulation."; }
      else labMessage = "Obsolete response ignored. Current project, scene, assignment and busy state unchanged.";
      render(); announce(labMessage);
    }
  }

  synthetic = syntheticImage();
  try { const saved = JSON.parse(localStorage.getItem(storageKey)); if (saved?.model?.scenes) { model = saved.model; project = saved.project; } } catch (_) { /* Browser storage may be unavailable; fixture evidence is still readable. */ }
  model ??= initialModel();
  window.GeneratedIntake = {
    seed: () => { model.scenes[0].kind = "image"; model.scenes[0].brief = "An editorial image of a local model deployment, with clear central subject and quiet margins."; if (!model.scenes.some((item) => item.id === "scene-05")) model.scenes.push({ id:"scene-05", requirement:"visual-05", script:"script-beat-05", timing:"00:48–01:00", title:"A smaller deployment footprint", kind:"image", brief:"A clear workstation view with a compact device; keep the essential subject visible in Fit or Fill.", assignment:null }); render(); },
    read: () => structuredClone({ project, model, selected }),
    select: setSelected,
    attach: (id, assignment, expectedVersion) => {
      if (!model.approval || !model.canAttach || model.ledger !== "current" || model.version !== expectedVersion) return false;
      const target = model.scenes.find((item) => item.id === id);
      if (!target || target.assignment && !target.assignment.generated) return false;
      return transact(() => { target.kind = "image"; target.assignment = assignment; target.verified = true; invalidatePackage(); });
    },
    approval: (value) => { model.approval = value; render(); },
    ledger: (value) => { model.ledger = value; render(); },
    refresh: () => { model.reviewRevision++; render(); },
    reset: () => { clearTransient(); model = initialModel(); selected = "scene-02"; scenario = "current"; message = ""; render(); },
    render,
    notify
  };
  $("#scene-select").addEventListener("change", (event) => setSelected(event.target.value));
  document.addEventListener("click", (event) => { if (event.target.closest("[data-action]")) handleAction(event); });
  $("#workflow-menu").open = matchMedia("(min-width:1024px)").matches;
  matchMedia("(min-width:1024px)").addEventListener("change", (event) => { $("#workflow-menu").open = event.matches; });
  render();
}());
