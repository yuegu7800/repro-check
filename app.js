import { auditSources, compareSeeds } from "./check.js";
import { sample } from "./sample.js";
import { review } from "./state.js";
import { localRouter } from "./local-router.js";
import { Engine } from "./runtime/engine.js";

const get = (selector) => document.querySelector(selector);
const form = get("#sources");
const methods = get("#methods");
const readme = get("#readme");
const rows = get("#rows");
const summary = get("#summary");
const seedNotice = get("#seed-notice");
const agentSummary = get("#agent-summary");
const exportButton = get("#export");
const agentButton = get("#ask");
const options = { originUrl: new URL("./", import.meta.url).href };
let localEngine;
let revision = 0;
let reviewing = false;

const exampleChecks = auditSources(sample.methods, sample.readme);
const exampleGaps = exampleChecks.filter(({ citations }) => !citations.length);
get("#sample-count").textContent = (exampleChecks.length - exampleGaps.length) + "/" + exampleChecks.length;
get("#sample-gap").textContent = exampleGaps.length
  ? "Missing · " + exampleGaps.map(({ label }) => label).join(", ")
  : "All checks have evidence";

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function showSources(source, line) {
  const text = source === "Methods" ? methods : readme;
  const parts = text.value.split("\n");
  const start = parts.slice(0, line - 1).reduce((offset, piece) => offset + piece.length + 1, 0);
  text.focus();
  text.setSelectionRange(start, start + (parts[line - 1]?.length ?? 0));
}

function renderSeedNotice(mismatch) {
  seedNotice.replaceChildren();
  if (!mismatch) return;
  seedNotice.append(element("p", mismatch.message));
  for (const { source, line, value } of mismatch.references) {
    const button = element("button", source + " L" + line + " · seed " + value, "text-button");
    button.type = "button";
    button.addEventListener("click", () => showSources(source, line));
    seedNotice.append(button);
  }
}

function render(checks) {
  const fragment = document.createDocumentFragment();
  const missing = checks.filter(({ citations }) => citations.length === 0);
  const found = checks.filter(({ citations }) => citations.length > 0);
  for (const { label, citations, ask } of [...missing, ...found]) {
    const item = element("li", "", "finding");
    const header = element("div", "", "finding-head");
    header.append(element("h3", label),
      element("span", citations.length ? "Evidence found" : "Needs evidence",
        citations.length ? "flag flag-found" : "flag flag-missing"));
    item.append(header);
    if (!citations.length) item.append(element("p", ask, "note"));
    for (const {source, line, quote} of citations) {
      const details = element("details", "", "citation");
      details.append(element("summary", source + " · line " + line));
      const evidence = element("blockquote", quote);
      const locate = element("button", "Show line in source", "text-button");
      locate.type = "button";
      locate.addEventListener("click", () => showSources(source, line));
      details.append(evidence, locate);
      item.append(details);
    }
    fragment.append(item);
  }
  rows.replaceChildren(fragment);
}

function clearReport() {
  revision++;
  review.checks = null;
  review.seedMismatch = null;
  seedNotice.replaceChildren();
  summary.textContent = "Run a check to see what your sources document.";
  rows.replaceChildren();
  agentSummary.textContent = "";
  exportButton.disabled = true;
  agentButton.disabled = true;
}

form.addEventListener("input", clearReport);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearReport();
  if (!methods.value.trim() && !readme.value.trim()) {
    summary.textContent = "Paste at least one source to run a check.";
    methods.focus();
    return;
  }
  try {
    review.checks = auditSources(methods.value, readme.value);
    review.seedMismatch = compareSeeds(methods.value, readme.value);
    const found = review.checks.filter(({citations}) => citations.length).length;
    summary.textContent = found + " of 5 checks have candidate evidence.";
    renderSeedNotice(review.seedMismatch);
    render(review.checks);
    exportButton.disabled = false;
    agentButton.disabled = reviewing;
  } catch (error) {
    summary.textContent = error.message;
  }
});

function loadSample(seed) {
  methods.value = sample.methods;
  readme.value = sample.readme;
  if (seed !== undefined) {
    readme.value = sample.readme.replace("--seed 42", "--seed " + seed) + "\nscikit-learn==1.7.2";
  }
  form.requestSubmit();
}

document.querySelectorAll("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    loadSample();
    get("#report").focus();
  });
});

agentButton.addEventListener("click", async () => {
  const current = revision;
  reviewing = true;
  agentButton.disabled = true;
  agentSummary.textContent = "Reviewing the checklist…";
  try {
    if (!localEngine) {
      const engine = new Engine(options);
      await engine.loadTop();
      engine.top.llm = localRouter;
      localEngine = engine;
    }
    localEngine.resetHistory();
    const text = await localEngine.run("Do the seeds differ, and which items need evidence?");
    if (current === revision) agentSummary.textContent = text;
  } catch (error) {
    console.error(error);
    if (current === revision) agentSummary.textContent = "The agent could not read the checklist. Run the review again.";
  } finally {
    reviewing = false;
    agentButton.disabled = !review.checks;
  }
});

exportButton.addEventListener("click", () => {
  if (!review.checks) return;
  const report = {
    format: "repro-check/v1",
    description: "Candidate evidence from pasted sources. Verify the citations before treating a check as reproducible.",
    checks: review.checks,
    seedMismatch: review.seedMismatch,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2) + "\n"], { type: "application/json" }));
  const link = element("a");
  link.href = url;
  link.download = "repro-check.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const params = new URLSearchParams(location.search);
if (params.get("example") === "iris") loadSample();
if (params.get("example") === "seeds") {
  const seed = params.get("seed");
  loadSample(/^\d{1,2}$/.test(seed) ? Number(seed) : 75);
}
