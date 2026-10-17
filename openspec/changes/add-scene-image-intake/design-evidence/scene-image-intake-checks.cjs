const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const directory = path.join(root, "scene-image-intake-evidence");
const session = "scene-intake-checks";
const results = [];
fs.mkdirSync(directory, { recursive: true });
function browser(...args) { return execFileSync("agent-browser", ["--session", session, ...args], { encoding: "utf8", timeout: 30000 }).trim(); }
function evaluate(expression) { const output = browser("eval", expression); try { return JSON.parse(output); } catch { return output; } }
function check(name, expression) { const outcome = evaluate(`Boolean(${expression})`); results.push({ name, pass: outcome === true }); if (outcome !== true) throw new Error(`${name}: ${JSON.stringify(outcome)}`); }
function click(selector) { evaluate(`(()=>{const target=document.querySelector(${JSON.stringify(selector)});if(target)window.scrollTo(0,target.getBoundingClientRect().top+scrollY-200)})()`); browser("click", selector); }
function fixture(value) { evaluate('document.querySelector(".scenario-lab").open=true'); browser("select", "#scenario-select", value); click('[data-action="fixture"]'); }
function screenshot(name) { browser("screenshot", path.join(directory, name)); }
function waitFor(expression) { browser("wait", "--fn", expression); }
function upload(filename) { browser("upload", "#image-file", path.join(directory, filename)); }
function inspectOverflow(width) {
  const dimensions = evaluate('JSON.stringify({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,width:innerWidth})');
  const parsed = typeof dimensions === "string" ? JSON.parse(dimensions) : dimensions;
  results.push({ name: `Viewport ${width} containment`, pass: parsed.client === parsed.scroll && parsed.width === width, measured: parsed });
  if (parsed.client !== parsed.scroll) throw new Error(`Overflow at ${width}`);
}
function state() { return evaluate('JSON.parse(localStorage.getItem("vc-scene-image-intake-simulation-v1"))'); }

