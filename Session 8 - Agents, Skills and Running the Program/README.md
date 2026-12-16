# Session 8 · Agents, skills and running the program

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/RnQR570l17k) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program%20-%20transcript.txt)

<a href="https://youtu.be/RnQR570l17k"><img src="thumbnail.png" width="560" alt="Watch Session 8: Agents, skills and running the program"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/8/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 7:14 · **For:** Automators and leaders · **Classroom version:** 90 minutes

A skill gives an AI application a reusable method. An agent can choose how to apply that method as new evidence arrives. To decide whether the combination helps, measure the work through final review.

## What you'll learn

- Calculate how much context a skill uses and test when it should activate.
- Trace a contract review through the model, tools and a human decision.
- Choose a training stage for each role and compare a pilot with the original process.

## Why a good prompt can disappear

<!-- chapter 3 adoption -->

The analyst who wrote the best monthly report leaves. The team still has last month’s document, but the instructions, checks and exceptions live in a private chat. What would a replacement need to reproduce the work?

The recording identifies three ways a program stalls. A method stays with one person, someone installs an unreviewed replacement, or the team counts course completions without checking whether the work improved. A shared library can preserve a method. Review and testing establish what it does. A baseline gives the team something to compare against.

## How a skill uses the context window

<!-- chapter 4 loading -->

