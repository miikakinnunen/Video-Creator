export async function runInspection(input, hooks) {
  hooks.progress(["numeric-binding-cpu"]);
  if (input.configuration === "cpu") {
    for (;;) { JSON.stringify({ binding: Array(100).fill("numeric-authority") }); }
  }
  if (input.configuration === "unexpected") throw new Error("/private/worker secret");
  const tool = await hooks.checkTool("ffmpeg");
  return { status: "blocked", requiredAssetIds: [], subtitleArtifactRefs: [], warnings: [],
    tools: [tool.availability], blockingIssues: [tool.issue].filter(Boolean) };
}
