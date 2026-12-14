# Session 8 · Agents, skills and running the program

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/RnQR570l17k) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program%20-%20transcript.txt)

<a href="https://youtu.be/RnQR570l17k"><img src="thumbnail.png" width="560" alt="Watch Session 8: Agents, skills and running the program"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/8/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/8/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 7:14 · **For:** Automators and leaders · **Classroom version:** 90 minutes

A scheduling agent leaves a shift unfilled. Did it fail? Use a reusable set of instructions called a skill to define when to stop, then check the evidence before expanding a pilot.

## What you'll learn

- Decide when a skill should activate and when it should stay out of the way.
- Separate instructions from permissions to take action.
- Compare a pilot with the original process using the same measures.

## Rule of thumb

> **Write it once, as a skill. Gate what leaves. Measure what changes.**

A skill can explain the procedure. The application and the service must enforce permissions, even when a skill asks for broader access.

## Key ideas

- In the Agent Skills format, a folder contains a `SKILL.md` file with a name, description and instructions. Scripts, references and templates are optional. A host can load the metadata first and retrieve instructions and files as needed. Token use varies with the content and host.
- A description helps the host select a skill. State the task, required inputs and exclusions. Test whether the right skill activates and, separately, whether its output meets your criteria.
- Review every file and dependency before allowing a skill into a shared library. Record its source, approved version, owner and test results. Limit who can install or update it. Isolate scripts and grant only the permissions required for the job.
- An agent chooses steps while working. Set limits on tools, cost and attempts. Log decisions without copying sensitive content. Under this course policy, an authorized person confirms the exact action before a message goes out or a record changes.
- The course moves from everyday chat to API calls in a container, fixed workflows, tool calls and agents with skills. Choose a stopping point by role. Completing a stage does not grant production access.
- Measure time, quality and unwanted actions on comparable cases. Track reuse separately. A small pilot can flag tradeoffs, but it cannot establish that training alone caused a change.

### When should a scheduling agent stop?

A volunteer coordinator needs two people for a Saturday shift from 9 to 11. A skill called `shift-shortlist` describes how to draft a list from fictional availability records. The agent can read the roster and a separate file of last-minute updates. It cannot contact volunteers or assign shifts.

1. **Read the roster.** Ari is available from 8 to 12. Sol is available from 10 to 12. Luz has no entry. Only Ari covers both hours.
2. **Choose the next step.** The agent checks the changes file for Luz. It finds “Saturday morning, time pending.” The word “morning” gives no start or end time.
3. **Stop and report.** “Ari covers the full shift. One place remains open. Please confirm whether Luz can work from 9 to 11.” A full list of two names would be a worse result than this incomplete one.

**Does the job need an agent?** If the same two files always settle the question, a fixed workflow can check both. An agent becomes useful when the evidence determines which of several approved sources to consult next. In either design, count an unsupported assignment as a failed test.

## What loads when a skill matches?

A request for a monthly status report arrives. The recording shows six installed skills. The application reads their names and descriptions, selects the reporting skill, loads its instructions and retrieves the template it needs. The example uses the following estimates.

| Material | Tokens |
|---|---|
| Six descriptions with names | 6 × 80 = 480 |
| Instructions in `SKILL.md` | 2,000 |
| One template | 150 |
| **Total** | **2,630** |

That is about 1.3% of the illustrated 200,000-token window. The user’s request, source documents, tool results and response need additional space. Measure your own files with the target model’s tokenizer before estimating cost.

## Turn a saved prompt into a shared skill

1. Use the Session 3 prompt’s header to name the skill and describe when to use it. For example, `ops-status-report` drafts a monthly report from approved operations notes.
2. Turn the body into steps and checks. Attach a template, two routine tests and a difficult case such as a missing date. State what to leave blank or flag.
3. Give a colleague just the description and five requests, three in scope and two outside it. Compare their choices with yours, clarify ambiguous wording and test again in the actual app.
4. Have a second person inspect the files, dependencies and results. Publish an approved version in the team library. Restrict installation, isolate scripts and put proposed edits from an agent through the same review.

**About the audit in the recording.** In February 2026, [Snyk reported](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) at least one security finding in 1,467 of 3,984 skills it scanned. Findings varied in severity. That sample cannot tell you the current risk of a particular skill.

## Review the steps behind an agent’s answer

**Contract review.** The skill supplies the checklist and template. Only the contracts system can supply the dollar amount. In the fictional example, the MCP tool returns $1.2 million, a PDF reader locates two clauses and a script checks dates. Compare the draft total with the system record and cite the clauses. If the sources disagree, flag the discrepancy for the reviewer before updating any record.

**Overdue items.** The agent plans a search, reads `tracker.csv`, finds four matching rows and drafts a reminder. Before approving the send, check those rows, the definition of “late” and the recipients. An approval and a successful send are two separate events in the log.

## Choose a pilot and a review date

The course suggests starting everyone at Stage 1 and showing leaders the remaining stages. Analysts who build workflows can continue through Stage 3. Technical teams responsible for tools and agents can go through Stage 5. Match the training to actual duties.

| Stage | A risk to check before advancing |
|---|---|
| 1 · Chat | Sending data to an unapproved app |
| 2 · API | Exposing a key in code or logs |
| 3 · Workflow | Passing an incorrect result to the next step |
| 4 · Tools | Performing an action without permission |
| 5 · Agents and skills | Installing untested instructions or scripts |

Choose one workflow, its owner and three measures. Take a baseline before training and book a review date. In the recording’s **illustrative** results, time per report falls from six hours to two and corrections from nine to three. Four teams now reuse the library and two workflows run in production, both up from zero. Check comparable workloads, review effort and security findings before expanding.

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

## Check your understanding

1. Which metadata helps a host select a skill?

   <details><summary>Answer</summary>The name and description. Their token count depends on the text and tokenizer.</details>

2. Which stages fit analysts in the course example?

   <details><summary>Answer</summary>Everyone starts at Stage 1. Analysts who design fixed workflows can stop at Stage 3.</details>

3. What do the skill, tool and model contribute?

   <details><summary>Answer</summary>The skill describes a method, the tool performs a specific operation and the model can propose steps or draft content.</details>

4. Can a drafting skill authorize sending?

   <details><summary>Answer</summary>No. The service checks permissions and this policy also requires confirmation of the exact message and recipient.</details>

5. How do you test the scope of a skill?

   <details><summary>Answer</summary>Include examples where it should activate and similar cases where it should stay inactive.</details>

6. Why measure corrections alongside speed?

   <details><summary>Answer</summary>Faster drafting may create more review work or reduce accuracy.</details>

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
