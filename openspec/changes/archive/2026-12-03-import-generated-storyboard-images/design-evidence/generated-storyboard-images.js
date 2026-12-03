(function () {
  "use strict";
  const api = window.GeneratedIntake;
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  let rows = [];
  let imported = false;
  let visible = false;
  let outcome = "success";
  let feedback = "";
  let confirmed = false;
  let confirmationOpen = false;
  let reviewed = false;
  let reconciling = false;
  let pending = false;
  let approvalId = "storyboard-approval-v8";
  let jsonDraft = '{"artifactSet":{"storyboard":{"version":8}}}';
  let operation = 0;
  const images = ["scene-image-intake-evidence/synthetic-portrait.png", "scene-image-intake-evidence/synthetic-portrait.webp"];
  const button = (action, label, primary = false, disabled = false) => `<button type="button" class="${primary ? "primary-button" : "secondary-button"}" data-generated-action="${action}" ${disabled ? "disabled" : ""}>${label}</button>`;
  function speak(text) { $("#intake-status").textContent = text; }
  function focus(selector) { const element = $(selector); if (element) { element.tabIndex = -1; element.focus({preventScroll:true}); } }
  function outstanding() { return rows.filter((row) => row.included && !["attached","skipped","protected"].includes(row.state)); }
  function primaryAction() {
    const state = api.read();
    if (pending) return ["", "Working…"];
    if (!imported) return ["import", "Import generated results"];
    if (rows.some((row) => row.stale)) return ["refresh-results", "Refresh generated results"];
    if (reconciling) return ["reconcile-save", "Save visual review"];
    if (!state.model.approval) return ["approval-open", "Review Storyboard approval"];
    if (!confirmed && rows.some((row) => row.state === "pending")) return ["confirm-save", "Confirm selected images"];
    if (confirmed && !reviewed && outstanding().length) return ["reconcile-open", "Review visual assignments"];
    if (confirmed && reviewed && outstanding().some((row) => row.state === "failed")) return ["retry", "Retry failed images"];
    return ["", ""];
  }
  function render() {
    const state = api.read(); const primary = primaryAction();
    const jsonOpen = !!document.querySelector("#generated-editorial details[open]");
    const manualTask = !!document.querySelector(".draft-panel,.inline-editor,#approval-review:not([hidden])");
    $("#generated-editorial").innerHTML = `<section class="generated-panel"><p class="section-kicker">Editorial workflow · current project</p><h2>Bring generated results into review</h2><p>The fixed handoff for <strong>${esc(state.project)}</strong> is ready to inspect. Import reads that project’s generated editorial results; no path or file entry is needed.</p><div class="button-row">${button("import",pending ? "Importing results…" : "Import generated results", primary[0] === "import", pending)}${button("open-images","Scene images",false,!imported)}</div><details class="generated-tools"><summary>Paste artifact JSON instead</summary><label for="generated-json">Artifact JSON</label><textarea id="generated-json" spellcheck="false">${esc(jsonDraft)}</textarea><div class="button-row">${button("paste-import","Import pasted JSON")}</div><p class="support-copy">Existing editorial import alternative. Validation never attaches an image or records approval.</p></details><div id="generated-feedback" class="generated-feedback" role="status" ${feedback ? "" : "hidden"}>${esc(feedback)}</div></section>`;
    $("#generated-pending-count").textContent = imported ? `· ${outstanding().length} pending` : "";
    $("#generated-editorial details").open = jsonOpen;
    $("#generated-results").hidden = !visible;
    $("#generated-results").innerHTML = `<section class="generated-panel" aria-labelledby="generated-heading" aria-busy="${pending}"><p class="section-kicker">Storyboard → Scene images</p><h2 id="generated-heading" tabindex="-1">Review selected scene images</h2><p><strong>Editorial approval:</strong> ${state.model.approval ? `Current version ${state.model.version} · ${approvalId}` : "Not current · review required"}.</p><p class="support-copy">${outstanding().length} selected image(s). Uncheck to skip; manual assignments stay untouched. ${confirmed ? "Your selection is saved." : "Import and page load never apply images."}</p>${rows.some((row)=>row.state === "failed") ? `<div class="generated-feedback" role="status"><strong>${esc(rows.filter((row)=>row.state === "failed").map((row)=>row.title+" ("+row.scene+")").join(", "))}</strong><p>Image storage failed. Check storage availability, then retry failed images. Successful scenes and manual framing are preserved.</p></div>` : ""}${primary[0] && primary[0] !== "import" && primary[0] !== "reconcile-save" ? `<div class="button-row">${button(primary[0],primary[1],true,pending)}</div>` : ""}
      ${reconciling ? `<section class="generated-confirmation" aria-label="Generated visual reconciliation"><h3>Review current visual assignments</h3><p>The prior visual ledger is stale. Verify the scene/requirement matches and retain the manual image on scene-02 with its framing. Saving resumes eligible selected images automatically.</p><label class="generated-check"><input id="generated-reconcile-check" type="checkbox">Scene matches are unchanged and verified; preserve manual assignments</label><div class="button-row">${button("reconcile-save","Save visual review",true,true)}${button("reconcile-cancel","Cancel visual review")}</div></section>` : ""}
      <div class="generated-grid">${rows.map((row) => `<article class="generated-card" data-result="${row.scene}" data-state="${row.state}" aria-labelledby="result-heading-${row.scene}" data-od-id="generated-${row.scene}"><p class="section-kicker">AI-generated · synthetic local fixture</p><h3 id="result-heading-${row.scene}">${esc(row.title)}</h3><p class="generated-meta"><code>${row.scene} / ${row.requirement}</code><br>Result ${row.id} · Storyboard version ${row.version}</p><div class="image-frame" data-fit="${row.fit}"><img src="${images[row.image]}" width="640" height="800" alt="Synthetic local workstation preview for ${esc(row.title)}"></div><p class="support-copy">${row.fit === "fill" ? "Fill · centered cover" : "Fit · complete image"} · original bytes retained</p><label class="generated-check"><input type="checkbox" data-include="${row.scene}" ${row.included ? "checked" : ""} ${pending || row.state === "attached" || row.state === "protected" ? "disabled" : ""}>Include image for ${row.scene}</label><span class="generated-state">${row.stale ? "Stale result · refresh required" : row.state === "attached" ? "Attached · confirmed by " + row.authorized : row.state === "failed" ? "Failed · scene image could not be stored" : row.state === "protected" ? "Manual image preserved · not replaced" : !row.included ? "Skipped · no attachment" : confirmed ? "Confirmed · " + (reviewed ? "ready to attach" : "waiting for visual reconciliation") : "Pending · explicit confirmation required"}</span>${row.state === "failed" ? "<p class=\"support-copy\">Only this confirmed remaining scene is eligible for retry. Check storage availability and retry; successful and manual assignments are retained.</p>" : ""}${row.state === "attached" ? `<p class="support-copy">Approval authorizing this image: ${row.authorized}</p>` : ""}<div class="button-row">${button("inspect-"+row.scene,"Open scene & manual controls")}</div></article>`).join("")}</div>${!rows.length ? "<p>No pending images. Import generated results from the fixed current-project handoff.</p>" : ""}</section>`;
    document.querySelectorAll("[data-include]").forEach((input) => input.addEventListener("change", () => { const row = rows.find((item) => item.scene === input.dataset.include); row.included = input.checked; confirmed = false; reviewed = false; confirmationOpen = false; render(); speak(`${row.scene} ${row.included ? "included" : "skipped"}. Confirm the new selection explicitly.`); focus(`[data-include='${row.scene}']`); }));
    $("#generated-json").addEventListener("input", (event) => { jsonDraft = event.target.value; });
    $("#generated-reconcile-check")?.addEventListener("change", (event) => { $("[data-generated-action='reconcile-save']").disabled = !event.target.checked; });
    document.querySelectorAll("#continuation .primary-button").forEach((element) => element.classList.replace("primary-button","secondary-button"));
    $("#generated-heading").textContent = pending ? "Applying selected images…" : rows.some((row)=>row.state === "failed") ? "Some images need recovery" : confirmed && !reviewed && outstanding().length ? "Selected images await visual review" : confirmed && !outstanding().length ? "Scene image review complete" : "Review selected scene images";
    document.querySelectorAll(".generated-card .section-kicker").forEach((label)=>{label.textContent="AI-generated";});
    const approvalPanel = $("#generated-approval-review");
    if (approvalPanel && !approvalPanel.hidden) {
      $("#generated-selected-count").textContent = `${outstanding().length} selected generated image(s) will be saved with this approval. You may select none. ${state.model.ledger === "current" ? "Eligible selections apply automatically." : "Saved approval waits for explicit visual reconciliation before applying images."}`;
      document.querySelectorAll("#generated-results .primary-button").forEach((element)=>element.classList.replace("primary-button","secondary-button"));
    }
    if (manualTask) document.querySelectorAll("#generated-editorial .primary-button,#generated-results .primary-button").forEach((element) => element.classList.replace("primary-button","secondary-button"));
  }
  function loadResults() {
    const state = api.read();
    rows = [
      {scene:"scene-01",requirement:"visual-01",title:"Where the model runs",id:"generated-101",version:state.model.version,fit:"fit",image:0,included:true,state:"pending"},
      {scene:"scene-05",requirement:"visual-05",title:"A smaller deployment footprint",id:"generated-105",version:state.model.version,fit:"fill",image:1,included:true,state:"pending"},
      {scene:"scene-02",requirement:"visual-02",title:"A model, closer to home",id:"generated-102",version:state.model.version,fit:"fit",image:0,included:false,state:"protected"}
    ];
    if (outcome === "stale") rows.forEach((row) => { row.version--; row.stale = true; });
    imported = true; confirmed = false; reviewed = false; visible = true;
  }
  async function importResults() {
    const token = ++operation; pending = true; feedback = "Reading the fixed handoff for this project…"; render();
    await new Promise((resolve) => setTimeout(resolve,450)); if (token !== operation) return;
    pending = false;
    if (outcome === "empty") { rows=[]; imported=false; visible=false; feedback="No generated results in this project’s fixed handoff yet. Complete external generation, then use Import generated results again. No approval or assignment changed."; }
    else if (outcome === "invalid" || outcome === "missing") { feedback=outcome === "invalid" ? "Generated results rejected: scene-05 has no matching requirement. Correct the handoff’s scene/requirement reference and re-import. Existing manual image and editorial content are unchanged." : "Generated output missing for scene-05. Regenerate that scene’s output in the fixed handoff and re-import. No missing file was attached."; }
    else { loadResults(); feedback="Imported 2 pending generated images; 1 manual assignment preserved. Review Storyboard → Scene images. Import did not attach or approve any image."; }
    render(); speak(feedback); focus("#generated-feedback");
  }
  async function attachResults(retryOnly = false) {
    if (!confirmed || !reviewed || pending || !api.read().model.approval) return;
    const token = ++operation; const state = api.read(); const candidates = outstanding().filter((row)=>!row.stale && (!retryOnly || row.state === "failed"));
    if (!candidates.length) { feedback="Approval and selection saved. No images selected for application; manual assignments are unchanged.";render();speak(feedback);return; }
    pending=true; render(); speak(`Applying ${candidates.length} selected scene image(s).`);
    await new Promise((resolve)=>setTimeout(resolve,550)); if (token!==operation) return;
    for (const row of candidates) {
      if (outcome === "partial" && row.scene === "scene-05" && row.state !== "failed") { row.state="failed"; continue; }
      const current = api.read();
      if (current.project !== state.project || current.model.version !== row.version) { row.stale=true; continue; }
      const success=api.attach(row.scene,{name:row.id+".png",url:images[row.image],fit:row.fit,rights:"AI-generated fixture · rights review independent",attribution:"Synthetic local validation fixture",width:640,height:800,generated:true,approval:approvalId},row.version);
      row.state=success?"attached":"failed"; if(success) row.authorized=approvalId;
    }
    pending=false; feedback=rows.some((row)=>row.state==="failed") ? "Partial success: A smaller deployment footprint (scene-05) failed. Check storage availability and retry failed images. Successful scenes and manual framing are preserved." : "Selected images applied. Skipped scenes and manual assignments were not replaced; old outputs remain available.";
    api.render(); render(); speak(feedback); focus("#generated-feedback");
  }
  function resumeSelected() {
    confirmed=true; reviewed=!outstanding().length || api.read().model.ledger === "current";
    if(reviewed) void attachResults();
    else {feedback="Approval and image selection saved. Prior visual assignments are stale; save visual reconciliation to resume automatically.";render();speak(feedback);focus("#generated-heading");}
  }
  document.addEventListener("click", (event)=>{
    const target=event.target.closest("[data-generated-action]"); if(!target) return; event.preventDefault(); const action=target.dataset.generatedAction;
    if(action==="import") void importResults();
    else if(action==="open-images") {visible=true;render();focus("#generated-heading");}
    else if(action==="open-manual") { api.select("scene-02"); focus("#scene-select"); }
    else if(action.startsWith("inspect-")) {api.select(action.slice(8));focus("#scene-select");}
    else if(action==="paste-import") { try {const value=JSON.parse(jsonDraft);if(!value.artifactSet)throw Error();feedback="Pasted artifact JSON accepted for editorial review only. No image attached; existing approvals were not reused to authorize new results.";}catch(_){feedback="Invalid artifact JSON. Provide a JSON object with artifactSet, then import again. No saved data changed.";}render();speak(feedback); }
    else if(action==="approval-open") { $("#generated-approval-review").hidden=false;render();focus("#generated-approval-heading"); }
    else if(action==="approve") {approvalId="storyboard-approval-v"+api.read().model.version+"-reviewed";api.approval(true);$("#generated-approval-review").hidden=true;resumeSelected();}
    else if(action==="approval-cancel") {$("#generated-approval-review").hidden=true;focus("#generated-heading");}
    else if(action==="confirm-save") resumeSelected();
    else if(action==="reconcile-open") {reconciling=true;render();focus("#generated-reconcile-check");}
    else if(action==="reconcile-cancel") {reconciling=false;render();focus("#generated-heading");}
    else if(action==="reconcile-save" && $("#generated-reconcile-check")?.checked) {api.ledger("current");reviewed=true;reconciling=false;void attachResults();}
    else if(action==="retry") void attachResults(true);
    else if(action==="refresh-results") {rows.forEach((row)=>{row.version=api.read().model.version;row.stale=false;row.id+="-fresh";});confirmed=false;reviewed=false;feedback="Fresh matching results loaded from the fixed handoff. Confirm them again; stale authorization was discarded. Nothing attached.";render();focus("#generated-heading");}
    else if(action==="apply-fixture") {operation++;approvalId="storyboard-approval-v8";pending=false;rows=[];imported=false;visible=false;confirmed=false;reviewed=false;confirmationOpen=false;reconciling=false;feedback="";outcome=$("#generated-scenario").value;api.reset();api.seed();if(["unapproved","ledger-stale"].includes(outcome))api.approval(false);if(outcome==="ledger-stale")api.ledger("stale");render();focus("#generated-editorial h2");}
  });
  window.addEventListener("generated-intake-render",render);
  api.seed();
  $("#generated-results").insertAdjacentHTML("afterend",`<section id="generated-approval-review" class="generated-panel" hidden aria-label="Editorial Storyboard approval"><h2 id="generated-approval-heading" tabindex="-1">Review complete Storyboard</h2><p>Review scene briefs, script links, timing and the selected images above.</p><p id="generated-selected-count"></p><div class="button-row">${button("approve","Approve storyboard and apply selected images",true)}${button("approval-cancel","Cancel approval review")}</div></section>`);
  $(".scenario-lab").insertAdjacentHTML("beforebegin",`<details class="scenario-lab" data-od-id="generated-fixtures"><summary>Generated-result test scenarios</summary><label for="generated-scenario">Fixed-handoff fixture</label><select id="generated-scenario"><option value="success">Success · version already approved</option><option value="unapproved">Success · editorial approval needed</option><option value="empty">Empty results</option><option value="invalid">Invalid scene/requirement reference</option><option value="missing">Missing generated output</option><option value="partial">Partial attachment · scene-05 fails once</option><option value="stale">Stale generated result</option></select><div class="button-row">${button("apply-fixture","Load generated fixture")}</div><p class="support-copy">Synthetic data only. Loading a fixture never attaches a generated image.</p></details>`);
  render();
  $("#generated-scenario").insertAdjacentHTML("beforeend",'<option value="ledger-stale">Fresh approval · stale prior visual ledger</option>');
  $("[data-od-id='generated-fixtures'] .support-copy").textContent="Loading a fixture never applies images.";
}());
