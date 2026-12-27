---
title: "I Built an Agentic Repair Workflow That Landed 326 Fixes in Six Weeks"
description: "I built a workflow in which coding agents reproduce bugs, write fixes and review each other’s changes before integration. In just over six weeks, 326 repairs made it through. I went back to see which problems remained after integration."
type: case-study
tags: ["ai-coding-agents", "automated-repair", "code-review", "measurement", "reliability-engineering"]
draft: false
publishedAt: 2026-12-27
order: 6
---

> **TL;DR:** I built a workflow in which coding agents reproduce bugs, write fixes and review each other's changes; in just over six weeks, it landed **326 repairs** on the main branch. Of 387 tickets with a completed run, **84% landed** at least once. Before one of these repairs, 42 of 1,179 session files held the same closing note twice; **none of more than 2,600 since** does. I then audited the work: a script screened all 326, AI models read the 164 with a warning sign and judged **36 faulty**. From that I decided to track three numbers instead of one.

I build and run **SystemPrinter**, the system I use every day to coordinate coding agents. I choose which kinds of repair tickets they can take on. I designed the workflow so one agent reproduces the bug, writes a failing test and makes a focused fix. To reach the main branch, a change normally has to pass a separate agent review and automated checks; I can approve exceptions and did not count them.

From November 9 to December 22, 2026, 326 repairs *landed*, meaning they reached the main development branch. I kept developing the workflow while it ran. A [39-second demo](https://richardertl.github.io/projects/systemprinter/) shows parts of one of them.

## How a repair reaches the main branch

One attempt at a repair ticket is a *run*. Three parties share the work:

| Who | What |
|---|---|
| **I decide** | which kinds of tickets agents may take, changes to certain protected files, exceptions to the gate |
| **Agents carry out** | reproduction, failing test, smallest fix, tests of the touched code, review, closing note |
| **Code stops** | merge conflicts, a missing review verdict, new test failures, changes to protected files without the required approval |

The last two rows differ in enforcement. Reproducing the bug and writing the test first are part of an agent's order; no code checks them. The checks in the last row govern normal code landings, whatever the building agent reports.

**I set the rule, not each pick.** I approve batches of tickets and, since December 17, a standing rule under which agents draw their own.

**Building and reviewing are separate jobs.** Claude built 165 of the repairs, Codex 161, and both also review. The reviewer is a different agent, though usually from the builder's model family. It rates each finding. Under its rules, a critical or high one sends the change back; a lesser one can be written down and the change may land. Since November 13, review verdicts are cryptographically signed and bound to the exact content reviewed; the gate checks the signed verdict, not the findings.

**The gate tests the merged result.** For normal code landings, tests run on the change merged with the main branch. A new failure there stops it, even if the branch alone was green. Until November 28, the gate ran the full test suite. Since then, it mostly selects tests by what a change touches, with the full suite as fallback.

**An agent that cannot finish escalates** instead of landing. Of 487 completed runs, 116 ended that way. The ticket can then get another run.

## What it delivered

Of the 487 completed runs, 326 landed: 66.9% per run. Another 45 needed a decision from me, had an outdated ticket or failed. Of the 387 tickets behind these runs, 325 landed at least once: 84.0% per ticket. Both rates count arrivals, not repairs that held, and include fixes to earlier repairs.

For 322 of the 326, the records hold a test log without a new failure on the touched paths; three have no such log, one lists new failures. All 230 repairs landed since November 13 have a review verdict on record, 227 of them with a signature I verified afterwards; the 96 before predate machine-readable verdicts.

One small repair shows the effect in daily use. SystemPrinter writes a short closing note for each agent session, and sometimes it wrote the same note twice. Before November 14, that had happened in 42 of 1,179 session files. That day, an agent's repair of this step landed. In more than 2,600 session files since, no note appears twice; attempted second writes are not logged.

A second example shows the follow-up path. One repair taught a queue script to take an entry back out of its log file by rewriting the file. A line that another process added at that moment could be lost. A comment in the change named the risk, and a follow-up ticket was filed 34 minutes before the repair landed on November 10. I count that repair as faulty, and so do the models in my audit. Since the follow-up fix, itself one of the 326, landed on December 18, the script only appends. Whether a line was ever lost is unknown.

## How I audited the repairs

A landed repair can still be wrong. So on December 22, I had a script search all 326 for four signals: a revert, a ticket still open or worked on again, a later repair ticket naming the earlier one, and a later fix rewriting the same lines. AI models read the 164 with a signal.

![Flow: 326 landed repairs, 164 with a signal, 45 called faulty; after rereading, 36 judged faulty, 6 undecided, 3 cleared.](/images/articles/reading-path.svg)
*The script found no signal for 162 repairs; no model read them.*

**The models judged 36 faulty**: the change broke something or left the original fault in place, though not every fault was seen happening. I read seven of the 36 myself, picked by hand, and judged five faulty and two not. For 33 of the 36, a later fix is on the main branch; 19 of those fixes are themselves among the 326. For 24, the fault or its risk was already on record when the run closed.

The 36 is what this search found, not a failure rate. It starts from later tickets and fixes, so it prefers faults that someone wrote down or repaired, which favors the 33 and the 24 too. Finding no signal for 162 does not prove them right, and 180 of the 326 had landed less than 28 days before. No failing case was run again. This is one system, judged from its own records, and its own model families were among the readers.

## What I decided

One success number hides too much, so I decided to separate three: the landing rate, the faults on record when a run closes, and the faults found later. This is planned, not built; so far there is one audit.

The audit also gave me a review question for new checks: which valid inputs would this refuse? One repair had added a check that read a colon right after a path as part of the path and refused a valid order.

My goal is not autonomy alone, but autonomy with measurable quality, enforceable controls and clear human decision boundaries. The repair workflow is already operating at scale in my daily engineering work. The next step is to make its reliability as measurable as its throughput.
