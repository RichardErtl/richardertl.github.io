---
title: "Three Fast Reviewers or One Careful One?"
description: "A baseline experiment on 50 code changes with a known defect: against one high-effort AI reviewer, three low-effort reviewers that split the checklist saved a median 72% of reviewer time and found fewer of the defects."
type: "case-study"
tags:
  - Agentic Engineering
  - Code Review
  - Evaluation
  - Multi-Agent Systems
draft: false
publishedAt: 2026-12-01
order: 4
---

> **TL;DR:** On **50 code changes with a known defect**, I compared one high-effort AI reviewer with three low-effort reviewers that split the same 17-point checklist. The split team saved a median **72% of reviewer time** (judging the findings not included) and found the defect in **23 of 50** cases; the single reviewer found it in **31 and 32** in two runs. A control team of three that kept the full checklist found 27 and handed over about 1.8 times as many findings as the single reviewer. No lineup won on time, hit rate and review load at once. I ran the plainest version first, as a baseline for what roles and guidance can add later.

I build **SystemPrinter**, an Agentic Software Engineering Production System in which AI agents write code and other AI agents review it before anything lands. Much of that work already runs in parallel, often with eight or more sessions at the same time, and single sessions can still run long. With the processes now fairly traceable, I keep asking the same two questions of every step: where does the time go, and where do the tokens go?

Behind all of this sits the most valuable resource in the system: the time I have to put in myself. I don't want to avoid work, only work that is avoidable, and never at the price of quality.

Review was the place to start. It is one of the slowest steps in the loop, it follows nearly every build, and it is easy to compare and to watch. Time saved there is worth a lot.

Informal trials had pointed the way: bare reviewers that were only told to start the review, agent roles from the internet, and my own reviewer card (the instruction file a reviewer works from), on 5 to 15 cases. That is too little to publish, but the tendency was clear: a reviewer at low reasoning effort is much faster and cheaper per run.

So the idea was to replace one slow, careful reviewer with several fast ones that share the checklist and run in parallel. My reason for splitting was focus. When a session has one goal and I keep loading more onto it, my impression is that the goal blurs; a reviewer with a short list might work that list better than a reviewer with the whole one.

I knew the split team would be faster. I did not know whether it would still find the defects; I hoped so. Cost I expected to come out about even.

## Why a baseline first

That idea is several assumptions tied together: low effort, more reviewers, a divided checklist, and eventually roles and guidance for each reviewer. Had I tested the finished version and seen it work, I would not have known which part did the work.

So this experiment is the baseline: the plainest form of the idea, with no specialized roles and no working guidance beyond a shared frame. Whatever a later version adds can then be measured against it.

## What I compared

Every case is one code change that contains one known defect: 6 from public projects and 44 from two private codebases (41 from the first, 3 from the second). Every reviewer was the same model, gpt-6.1-sol, run through the Codex CLI. A review checks 17 criteria.

| Lineup | Reviewers | Reasoning effort | Criteria per reviewer |
| --- | --- | --- | --- |
| Single reviewer (run twice) | 1 | high | all 17 |
| Split team | 3 | low | 5 / 7 / 5, each criterion held once |
| Full-list team | 3 | low | all 17 each |

The single reviewer ran twice, and each run is scored on its own, which shows how much the same lineup moves between runs.

The split team differs from the single reviewer in three ways at once: reviewer count, effort, and the split itself. That is why I added the full-list team as a control: same size, same effort, nothing divided. It helps to separate what low effort and team size cost from what the split costs. One difference stays mixed into that comparison: in the full-list team three reviewers look at every criterion, in the split team one does.

Every reviewer in these three lineups received the same general review card: review one diff, read-only, fix nothing, check exactly the listed criteria. Beyond that frame, no reviewer had a specialized role, a focus sentence, or working guidance. The three split-team cards differ from the general card only in the header line and the criteria block.

The three reviewers of a team started together, so team time is measured, not simulated from separate runs. A team's result is the sum of its members' findings; no merge step ran. A case counts as found when a finding names both the mechanism of the known defect and what triggers it.

All 50 cases stay in one table. Before I read the pooled study figures, three model families checked them independently.

## What came out

| | Single, run 1 | Single, run 2 | Split team | Full-list team |
| --- | --- | --- | --- | --- |
| Known defect found (of 50) | 31 | 32 | 23 | 27 |
| Mean reviewer time per case | 177 s | 180 s | 47 s | 61 s |
| Findings handed over | 146 | 141 | 160 | 265 |
| False alarms | 6 | 5 | 11 | 24 |
| List-price cost, all 50 cases (USD, est.) | 14.75 | 14.66 | 15.49 | 18.10 |

