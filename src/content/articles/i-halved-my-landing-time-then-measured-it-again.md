---
title: "I halved my landing time, then measured it again"
description: "Where measurable (about a third of SystemPrinter's requests), median landing time fell from 592 to 269 s. Full runs slowed per test."
type: case-study
tags: ["continuous-integration", "merge-queue", "test-selection", "measurement", "ai-coding-agents"]
draft: false
publishedAt: 2026-12-04
order: 5
---

> **TL;DR:** After three changes to how SystemPrinter lands code, the median landing time fell from **592 to 269 seconds** for about a third of landing requests, where it is computable. My earlier reconstruction of 61 of 71 reported completions, mostly after the changes, showed what I now read as the remainder: a test gate taking a median of **about 57%** of a landing's time. Meanwhile full test runs got **about 29% slower per test**. That is where phase 2 starts.

In a reconstruction of 61 of 71 reported completions in SystemPrinter, mostly after three changes to the landing path, the test gate took a median of about 57% of a landing's time. That number was meant to decide what I optimise next. Before acting on it, I measured again against the weeks before the changes. I now read the 57% as what was left after landing time, where computable, had fallen by more than half.

Landing means integrating a change into the shared branch. The system is **SystemPrinter**, an Agentic Software Engineering Production System in which AI coding agents write and land code changes. A landing starts as a request; in the path I measure, a poller picks it up, it waits for a lock, runs the test gate, pushes and records a status.

## Phase 1: three changes, 22 to 30 November

On 22 November I added a queue rule: pre-checks wait behind real landings. Since 28 November, 04:16 CET, the landing runs a selected subset of the tests. On 30 November the poller picked up landings faster; that change went live in the evening.

Afterwards I compared the landing path from 10 November to 3 December in four periods, cut at the three changes.

## Measuring 61 landings: the gate takes more than half

Between 28 November and the evening of 3 December the poller picked up 103 landing attempts. Of these, 71 were reported as completed landings, 27 aborted, two were successful pre-checks, left out, and three have no recorded status. For 61 of the 71, the records allow a split into steps; in those, the gate accounted for a median of about 57% of each landing's time, and it was the largest step in 49 of the 61.

Gate records do not say which landing they served, so I assigned gate runs by time. Eight of the ten I could not split had found their change already on the shared branch and pushed nothing.

This was my second measurement, and it overturned the conclusion of the first. On 30 November I had taken seven landings I selected: successful, with a selected gate, no queue wait and a quick start from lock to gate. Their median per-landing gate share was 39%, and I concluded that most landing time sat outside the gate. The 39% was right for those seven. My conclusion was wrong: I had measured too early, on too few, hand-picked landings. The broader sample changed it. The third measurement, against the weeks before the changes, then changed how I read the second; each corrected the one before.

## Before and after

For requests with a computable landing time, the median rose in the week with the most queueing; from the first period to the last it fell by more than half.

![Bar chart of median landing time by period, landing requests with a landing time only. 10 to 21 November: 592 seconds, n 144. 22 to 28 November: 771 seconds, n 83. 28 to 30 November: median not reported, n 12. 30 November to 3 December: 269 seconds, n 52.](/images/articles/landing-time-by-period.svg)
*Landing requests without pre-checks; landing time runs from ticket created to landed; n counts requests with a landing time, 291 of 797 over the whole window, about a third.*

The median wait in the queue moved the same way: 45 seconds in the first period, 340 in the week of 22 to 28 November and 30 in the last, over 428, 194 and 121 queue rows. From the first to the last period the 90th percentile of landing time fell from 1,527 to 919 seconds. Landing time exists only for completed landings that went through the poller and reached the push stage: 291 of 797 landing requests, about a third. Of the other 506, 346 have no matching poller attempt, 114 were aborted, 41 found their change already on the shared branch and finished without their own push, and five have no recorded status.

The data cannot split the drop between the three changes: they and the load overlap in time, and this is a time series, not a controlled experiment.

## The drop holds without queue wait

The drop also appears in landings with under five seconds of logged wait for the lock and no overlapping complete landing attempt in the poller's records: they took a median 494 seconds before 22 November and 207 seconds from 28 November on, n 73 and 39 of the landings with a computable time. The filter cannot see requests without a poller attempt, so it does not prove that a landing ran alone. In that group, the linked gate runs took a median 410 seconds before and 110 seconds after, n 74 and 42; most were linked by time, the rest by commit. These are medians over different landings; I do not subtract them.

Subset runs became the norm: before 22 November none of 262 landing requests with a gate, pre-checks included, used a selected subset; from the evening of 30 November about three in four did, 76 of 102; the rest ran the full suite.

The no-queue group also took longer in the week of 22 to 28 November, 592 versus 494 seconds, n 32 and 73, with the gate at 515 versus 410, n 33 and 74. Its cause was outside the scope of this measurement; it is one of the open questions below. Only 12 landings after 28 November waited behind another landing and have a computable time; too few for a conclusion, so I draw none.

## What got slower: full runs

I measure the speed of full runs in seconds per 1,000 tests: for each full gate run, its wall time divided by the number of tests it ran, passed plus failed, times 1,000; then the median of those values per period. By that measure, full runs got slower per test, by about 29% from the first period to the last.