try {
  browser("open", `file://${path.join(root, "scene-image-intake.html")}`);
  browser("set", "viewport", "1440", "900");
  fixture("current");
  const image = evaluate('document.querySelector(".persisted-figure img").src');
  fs.writeFileSync(path.join(directory, "synthetic-portrait.png"), Buffer.from(image.split(",")[1], "base64"));
  for (const [type, extension] of [["image/jpeg", "jpg"], ["image/webp", "webp"]]) {
    const encoded = evaluate(`(()=>{const canvas=document.createElement("canvas");canvas.width=640;canvas.height=800;canvas.getContext("2d").drawImage(document.querySelector(".persisted-figure img"),0,0);return canvas.toDataURL(${JSON.stringify(type)})})()`);
    fs.writeFileSync(path.join(directory, `synthetic-portrait.${extension}`), Buffer.from(encoded.split(",")[1], "base64"));
  }
  const jpeg = fs.readFileSync(path.join(directory, "synthetic-portrait.jpg"));
  const exif = Buffer.from("ffe1002245786966000049492a0008000000010012010300010000000600000000000000", "hex");
  fs.writeFileSync(path.join(directory, "synthetic-oriented.jpg"), Buffer.concat([jpeg.subarray(0,2), exif, jpeg.subarray(2)]));
  const png = Buffer.from(image.split(",")[1], "base64");
  const animationChunk = Buffer.alloc(20); animationChunk.writeUInt32BE(8,0); animationChunk.write("acTL",4); animationChunk.writeUInt32BE(2,8);
  fs.writeFileSync(path.join(directory, "animated.png"), Buffer.concat([png.subarray(0,33),animationChunk,png.subarray(33)]));
  const webpAnimation = Buffer.alloc(30); webpAnimation.write("RIFF",0); webpAnimation.writeUInt32LE(22,4); webpAnimation.write("WEBPVP8X",8); webpAnimation.writeUInt32LE(10,16); webpAnimation[20]=2;
  fs.writeFileSync(path.join(directory, "animated.webp"), webpAnimation);
  const largePng = Buffer.from(png); largePng.writeUInt32BE(16385,16); fs.writeFileSync(path.join(directory, "oversize-dimension.png"),largePng);
  const manyPixels = Buffer.from(png); manyPixels.writeUInt32BE(8000,16); manyPixels.writeUInt32BE(6000,20); fs.writeFileSync(path.join(directory,"oversize-pixels.png"),manyPixels);
  fs.writeFileSync(path.join(directory, "oversize-encoded.png"), Buffer.alloc(20*1048576+1));
  fs.writeFileSync(path.join(directory, "rejected.gif"), Buffer.from("GIF89a"));
  fs.writeFileSync(path.join(directory, "rejected.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  fs.writeFileSync(path.join(directory, "rejected.mp4"), Buffer.from("not a supported image"));
  inspectOverflow(1440);
  check("Desktop workflow persistent", 'document.querySelector("#workflow-menu").open');
  check("Current route-valid continuation is unique", 'document.querySelectorAll(".primary-button:not(:disabled)").length===1');
  check("Picker current approval + canAttach", '!document.querySelector("#image-file").disabled');
  screenshot("desktop-current.png");
  browser("select", "#scene-select", "scene-03");
  check("Source-capture requires linked source, not upload", '!document.querySelector("#image-file") && document.querySelector("#scene-workspace").textContent.includes("source-03")');
  browser("select", "#scene-select", "scene-04");
  check("Approved asset requires exact identity", '!document.querySelector("#image-file") && document.querySelector("#scene-workspace").textContent.includes("asset-local-topology · revision 2")');
  fixture("generated");
  click('[data-action="intent-edit"]');
  click('[data-action="intent-review"]');
  check("Empty intent rejected", 'document.querySelector("#notice").textContent.includes("nonempty")');
  browser("fill", "#brief-input", "An intentional synthetic workstation image.");
  click('[data-action="intent-cancel"]');
  check("Cancel before save leaves graphic unchanged", 'document.querySelector("#scene-workspace").textContent.includes("Generated graphic") && !document.querySelector("#image-file")');
  click('[data-action="intent-edit"]');
  browser("fill", "#brief-input", "A centered synthetic workstation image, with the original timing.");
  click('[data-action="intent-review"]');
  click('[data-action="intent-save"]');
  check("Save intent invalidates bundle approvals", 'document.querySelector("#health").textContent.includes("Stale · review required") && document.querySelector("#image-file").disabled');
  const saved = state();
  results.push({ name: "Saved identity, script and timing preserved", pass: saved.model.scenes[0].id === "scene-01" && saved.model.scenes[0].requirement === "visual-01" && saved.model.scenes[0].script === "script-beat-01" && saved.model.scenes[0].timing === "00:00–00:12" && saved.model.version === 9 && !saved.model.research && !saved.model.script && !saved.model.approval });
  screenshot("desktop-intent-saved.png");
  browser("reload");
  browser("select", "#scene-select", "scene-01");
  check("Explicitly saved intent survives page refresh", 'document.querySelector(".brief-evidence").textContent.includes("centered synthetic workstation") && document.querySelector("#image-file").disabled');
  for (const which of ["research", "script", "storyboard"]) { click(`[data-action="review-${which}"]`); click(`[data-action="approve-${which}"]`); }
  check("Only explicit approval reviews unlock picker", '!document.querySelector("#image-file").disabled');
  upload("synthetic-portrait.png");
  waitFor('document.querySelector("#draft-frame")!==null');
  check("Actual local file creates draft only", 'document.querySelector(".draft-panel") && document.querySelector(".persisted-figure").textContent.includes("not yet attached")');
  click('[data-action="draft-cancel"]');
  check("Picker draft cancel retains saved intent", '!document.querySelector(".draft-panel") && document.querySelector(".brief-evidence").textContent.includes("centered synthetic workstation")');
  fixture("current");
  upload("synthetic-portrait.png"); waitFor('document.querySelector("#draft-frame")!==null');
  check("Portrait Fit is centered contain in stable 16:9", 'getComputedStyle(document.querySelector("#draft-frame img")).objectFit==="contain" && getComputedStyle(document.querySelector("#draft-frame img")).objectPosition==="50% 50%" && Math.abs(document.querySelector("#draft-frame").clientWidth/document.querySelector("#draft-frame").clientHeight-16/9)<0.02');
  evaluate('document.querySelector("#draft-frame").scrollTop=0; window.scrollTo(0,document.querySelector("#draft-frame").getBoundingClientRect().top+scrollY-120)');
  screenshot("desktop-fit.png");
  click('input[name="draft-fit"][value="fill"]');
  check("Fill is centered cover; frame unchanged", 'getComputedStyle(document.querySelector("#draft-frame img")).objectFit==="cover" && Math.abs(document.querySelector("#draft-frame").clientWidth/document.querySelector("#draft-frame").clientHeight-16/9)<0.02');
  evaluate('window.scrollTo(0,document.querySelector("#draft-frame").getBoundingClientRect().top+scrollY-120)');
  screenshot("desktop-fill.png");
  browser("fill", "#rights-input", "Synthetic image owned by prototype author");
  browser("fill", "#attribution-input", "Synthetic validation fixture");
  click('[data-action="attach"]'); waitFor('!document.querySelector(".draft-panel")');
  check("Explicit replace updates saved framing, stales packages", 'document.querySelector(".persisted-figure .image-frame").dataset.fit==="fill" && document.querySelector("#package-state").textContent.includes("stale")');
  const assigned = state();
  results.push({ name: "Original bytes preserved on replace", pass: assigned.model.scenes[1].assignment.url === image && assigned.model.scenes[1].assignment.fit === "fill", bytes: assigned.model.scenes[1].assignment.bytes });
  for (const file of ["rejected.gif", "rejected.svg", "rejected.mp4"]) {
    upload(file); waitFor('document.querySelector("#notice").textContent.includes("Unsupported image")');
    check(`Reject ${file}, preserve prior image`, 'document.querySelector(".persisted-figure img") && document.querySelector("#notice").textContent.includes("static PNG, JPEG or WebP")');
  }
  for (const file of ["synthetic-portrait.jpg","synthetic-portrait.webp","synthetic-oriented.jpg"]) {
    upload(file); waitFor('document.querySelector("#draft-frame")!==null');
    check(`Accept ${file} as unsaved static preview`, 'document.querySelector("#draft-frame img").complete && document.querySelector("#draft-frame img").naturalWidth>0');
    if (file === "synthetic-oriented.jpg") check("EXIF orientation respected by browser preview", 'document.querySelector("#draft-frame img").naturalWidth===800 && document.querySelector("#draft-frame img").naturalHeight===640 && getComputedStyle(document.querySelector("#draft-frame img")).imageOrientation==="from-image"');
    click('[data-action="draft-cancel"]');
  }
  for (const file of ["animated.png","animated.webp"]) {
    upload(file); waitFor('document.querySelector("#notice").textContent.includes("Animated image rejected")');
    check(`Reject ${file} before decode`, '!document.querySelector(".draft-panel") && document.querySelector(".persisted-figure img")');
  }
  for (const file of ["oversize-dimension.png","oversize-pixels.png","oversize-encoded.png"]) {
    upload(file); waitFor('document.querySelector("#notice").textContent.includes("exceeds")');
    check(`Reject limit fixture ${file}`, '!document.querySelector(".draft-panel") && document.querySelector(".persisted-figure img")');
  }
  fixture("stale");
  check("Stale ledger blocks picker", 'document.querySelector("#image-file").disabled');
  click('[data-action="review-open"]');
  check("Carry-forward starts unchecked; changed/new disabled", 'document.querySelectorAll("[data-review-pair]:checked").length===0 && document.querySelectorAll("[data-review-pair]:disabled").length===3');
  click('[data-review-pair="scene-02"]'); click('[data-action="review-save"]');
  check("Explicit unchanged verified selection retained", 'document.querySelector(".persisted-figure img") && !document.querySelector("#image-file").disabled');
  fixture("missing-history"); click('[data-action="review-open"]');
  check("Missing history blocks carry-forward", 'document.querySelector("[data-action=review-save]").disabled && document.querySelectorAll("[data-review-pair]:disabled").length===4');
  click('[data-action="reset-confirm"]'); click('[data-action="reset-save"]');
  check("Reset is explicit and preserves historical bytes", 'JSON.parse(localStorage.getItem("vc-scene-image-intake-simulation-v1")).model.history.length>0 && !document.querySelector(".persisted-figure img")');
  fixture("conflict");
  check("Conflict blocks attachment", 'document.querySelector("#image-file").disabled && document.querySelector(".draft-panel")');
  click('[data-action="refresh"]'); click('[data-action="review-open"]'); click('[data-review-pair="scene-02"]'); click('[data-action="review-save"]');
  check("Refresh then review preserves draft for explicit retry", 'document.querySelector(".draft-panel") && !document.querySelector("[data-action=attach]").disabled');
  fixture("review"); click('[data-action="refresh"]'); click('[data-action="review-save"]');
  check("Stale review guard rejects commit", 'document.querySelector("#notice").textContent.includes("no longer current")');
  fixture("storage"); upload("synthetic-portrait.png"); waitFor('document.querySelector("#draft-frame")!==null'); click('[data-action="attach"]'); waitFor('document.querySelector("#notice").textContent.includes("storage unavailable")');
  check("Storage failure preserves image and retry draft", 'document.querySelector(".persisted-figure img") && document.querySelector(".draft-panel")');
  fixture("decoder"); upload("synthetic-portrait.png"); waitFor('document.querySelector("#notice").textContent.includes("decoder unavailable")');
  check("Decoder failure preserves saved image", 'document.querySelector(".persisted-figure img") && !document.querySelector(".draft-panel")');
  fixture("partial"); click('[data-action="refresh"]');
  check("Partial refresh failure preserves readable evidence", 'document.querySelector(".persisted-figure img") && document.querySelector("#notice").textContent.includes("Refresh failed")');
  for (const value of ["blocked", "denied", "missing", "tampered"]) { fixture(value); check(`${value} prevents choosing image`, 'document.querySelector("#image-file").disabled'); }
  fixture("missing"); click('[data-action="render-check"]'); click('[data-owning-scene="scene-02"]');
  check("Render blocker navigates exact scene", 'document.querySelector("#scene-select").value==="scene-02" && document.activeElement.id==="stage-heading"');
  fixture("pending"); browser("select", "#scene-select", "scene-01"); click('[data-action="late-response"]');
  check("Late scene response ignored without changing selection", 'document.querySelector("#scene-select").value==="scene-01" && document.querySelector("#lab-result").textContent.includes("Obsolete response ignored")');
  fixture("pending"); click('[data-action="switch-project"]'); click('[data-action="late-response"]');
  check("Late project response ignored", 'document.querySelector("#project-name").textContent.includes("Second") && document.querySelector("#lab-result").textContent.includes("Obsolete response ignored")');
  browser("set", "viewport", "390", "844"); fixture("current"); evaluate('document.querySelector("#workflow-menu").open=false;window.scrollTo(0,0)');
  inspectOverflow(390); screenshot("narrow-current.png");
  check("Narrow workflow collapsed", '!document.querySelector("#workflow-menu").open');
  browser("focus", "#workflow-menu summary"); browser("press", "Enter");
  check("Disclosure keyboard Enter opens stages", 'document.querySelector("#workflow-menu").open');
  browser("press", "Enter");
  check("Disclosure keyboard Enter closes stages", '!document.querySelector("#workflow-menu").open');
  click('[data-action="framing"]');
  browser("focus", 'input[name="draft-fit"][value="fit"]'); browser("press", "ArrowRight");
  check("Framing radio keyboard updates Fill", 'document.querySelector("#draft-frame").dataset.fit==="fill"');
  inspectOverflow(390);
  evaluate('window.scrollTo(0,document.querySelector("#draft-frame").getBoundingClientRect().top+scrollY-60)'); screenshot("narrow-fill.png");
  click('input[name="draft-fit"][value="fit"]'); evaluate('window.scrollTo(0,document.querySelector("#draft-frame").getBoundingClientRect().top+scrollY-60)'); screenshot("narrow-fit.png");
  check("Narrow image contained", 'document.querySelector("#draft-frame").getBoundingClientRect().right<=390 && document.querySelector("#draft-frame").getBoundingClientRect().left>=0');
  const targets = evaluate('JSON.stringify([...document.querySelectorAll("button,select,summary,input:not([type=radio]):not([type=checkbox])")].filter(e=>e.getClientRects().length).map(e=>({label:e.textContent||e.id,height:e.getBoundingClientRect().height})).filter(e=>e.height<44))');
  results.push({ name: "Visible button/select/summary/input 44px targets", pass: JSON.parse(targets).length === 0, undersized: JSON.parse(targets) });
  check("Live status present and no audio/video controls", 'document.querySelector("#intake-status").getAttribute("aria-live")==="polite" && document.querySelectorAll("audio,video").length===0');
  check("All seven internal stage IDs preserved", 'JSON.stringify([...document.querySelectorAll("[data-stage-id]")].map(e=>e.dataset.stageId))===JSON.stringify(["sources","research_brief","script","storyboard","narration_subtitles","render","outputs"])');
  fixture("generated"); click('[data-action="intent-edit"]'); browser("fill", "#brief-input", "Narrow-screen reviewed image intent."); click('[data-action="intent-review"]');
  inspectOverflow(390); screenshot("narrow-intent-review.png"); click('[data-action="intent-save"]');
  check("Narrow save keeps picker blocked and approvals stale", 'document.querySelector("#image-file").disabled && document.querySelector("#health").textContent.includes("Stale · review required")');
  fixture("stale"); click('[data-action="review-open"]'); inspectOverflow(390); screenshot("narrow-assignment-review.png");
  click('[data-review-pair="scene-02"]'); click('[data-action="review-save"]');
  check("Narrow reviewed carry-forward enables picker", '!document.querySelector("#image-file").disabled && document.querySelector(".persisted-figure img")');
  for (const width of [360,430,600,768,820,1024,1366,1920]) { browser("set","viewport",String(width),"900"); fixture("current"); inspectOverflow(width); }
  browser("set","viewport","1440","900"); fixture("current"); evaluate('window.scrollTo(0,0)'); screenshot("desktop-current.png");
  const errors = browser("errors"); results.push({ name: "Browser runtime errors", pass: !errors || errors.includes("No errors"), output: errors });
} catch (error) { results.push({ name: "Run completion", pass: false, error: error.message }); process.exitCode = 1; }
finally {
  fs.writeFileSync(path.join(directory, "checks.json"), JSON.stringify({ runAt: new Date().toISOString(), browser: "agent-browser", results }, null, 2));
  console.log(JSON.stringify(results, null, 2));
  const oversizedFixture = path.join(directory,"oversize-encoded.png");
  if (fs.existsSync(oversizedFixture)) fs.unlinkSync(oversizedFixture);
}