![Three small bar charts compare the single reviewer (two runs), the split team and the full-list team on 50 code changes with a known defect. Known defects found of 50: 31, 32, 23, 27. Mean reviewer time per case: 177, 180, 47 and 61 seconds. Findings handed over, unmerged: 146, 141, 160, 265, of which false alarms: 6, 5, 11, 24.](/images/articles/review-lineups-tradeoff-portrait.svg)

*The same figures as the table: the split team is the fastest and finds the fewest known defects; the full-list team hands over the most findings.*

**Hit rate.** The split team found the defect in 17 percentage points fewer cases than the mean of the two single-reviewer runs (90% interval: 7 to 27 points fewer). The full-list team sat in between, 9 points below the single reviewer (0 to 18). The two single-reviewer runs differed from each other by 2 points.

In 20 of the 50 cases all four columns of the results table found the defect, in 14 none did, and in 16 they differed. The 6 public cases are not among those 16: every lineup found the same 2.

**Time.** Measured case by case, the split team saved a median 72% of the single reviewer's time, and the full-list team 64%. Both teams were faster in all 50 cases.

**Review load.** Someone has to read what the reviewers hand over, and a faster review only helps me if sorting its findings does not use up the gain. The split team produced about as many findings as the single reviewer, with roughly twice the false alarms. The full-list team handed over about 1.8 times the findings of one single-reviewer run, and 24 false alarms against 5 or 6.

That is the result: a trade-off with three sides. The split team is the fastest and misses the most. The full-list team recovers part of the hit rate and pays for it in findings a human or another agent must sort. The single reviewer finds the most, hands over the cleanest list, and needs almost four times the reviewer time of the split team.

## Where the split team lost

Counting case by case, at least one of the two single-reviewer runs found 13 defects that the split team missed (10 in run 1, 11 in run 2); the split team found 2 that neither run found.

The 13 losses are not spread across the checklist. In 12 of them, every hit by the single reviewer and by the full-list team was filed under a correctness criterion, and in the split team all of those criteria belong to one reviewer. The remaining loss was filed under a security criterion. Both cases the split team gained came from that same one reviewer.

That shows where the hits were filed. It does not show why they were missed: the full-list team, with three reviewers on those same criteria, also missed 8 of the 13.

The comparison with the control keeps this honest. Against the full-list team, the split team is 8 points behind (0 to 16), from 5 cases only the full-list team found and 1 only the split team found. Three of those five come from the second private codebase. And three low-effort reviewers who each keep the whole checklist already sit 9 points below the single reviewer. So the split alone does not explain the gap: part of it is already there with low effort and the full checklist.

The focus advantage I was hoping for did not show here.

## Fewer tokens, about the same cost

Cost came out roughly where I expected it: 15.49 against 14.70 USD at estimated list price for all 50 cases, 5.3% more for the split team than for the mean of the two single-reviewer runs.

The token counts tell a different story. The split team used 21.6% fewer input tokens and 44.6% fewer output tokens. What changed alongside it is caching: the cached share of input fell from 87.0% for the single reviewer to 77.2% for the split team, and 79.7% for the full-list team. Fewer tokens did not mean lower cost.

## What I take from it

For now, the single high-effort reviewer stays at my review gate. Quality comes first, and I do not accept losing it for speed.

The time saving is valuable enough to keep going. The split team was the plainest version of it: the general card with a shorter list, and beyond the shared frame nothing that tells a reviewer how to work its part. A follow-up test is planned on top of this baseline, with reviewer cards that carry roles and task guidance. Its question: **can a team of fast reviewers with targeted guidance and roles reach the hit rate of the single high-effort reviewer and keep a relevant time advantage?**

I have a first look at that. For the 26 newest private cases I report two further low-effort teams of three, in which each reviewer kept all 17 criteria: one whose card adds a review-guidance section, and one that adds a named team role with ownership on top. On those 26 cases:

| Lineup | Known defect found (of 26) |
| --- | --- |
| Guidance team | 18 |
| Role team | 16 |
| Full-list team | 15 |
| Split team | 14 |
| Single reviewer, run 1 and run 2 | 17 and 19 |

This is a description and an outlook, without significance tests.

Two things I would pass on. Test the baseline first: when an idea is several assumptions tied together, a good result from the finished version does not tell you where the effect came from. And a team of fast, low-effort reviewers does buy reviewer time; that part is measured here. Keeping the hit rate while it does is the open task, and how to do that has to be found out.

## Evidence note

<details>
<summary>Scope, scoring, limits and checks behind the figures</summary>

