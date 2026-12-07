# Repro Check

## Tagline

Turn a paper's methods and README into a cited checklist for reproducing the experiment.

## Project description

A paper can name a dataset while the repository explains how to run the experiment. Repro Check puts both sources beside the evidence report. It looks for five details: dataset, software versions, run command, evaluation split, and evaluation metric. Candidate evidence links back to a specific line. Gaps suggest what to ask the authors for, and the report can be downloaded as JSON.

The published Neuro SAN graph is loaded by the competition's reference browser runtime. A front agent delegates to an evidence reviewer, which reads the current report through a registered website action. The tool reports locations from the live checklist. A deterministic browser router runs this workflow without a model key, and the input stays on the device. The check identifies candidate evidence for human review.

- [Working website](https://yuegu7800.github.io/repro-check/)
- [Published agent manifest](https://yuegu7800.github.io/repro-check/agent-manifest.json)
- [Published agent network](https://yuegu7800.github.io/repro-check/repro.network.json)
- [Public source](https://github.com/yuegu7800/repro-check)

## Entrant narration and recording plan

**0:00–0:12** — “When I try to rerun a paper, I have to piece the instructions together from its methods and repository. Repro Check puts the evidence in one place.”

**0:12–0:35** — Open the Iris example and show the reported gap. “This example has the dataset, command, evaluation split and metric. The README mentions software names but gives no pinned versions.” Open the evaluation-split citation and select **Show line in source**.

**0:35–0:55** — Select **Ask the review agent**. “The front agent delegates the question to the reviewer. The reviewer calls a website action to read the live checklist and returns the evidence locations. The router runs locally.”

**0:55–1:15** — Append `scikit-learn==1.7.2` to the illustrative README, run the checklist, expand its versions citation and select **Download JSON**. “The updated result cites the line I just added. I can export the checklist for a lab handoff.”

**1:15–1:27** — Open the agent manifest using the navigation. “The manifest and network are available as public JSON. The site runs on GitHub Pages and the entire demo works without a paid service.”

## Before final submission

- Add an English public YouTube demo under two minutes with the entrant explaining the project.
- Attach a screenshot of the website. Confirm the project's origin, ownership, and the OpenAI Codex development assistance in the entry.
- Review the binding rules and submit from the entrant's Devpost account by January 12, 2027, 00:00 China Standard Time.

[Official rules](https://cognizant-agenticweb.devpost.com/rules)
