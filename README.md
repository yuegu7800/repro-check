# Repro Check

A browser workspace for checking whether a paper's methods and repository README provide candidate evidence for the dataset, software versions, run command, evaluation split, and evaluation metric.

1. Load the Iris example or paste one or both sources.
2. Run the checklist. Expand a citation and choose **Show line in source** to highlight it.
3. Ask the review agent to summarize the report, or download it as JSON.

The sample is illustrative text written for this project. It uses the public [UCI Iris dataset](https://doi.org/10.24432/C56C76) and intentionally omits software versions. The displayed command is part of the sample text.

## Random seed comparison

The [Iris experiment](https://yuegu7800.github.io/repro-check/#experiment) replays 100 recorded splits. Use the link below the slider to open a pinned example in a fresh tab. [Seeds 42 and 75](https://yuegu7800.github.io/repro-check/?example=seeds&seed=75#workspace) yield identical macro F1 with just one common test record. Run `uv run --python 3.12 --with scikit-learn==1.7.2 python iris.py` to regenerate the data.

The checklist compares explicit integer seeds when it finds one distinct value in each source. A difference prompts review because separate steps can use separate seeds. The JSON report includes `seedMismatch` with the values and line references, or null when no difference is flagged.

## Local use

Run `python -m http.server 8768` and open `http://127.0.0.1:8768/`. Run `node --test` for the automated tests. No package installation or API credentials are required.

## Open Agentic Web

- `agent-manifest.json` publishes the network name, entry agent and website action.
- `repro.network.json` defines a front agent and an evidence reviewer.
- `runtime/` bundles the organizers' browser runtime, from `cognizant-ai-labs/agentic-web` commit `e648b7ec701aa0150bdbca7f5029135aa7d876b5`. See its README and Apache license.
- `local-router.js` supplies deterministic, in-browser tool selection and summarization for this specific graph. The reviewer calls `website_read_checklist` and receives labels, evidence locations and suggested follow-ups. Source text and report state stay in the browser.
- `check.js` searches lines for candidate evidence. Human review is needed to assess sufficiency, ambiguity, and whether commands actually reproduce the result. The release demonstrates the local agent graph and website action. Cross-site execution is outside the demonstrated scope.

Geist and Geist Mono are bundled with their SIL Open Font License notices in `assets/`. Developed with OpenAI Codex assistance.