**Scope and date.** All study figures as of November 27, 2026, from runs in November 2026; the session count in the introduction runs to December 1, 2026. They come from one owner-operated system, one reviewer model, and 50 cases. The model actually served behind the model name on a given run day cannot be observed. The 868 valid reviewer runs are 568 in the three core lineups (400 behind the figures above, 168 from further measurements of 21 cases, used as a stability check) and 300 in the two added lineups. The earlier informal trials mentioned in the introduction are not part of this study.

**Scoring.** A case counts as found only when a finding names both the mechanism of the known defect and its trigger. No merge step ran: a team's result is the sum of its members' findings, and its findings are counted unmerged.

**Cases.** 6 public cases; 44 from two private codebases (41 from the first, 3 from the second) that are not public, so an outside rerun would need access. The lineups do not differ on the 6 public cases.

**Pooling.** The 50 cases were measured in five rounds. Each case contributes all four core columns from the same round, so every comparison is made within a case. The original run plans reported each group on its own; pooling all 50 into one table was decided afterward. On the 26 newest private cases alone, the picture is the same: found 17 · 19 · 14 · 15, the split team 15.4 points below the single-reviewer mean (1.9 to 28.9), median reviewer time saved 72% and 73%. The gap between split team and full-list team is small there: 3.8 points, from 1 case against 2.

**Robustness.** The split team found none of the 3 cases from the second private codebase; the other three columns found all 3. Without them, the split team is 11.7 points below the single-reviewer mean (2.1 to 21.3), and 2.1 points below the full-list team (1 case against 2); the full-list team is then 9.6 points below the single-reviewer mean, so most of the distance is already there without the split. Case-by-case sign tests of the split team against each single-reviewer run give p = 0.039 and 0.022 on all 50 cases, and 0.18 and 0.11 without those 3.

**Intervals.** Differences in hit rate are paired within cases; intervals are 90% percentile intervals from a bootstrap over cases with 10,000 resamples.

**Time.** Reviewer time is the measured wall-clock time of the review itself; the three reviewers of a team started together. It does not include judging the findings afterward. With the judging of the findings added, as a derived estimate under two serial counting rules and for the 26 newest private cases only, the split team saved 45% to 52% and the full-list team 19% to 27% in the median case, against each single-reviewer run. The elapsed time to a verified verdict cannot be computed from these runs. My own time spent on the findings was not measured. None of this is a claim about the whole development process.

**Findings and false alarms.** Findings were labeled by model judges; labels still open after that were decided by me. In the largest measurement round, 243 of 245 known-defect findings carry the unanimous verdict of two judges from different model families; the other 2 were judged with a third family.

**Comparability.** The five rounds differed in a few named conditions, among them the judge code version, the order of the runs, and judging that ran beside reviewer runs. Every case contributes its four core columns from one round, so each comparison is made within a round; the judge-side differences move no found count. Leaving out the reviewer runs that had judging beside them changes the pooled mean reviewer times by at most 3.5 seconds. Third-family judge attempts that failed and were decided by me could lower the false alarms of the four core columns by at most 1 · 2 · 1 · 0. Two further conditions could not be verified: other load on the run machine inside a case, and the account used in the first round. Some raw run records are kept outside the repository: reviewer and judge records of one repeat round, and 22 run files of four rerun cases in the largest round.

**Cost.** USD figures are estimates at the standard list-price tier of the model. At the long-context tier they would be 27.72 · 27.59 · 30.00 · 34.79.

**Added lineups.** I designed the guidance team and the role team after I had seen core results. They ran on all 50 cases. On 21 of the other 24 cases their runs took place two to four days after the core runs, and I decided to report both teams on the 26 newest private cases only, descriptively and without significance tests. There they handed over 201 and 190 findings, more findings than any core lineup on those cases, with 17 and 18 false alarms; the full-list team had 20. Against the full-list team, the hit rate of the guidance team is 11.5 points higher (90% interval 3.8 to 23.1; 3 cases gained, none lost) and that of the role team 3.8 points higher (7.7 lower to 15.4 higher; 2 gained, 1 lost).

**Parallel sessions.** In the 30 days to December 1, 2026, eight or more sessions were live at the same time on 14 days and ten or more on 9, with a peak of 13. Counted from my own session telemetry across the system's devices, main sessions only, subagents excluded. A session counts as live as long as no gap between its recorded events exceeds 60 minutes. The count includes sessions that run without me at the keyboard.

**Checks.** The found, time, findings and cost figures come from two scripts over the scored run records; the time-with-judging ranges come from a separate tally, and the token percentages are derived from the scripts' token counts. Three model families (Codex, Gemini and Claude) checked the figure base independently before this text was written, and then this text.

</details>