In the [Agent Skills format](https://agentskills.io/specification), a **skill** is a directory containing a `SKILL.md` file. Its header gives the name and description. Its body explains the procedure. The directory may also contain templates, reference material and scripts.

A host can load these in stages, a technique called **progressive disclosure**. It first makes the names and descriptions available. When a task matches, the host supplies the instructions. It can then retrieve individual files as the work requires.

In the recording, six skills are available. One request arrives for this month’s status report. Which files occupy the context window by the time the model starts writing?

<!-- figure trace -->

[Add up the three layers of the reporting skill](https://kinvecta.github.io/ai-training/sessions/8/#trace)

The example uses 6 × 80 tokens for names and descriptions, 2,000 tokens for the selected instructions and 150 for one template. **2,630 ÷ 200,000 ≈ 1.32%** of the illustrated window. The other five sets of instructions stay unloaded. Source documents, tool results, the request and the reply use additional space. Actual counts depend on the files, host and tokenizer.

A description like “Helps with reports” could match a monthly draft, a request to translate a report or a question about reporting policy. Specify which inputs the skill needs and which result it produces. Test selection separately from the quality of the resulting draft.

### Why inspect a skill before installing it?

<!-- chapter 5 inspection -->

Even a text-only instruction can change which tools a model asks to use. A script can also act with the permissions of its environment. In February 2026, [Snyk reported](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) at least one security finding in 1,467 of 3,984 skills scanned. Findings varied in severity. That sample cannot establish the risk of a particular skill today.

The course recommends a restricted internal registry. Identify who may install skills. Read every file, review dependencies, scan the package and **pin** the approved version so a later edit requires another review. Run scripts in a container with explicit limits on files, network access and credentials. If an agent proposes edits to its own instructions, have a person review and test them before use.

## Which part of a contract review can you verify?

<!-- chapter 6 contract -->

A **skill** supplies a method. **Tools** retrieve specific records or perform checks. The **model** can decide which clauses deserve attention and draft an explanation. The **harness** sets the permissions and holds proposed changes for review.

The recording asks for a vendor contract review. The skill supplies a checklist, a template and one rule. Every dollar amount in the report must come from the contracts system.

| Question | Evidence in the recording | Check before sign-off |
|---|---|---|
| What is the contract value? | The contracts MCP server returns $1.2 million. | Match the contract ID and compare the report total with the record. |
| Which terms matter? | A PDF reader identifies two clauses. | Open each cited passage and check whether an exception changes its meaning. |
| Are the dates consistent? | A script checks the dates it received. | Verify that the inputs came from the correct version of the contract. |

Now change one fact. An unsigned draft shows **$1.02 million**. The difference is $180,000. Keep the system value in the report, cite the discrepancy and stop before changing the record. The calculation detects a conflict. It cannot determine which version the parties signed.

## When an agent should stop

<!-- chapter 7 agent -->

An **agent** can choose a next step based on the result of the previous one. The harness limits tools, attempts and cost. It records the operations and outcomes needed for review while keeping private material out of routine logs.

In the recording, an agent prepares a reminder. Notice the moment when the next step depends on what it has found.

1. **Plan.** Find overdue items.
2. **Read.** Open the approved tracker, `tracker.csv`.
3. **Check.** Four rows meet the definition of overdue.
4. **Revise the plan.** Draft a reminder for the people responsible for those rows.
5. **Pause.** Show a reviewer the four rows, dates, recipients and proposed email. Under this policy an authorized person must confirm the exact send.
6. **Record the outcome.** In the video the reviewer approves and the mail service reports a send. If the reviewer declines, stop. If the service times out, verify the result before trying again.

A reviewer who sees only the final paragraph cannot tell whether those four rows were still open. A record of approval alone cannot prove the message went out.

### Can an incomplete shortlist be correct?

A volunteer coordinator needs two people for a Saturday shift from 9 to 11. A skill called `shift-shortlist` describes how to draft a list based on confirmed availability. The application can read the roster and a file of last-minute changes. It cannot contact volunteers or assign shifts.

| Volunteer | Evidence | Covers both hours? |
|---|---|---|
| Ari | Roster shows 8 to 12. | Yes. |
| Sol | Roster shows 10 to 12. | No. The first hour is uncovered. |
| Luz | Missing from the roster. The changes file says “Saturday morning, time pending.” | Unknown. |

**A useful stopping point.** “Ari covers the full shift. One place remains open. Please confirm whether Luz can work from 9 to 11.” Count a second name without supporting evidence as a failed test.

If checking the same two files always settles the question, a fixed workflow can check both. Model-directed choices become useful when the evidence determines which of several approved sources to consult next.

## From a saved prompt to the team library

<!-- chapter 8 library -->

Return to the briefing prompt from Session 3. Its header becomes the skill’s name and description. Its body becomes a sequence of steps. Give the reviewer the output template, two routine tests with expected answers and one difficult case.

For the migration memo, a routine test could change Friday’s reporting deadline to Thursday. The report should change the day and keep the recipient. A harder test removes the recipient entirely. The report should identify the gap. Copying the old recipient would be a failure.

Have a second person inspect the files and results. Record an owner and version in one shared library. Chat applications, scripts and agents can reuse that approved version if their hosts support it. Test each host’s file paths, available tools and permissions.

**A working draft of `migration-summary/SKILL.md`**

~~~markdown
---
name: migration-summary
description: >
  Draft a table of commitments from
  a supplied migration memo.
---
1. Read the current memo.
2. Fill one row per commitment.
3. Cite its line. If a field is
   missing, write "unspecified".
4. Return the draft for review.
~~~

The team keeps a blank row in `assets/template.md` with four fields, **commitment · day · recipient · source**. A row from Session 3 reads “Status report · Friday · steering board · line 5.” Keep that completed example in the tests. Leaving it in the template would give the next draft a plausible answer even if the source omitted the recipient.

### Where should each role stop?

<!-- chapter 9 stages -->

This is the training plan in the recording. Everyone completes Stage 1. Leaders also see a demonstration of the remaining stages. Analysts who design workflows continue through Stage 3. Technical staff responsible for the agent can go through Stage 5. Grant production access separately according to actual duties.

| Stage | Risk to examine | Test before proceeding |
|---|---|---|
| 1 · Chat | Data goes to an unapproved app. | Identify the approved account for the material. |
| 2 · API in a container | A key appears in code or logs. | Inspect how the program receives and records credentials. |
| 3 · Fixed workflow | A bad result reaches the next step. | Supply a missing date and check that processing stops for review. |
| 4 · Tools | An unauthorized action runs. | Decline the send and verify zero mail calls. |
| 5 · Agent with skills | A changed skill alters the task. | Test the reviewed version on routine and ambiguous requests. |

## Did the pilot improve the work?

<!-- chapter 10 measure -->

A **baseline** measures the original process before training. Use comparable cases and identical definitions after the pilot. Count review and corrections when measuring time. The recording illustrates four different measures with fictional numbers.

| Measure | Before | After |
|---|---|---|
| Hours per report | 6 | 2 |
| Corrections per report | 9 | 3 |
| Teams reusing the library | 0 | 4 |
| Workflows in production | 0 | 2 |

The first two measures describe effort and quality. The last two describe adoption. Four fewer hours per report looks encouraging. Check whether the reports were shorter, the reviewer changed or an unrecorded verification step moved to another team. Track security findings alongside these measures. Repeat the tests after each change.

### Could a different assignment reverse the result?

A [study of customer support staff](https://academic.oup.com/qje/article/140/2/889/7990658) found that the effect of AI assistance varied with experience. The simulation below uses **fictional times** to test a different scenario. Assume quality stays constant and experienced staff need extra review time. Change only who handles the next 40 replies.

<!-- figure diagram -->

[Compare the same skill under two staffing plans](https://kinvecta.github.io/ai-training/sessions/8/#diagram)

Let **n** be the number of replies assigned to new hires. Each saves three minutes. Each of the other 40 − n replies costs one additional minute. The total saved is **3n − (40 − n) = 4n − 40 minutes**. At ten replies the team breaks even. Twenty save 40 minutes, while five cost 20 minutes. Setup costs would raise the break-even point.

## Rule of thumb

<!-- chapter 11 rule -->

> **Write it once, as a skill. Gate what leaves. Measure what changes.**

Use the same test cases whenever the skill, model or host changes. A faster average can hide extra work for the people who handle the hardest cases.

## Exercise from the recording

<!-- chapter 12 exercise -->

### A · Package the prompt

Name your Session 3 prompt and write a description. Give a partner only that description and five requests. Three should activate the skill and two should leave it unused. Revise the description until your partner can distinguish all five. Then try new cases in the actual application.

Practice with this description for `migration-summary`. “Use the supplied migration memo to prepare a table of commitments for the program manager. Cite each source line and mark missing details. The task ends with the draft.”

<!-- figure tasks -->

[Decide which of five requests fit the skill](https://kinvecta.github.io/ai-training/sessions/8/#tasks)

Add the output template and three tests. Include one case in which a requested field is absent. How will you distinguish choosing the wrong skill from choosing the right skill and writing an incorrect result?

<details><summary>Compare the two tests</summary>

First check which skill the host selected. Then compare each field with the memo. A correct selection followed by an invented deadline fails the second test. A request to send an existing report should leave the drafting skill unused.

</details>

### B · Design a pilot

Choose one workflow, the stage each role needs, three measures with their baselines and a review date. Replace course attendance with a measure of the work. Decide who will review the results and what would make them pause the rollout.

<details><summary>Compare a pilot plan</summary>

Operations will test a monthly report. Everyone completes Stage 1, two analysts continue through Stage 3 and one engineer through Stage 5. The starting values are six hours per report, nine corrections per report and zero other teams reusing the library. The program lead and team lead schedule a review 60 days after launch. They will pause expansion if errors rise or an unauthorized action occurs, even if drafting time falls.

</details>

## Check your understanding

<!-- chapter 13 check -->

1. What loads before any skill matches in the recording?
   <details><summary>Answer</summary>The six names and descriptions. The full instructions and files load as needed.</details>

2. Where do the team and the analysts start and stop?
   <details><summary>Answer</summary>Everyone starts with Stage 1. Analysts who build fixed workflows continue through Stage 3 in this plan.</details>

3. Which component supplies the contract amount?
   <details><summary>Answer</summary>The tool retrieves it from the contracts system. The skill defines the source and the model drafts the explanation.</details>

4. Where must the reviewer intervene in the reminder example?
   <details><summary>Answer</summary>Before the mail call. Check the records, recipients and exact message. Verify the service result separately.</details>

5. What makes a prompt ready for the shared library?
   <details><summary>Answer</summary>A clear scope, owner, version, reviewed instructions and supporting files, with passing tests for selection and output.</details>

6. Which two measures could reveal a tradeoff?
   <details><summary>Answer</summary>Time per completed report and corrections per report. A shorter first draft may still require more rework.</details>

## One pilot after eight sessions

<!-- chapter 14 bridge -->

Choose a workflow and take its baseline before changing it. Put the reviewed method and tests in the shared library, start the team at Stage 1 and book the review date. At that meeting, bring one successful case and one failure. Identify the evidence that would justify continuing, revising or stopping the pilot.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Skill | A reusable procedure with instructions and optional supporting files. |
| Progressive disclosure | Loading metadata first and more material when the task needs it. |
| Agent | A system in which the model can select its next step within available capabilities. |
| Tool | A callable function that can retrieve information or act on a system. |
| Review gate | A checkpoint that holds a proposed action for an authorized person. |
| Shared library | A versioned collection of reviewed prompts and skills. |
| Baseline | A measurement from the original process using the same units as the pilot. |
| Pilot | A limited trial with a defined task, owner, success criteria and review date. |

## Try it

**Test a skill description (10 minutes).** Work on paper. The skill `weekly-draft` only drafts an internal weekly update from supplied team notes. It cannot send, translate or update records. Classify each request as in or out of scope. Add one request that mixes an allowed task with a prohibited action. Write what the assistant should return.

1. Draft this week’s internal update from these notes.
2. Send last week’s update to the client.
3. Turn these team notes into a weekly draft for the lead.
4. Translate the final report.
5. Summarize these notes for our internal Friday report.

<details><summary>Check the five decisions</summary>

Use the skill for 1, 3 and 5. Requests 2 and 4 require different capabilities. For “Draft this week’s update from my notes and email the team,” return the draft and state that nothing was sent. Check the delivery log separately to verify zero sends.

</details>

**Which pilot earns a larger trial? (8 minutes)** Each row covers ten comparable reports. The team requires at least a 20% reduction in average time, no increase in the share needing correction and zero unauthorized sends. Count drafting, review and corrections. Assess each pilot against the manual process.

| Process | Drafting (min) | Review and fixes (min) | Reports corrected | Unauthorized sends |
|---|---|---|---|---|
| Manual | 150 | 50 | 1 | 0 |
| A | 80 | 70 | 2 | 0 |
| B | 95 | 65 | 1 | 0 |

Which pilot drafts fastest? Which meets all three requirements? Now suppose the reviewer spent ten extra minutes checking B’s citations and forgot to record them. Recalculate your decision.

<details><summary>Check all three requirements</summary>

- **Manual.** 200 minutes total, or 20 per report. The limit is 16 minutes per report (20 × 0.80), with at most one corrected report per ten and no unauthorized sends.
- **A.** Drafting is fastest. The full process takes 15 minutes per report, a 25% saving. Corrections rise from 10% to 20%, so hold A.
- **B.** 160 minutes meets the time limit exactly. One report needed correction and no sends were unauthorized. B qualifies on the original figures.
- **Revised B.** 170 minutes means 17 per report, only 15% less than manual. Hold both pilots and include citation checks in the next timing sheet.

</details>

## Further reading

- [Agent Skills best practices](https://agentskills.io/skill-creation/best-practices) offers examples for writing focused instructions and checking results.
- [Agent Skills specification](https://agentskills.io/specification). Check required metadata, optional directories and progressive disclosure.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents). Compare fixed workflows with model-directed decisions.
- [OWASP LLM06, 2025](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). See the recommendations on capabilities, access and human review.
- [Evaluating agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). Compare repeated trials, checks on outcomes and checks on the steps taken.
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework). A framework for assigning responsibility, measuring risk and reviewing changes.

## Chapters

- 0:00 Welcome: putting the pieces together
- 0:26 What you'll be able to do
- 0:47 Three ways AI programs stall
- 1:16 How a skill loads in layers
- 1:45 Treat every skill like code
- 2:11 Skill + tools + model: one repeatable job
- 2:51 Agents with guardrails
- 3:25 One shared prompt and skill library
- 3:50 Five stages, one new risk each
- 4:32 Measuring what changed
- 5:08 The rule of thumb
- 5:21 Exercise: package it, then plan it
- 6:04 Check your understanding
- 6:31 Series complete: your next step

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 8 - Agents, Skills and Running the Program - transcript.txt`](transcript/Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%208%20-%20Agentes%2C%20skills%20y%20c%C3%B3mo%20dirigir%20el%20programa/)