![Bar chart of full test runs by period, median seconds per 1,000 tests, lower is better. 10 to 21 November: 34.0, n 338. 22 to 28 November: 35.1, n 225. 28 to 30 November: 39.4, n 5, too few to quote alone. 30 November to 3 December: 43.8, n 30. Plus 29 percent from the first period to the last.](/images/articles/full-runs-per-1000-tests.svg)
*Full gate runs only; n counts full test runs in the period.*

In absolute terms the median full run went from 440 to 735 seconds, a figure that also depends on the size of the suite. The cause of the per-test rise was outside the scope of this landing measurement; finding it is where phase 2 starts.

From 28 November to 3 December, full-suite gates had a median of 730 seconds, selected subsets 149 seconds. These are scope groups with different workloads, not a controlled speed-up. That window differs from the four periods. In it, full runs were a quarter of the gate runs but took half of the summed gate time.

![Two bars for 146 gate runs from 28 November to 3 December, pre-checks included. Full runs are 25.3 percent of the runs and take 49.5 percent of the summed gate time.](/images/articles/full-runs-share.svg)
*Window 28 Nov – 3 Dec, not one of the four periods; gate time is the summed duration of gate runs.*

The counts do not say why a run went full; that reason is one of the things I would now log.

## Aborted landings

Of the 103 attempts, 27 aborted: 17 on a failed gate, the other ten on four queue timeouts, four branch-fetch failures, one batch rejection and one failed fetch of the shared branch. Their time lands nothing and is not in the 57%.

## What I learned

**Measure a baseline before you switch.** Alone, the 57% pointed at the gate; against the weeks before, I read it as a remainder.

**First looks mislead, and the sample decides the number.** Seven selected landings showed 39%, the 61 reconstructed about 57%, six complete commit-linked landings from 30 November to 2 December 67%.

**Have the numbers recomputed blind.** Blind recomputation agreed on the before-and-after medians I report; I left out one comparison cell on which they split. The method section has the details.

**A part you are not looking at can drift.** My landing measurements were scoped to the landing path; the time per test of full runs sat outside that scope and rose by about 29%.

## What I would log from day one

Stamp every gate run with its landing's identity. Record why the gate chose the full suite. Log push and release as explicit timestamps, not file times. Count aborted time on its own, because it drops out of per-landing figures.

## Method and evidence

| Sample | Window | Unit | n | Selection |
|---|---|---|---:|---|
| Before and after | 10 Nov – 3 Dec, four periods | landing request | 291 of 797 | no pre-checks; with a landing time |
| No queue, no overlap | 10–21 Nov vs from 28 Nov | landing request | 73 / 39 | queue wait under 5 s, no overlapping complete poller attempt |
| Gate share | 28 Nov – 3 Dec | completed landing | 61 of 71 | split by time |
| Gate runs by scope | 28 Nov – 3 Dec | gate run | 146 | all |
| Full runs | 10 Nov – 3 Dec, four periods | full gate run | 338 / 225 / 5 / 30 | full suite |

- I fixed the window before I saw the numbers; 3 December is the last full day. The borders on 10 and 22 November are midnight UTC, the others CET. When the queue rule went live is not established; its code was merged around midnight at the end of 22 November, so that day's queueing before the rule counts in the second period. The poller's live moment comes from a dated report, not its log.
- I built the before-and-after numbers once; three further instances from three model families recomputed them blind. They agree on the medians and counts I use from that build; one counted the subset share without pre-checks. On one cell I do not use, the build and one recompute stood against the other two over one rule worded differently. Three later verification passes, not the blind recomputes, checked the breakdown of requests without a landing time and the gate-link counts.
- Gate runs are linked to landing requests by time, from taking the lock to the push stage or, without one, to release or the last phase change, plus three seconds' tolerance; or by commit without a time bound: of 539 requests with a gate, pre-checks included, 479 by time and 60 by commit; in the no-queue group, 56 of 74 before and 36 of 42 after by time. With the no-queue group defined by queue wait alone, the landing-time medians agree: 499 to 221 seconds, n 90 and 51.
- In the 57% reconstruction, file times estimate for 24 landings when the push stage ended.
- A red shared branch triggers a warning; the landing queue has no rule that stops landings because of it. Diagnostic runs on a red branch take the same lock as a landing, so a landing can wait for them; how often and how long was outside this measurement. I checked this in the code, not in the records.
- Defects that test selection missed were outside this measurement; Meta's predictive test selection work shows how to measure them (Machalica et al.).

## What comes next

Phase 1 is built. Phase 2 starts at the full runs: a quarter of the gate runs, half the gate time, and slower per test.

Three questions stay open. Why did full runs get slower per test? Why was the week of 22 to 28 November slower even without queue wait? And does the halving hold once the last period grows beyond three days and 52 landings with a computable time?

The number that told me where to optimise next came from a path I had already begun to optimise. Against the weeks before, the median computable landing time had halved, and a part I was not measuring had slowed.

## References

- Meta Engineering, "Predictive test selection": https://engineering.fb.com/2018/11/21/developer-tools/predictive-test-selection/
- Machalica, Samylkin, Porth, Chandra, "Predictive Test Selection", arXiv:1810.05286: https://arxiv.org/abs/1810.05286
