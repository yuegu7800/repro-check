import { test } from "node:test";
import assert from "node:assert/strict";
import { auditSources, compareSeeds, MAX_SOURCE } from "../check.js";
import { runs } from "../iris-runs.js";
import { sample } from "../sample.js";
import { localRouter } from "../local-router.js";

test("a complete checklist can still have a seed mismatch with two source locations", () => {
  const readme = sample.readme.replace("--seed 42", "--seed=75") + "\nscikit-learn==1.7.2";
  assert.ok(auditSources(sample.methods, readme).every(check => check.citations.length));
  assert.deepEqual(compareSeeds(sample.methods, readme).references, [
    { source: "Methods", line: 2, value: 42 },
    { source: "README", line: 4, value: 75 },
  ]);
  assert.equal(compareSeeds("random seed was 42", "\r\ntrain_test_split(X, random_state=7)").references[1].line, 2);
});

test("equal, absent, ambiguous and placeholder seed values do not trigger a mismatch", () => {
  for (const readme of [sample.readme, "", "seed 7, 42", "seed 7\nseed 42", "TODO: seed 7", "seed 7.5"]) {
    assert.equal(compareSeeds(sample.methods, readme), null);
  }
});

test("Iris runs have valid test sets and reproduce the same-score example", () => {
  assert.equal(runs.length, 100);
  for (const { ids, f1 } of runs) {
    assert.equal(ids.length, 30);
    assert.equal(new Set(ids).size, 30);
    assert.ok(ids.every(id => Number.isInteger(id) && id >= 0 && id < 150));
    assert.ok(f1 >= 0 && f1 <= 1);
  }
  assert.equal(runs[42].f1, runs[75].f1);
  assert.deepEqual(runs[42].ids.filter(id => runs[75].ids.includes(id)), [77]);
});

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

test("model thresholds, initialization seeds and setup commands do not fill unrelated checks", () => {
  const checks = auditSources("if accuracy >= 0.95:\nInitialize with random seed 42.", "python -m pip install scikit-learn");
  assert.deepEqual(checks.filter(({ citations }) => citations.length).map(({ id }) => id), ["metric"]);
});

test("a held-out set, R², and a dependency pin retain the original line numbers", () => {
  const checks = auditSources("We evaluated R² on the held-out test set.", "# requirements.txt\njoblib==1.4.2");
  for (const id of ["split", "metric"]) {
    assert.equal(checks.find((check) => check.id === id).citations[0].line, 1);
  }
  assert.equal(checks.find(({ id }) => id === "environment").citations[0].line, 2);
});

test("an unwrapped methods paragraph can cite a version beyond the first 600 characters", () => {
  const paragraph = "We checked the inputs. ".repeat(30) + "We used Python 3.12.";
  const versions = auditSources("\n" + paragraph, "").find(({ id }) => id === "environment");
  assert.deepEqual(versions.citations, [{ source: "Methods", line: 2, quote: paragraph }]);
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
