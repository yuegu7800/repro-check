import { test } from "node:test";
import assert from "node:assert/strict";
import { auditSources, MAX_SOURCE } from "../check.js";
import { sample } from "../sample.js";
import { localRouter } from "../local-router.js";

test("the Iris example has four checks with evidence and a versions gap", () => {
  const checks = auditSources(sample.methods, sample.readme);
  assert.deepEqual(checks.filter((check) => !check.citations.length).map((check) => check.id), ["environment"]);
  const split = checks.find((check) => check.id === "split");
  assert.deepEqual(split.citations[0], { source: "Methods", line: 2, quote: sample.methods.split("\n")[1] });
});

test("a pinned dependency after a blank CRLF line retains its source number", () => {
  const checks = auditSources("", "# Setup\r\n\r\nscikit-learn==1.7.2");
  const { citations } = checks.find((check) => check.id === "environment");
  assert.deepEqual(citations, [{ source: "README", line: 3, quote: "scikit-learn==1.7.2" }]);
});

test("placeholder statements do not count as evidence", () => {
  const checks = auditSources("No dataset is specified.\nMacro F1 is not reported.", "TODO: Python 3.12");
  assert.ok(checks.every((check) => !check.citations.length));
});

test("sources above the size limit are rejected", () => {
  assert.throws(() => auditSources("x".repeat(MAX_SOURCE + 1), ""), /30,000 characters/);
});

test("the local reviewer grounds its summary in the site's read action", async () => {
  const tools = [{ function: { name: "website_read_checklist" } }];
  const start = await localRouter.chat({ messages: [], tools });
  assert.equal(start.toolCalls[0].function.name, "website_read_checklist");
  const content = JSON.stringify({ status: "succeeded", result: { ready: true, checks: [
    { label: "Software versions", ask: "Pin Python.", locations: [] },
    { label: "Dataset", ask: "Name the dataset.", locations: ["Methods L1"] },
  ] } });
  const result = await localRouter.chat({ messages: [{ role: "tool", content }], tools });
  assert.match(result.content, /Software versions — Pin Python/);
  assert.match(result.content, /Dataset · Methods L1/);
});
