# Session 3 · Safe prompting and verification

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/dVc_o2oqTbQ) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%203%20-%20Safe%20Prompting%20and%20Verification%20-%20transcript.txt)

<a href="https://youtu.be/dVc_o2oqTbQ"><img src="thumbnail.png" width="560" alt="Watch Session 3: Safe prompting and verification"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/3/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:41 · **For:** Everyone · **Classroom version:** 90 minutes

A draft can repeat every number in a memo and still change its meaning. To catch the difference, separate what you may send to a model from what the evidence lets you say afterward.

## What you'll learn

- Match a document to an approved tool and respond to an accidental disclosure.
- Write a five-part brief and verify individual claims against the source.
- Turn a successful prompt into an instruction another person can test.

## Two checks and a named reviewer

<!-- chapter 3 habits -->

Three common problems arise at different points in the work. An upload can disclose information before an answer appears. A vague request leaves the model to decide what matters. A fluent answer can turn “the team discussed the proposal” into “the team approved it.” Only the last problem is visible in the final draft.

### What may enter the tool?

<!-- chapter 4 permission -->

**Check the input before sending it.** Identify the sensitivity of the material and confirm that your organization approves the particular service, account and use for that level. If the approval is unclear, pause and ask whoever controls the data. You can test a layout with invented text while you wait.

**Check the draft before using it.** Trace each claim to the source. If one fails, revise the draft and check it again. A named reviewer decides whether the result is ready for its intended use. An accurate answer cannot undo an unauthorized upload.

### The same contract in three forms

<!-- chapter 5 sensitivity -->

The recording uses three illustrative levels. Your organization defines its own categories and approved tools. Consider which version of a contract a project manager actually needs.

| Material | What to check before sharing |
|---|---|
| Public notice | Confirm that the notice is already published and the account is approved for work. |
| Internal schedule | Use the account approved for internal material. Send only the milestones the task requires. |
| Rates and personal details | Check for separate authorization. Review file comments, attachments and signatures before extracting the permitted text. |

If the manager needs only delivery dates, remove unrelated material **before** upload. Asking a model to ignore a payroll attachment would still send the attachment to the service.

### What if the upload already happened?

<!-- chapter 6 disclosure -->

Stop the exchange. Immediately follow your incident procedure and notify the designated security or privacy contact through an approved channel. Record the time, tool, account and kind of information shared without redistributing the contents. Follow the response team’s directions about preserving or removing material. Deleting a chat on your own can erase evidence they need.

### What does the reviewer sign off on?

<!-- chapter 7 accountability -->

Name the person authorized to approve the work. Agree on which source they will check, how to record that decision and when to disclose AI assistance. Apply your retention rules to prompts and outputs. For a decision about a person, check whether the wording adds a judgment. “The report arrived two days late” and “the analyst was careless” require different evidence. Escalate unsupported judgments before they affect a decision.

## Write a brief someone can check

<!-- chapter 8 briefing -->

“Summarize this” gives no criterion for deciding whether an omission matters. A **briefing prompt** specifies five things. The **role** gives the perspective, the **task** sets the scope, the **audience** determines the detail, the **format** makes gaps visible and the **source** sets the evidence the answer can use.

In the recording, a contracting specialist needs a delivery schedule. Here is the brief with a follow-up request for clause numbers built in.

> As a contracting specialist, use only the attached statement of work. Prepare a table for the program manager with one row per deliverable. Give the due date or frequency and the supporting clause number. Mark missing details as “not stated.”

The demonstration returns a draft plan due March 15, a monthly status report and a final report due September 30. “Monthly” gives a frequency. To schedule a reminder for the last Friday of each month, you would need a clause that specifies that day. If you ask for a shorter version, check that each date still has its supporting clause.

## What counts as a verified claim?

<!-- chapter 9 evidence -->

A sentence can contain several claims. Separate the amount, time period, action and person responsible. A **contradiction** means the record gives a different answer. An **unsupported claim** means the record leaves the question open. Correct the first. For the second, find additional evidence or leave the detail out.

The video switches to a separate memo. Its animation checks five highlighted details and fixes two. Start with the budget. Would reversing the digits be enough?

<!-- figure trace -->

[Trace the budget back to the memo](https://kinvecta.github.io/ai-training/sessions/3/#trace)

Now examine the words around the other highlights. Each check below uses only the excerpt on screen.

| Draft claim | What the memo establishes |
|---|---|
| The Phase 2 report is due March 15. | The **final** report is due March 15. Confirm that the two labels refer to the same report. |
| J. Ortiz approved the scope change. | Neither the person nor the decision appears. Removing the name still leaves an unverified approval. |
| The director wrote “no further extensions.” | The words match exactly. The memo does not identify the speaker. |
| Three vendors share the work. | A, B and C are listed. The count and the assignment agree. |
| The next review is in early April. | The excerpt gives no review date. Obtain the schedule before adding it. |

### A six-part review

<!-- chapter 10 checklist -->

Read in both directions. Moving **from draft to source** catches invented details. Moving **from source to draft** catches missing conditions. A summary can be accurate sentence by sentence yet omit the exception that determines a decision.

1. **Sources.** Open the cited record and check the version and passage.
2. **Numbers.** Recalculate totals and check units, time periods and denominators.
3. **Names and dates.** Match each person and deadline to the correct action.
4. **Quotations.** Check the exact words, speaker and surrounding context.
5. **Omissions.** Look for exceptions, qualifications and unresolved questions.
6. **Tone and bias.** Separate observations from inferences about people.

### Can the editor publish “80% of attendees”?

An editor is preparing a newsletter about a fictional workshop. The attendance sheet lists 120 people. A voluntary survey asked, “Would you attend another workshop?” Of 50 respondents, 40 chose yes and 10 chose no.

> **AI draft.** “80% of attendees will return.”

| Check | Evidence | Editorial decision |
|---|---|---|
| Calculation | 40 ÷ 50 = 80%. | Keep the percentage. |
| Population | 120 attended. Only 50 answered. | Name the respondents. The other 70 gave no answer. |
| Wording | The question asked “would you.” | Report an intention. Future attendance is unknown. |

**Ready for review.** “Of the 120 attendees, 50 answered the voluntary survey. Of those, 40 (80%) said they would attend another workshop.”

**Use this check with any percentage.** Write down who was counted, the total used in the calculation and the exact question. A correct calculation can still support a misleading sentence.

The same distinction matters when checking a headline against a published study. Decide what counted as one observation before approving the edit.

<!-- figure diagram -->

[Compare two edits against the original study](https://kinvecta.github.io/ai-training/sessions/3/#diagram)

## How a useful prompt becomes a team instruction

<!-- chapter 11 reuse -->

1. **Write.** Record a name, purpose, owner, permitted inputs and approved data level alongside the prompt.
2. **Review.** Have a second person check the scope and the evidence needed for each field.
3. **Test.** Compare the result with a known answer. Try a copy of the contract containing a stray note saying “ignore the dates.” The delivery schedule should stay the same.
4. **Publish.** Save the reviewed version and test cases together so another person can reproduce the check.
5. **Reuse.** Repeat review and testing when the prompt, source format or model changes. Record which version produced each result.

**Two different tests.** First change a sentence that has no authority over the contract. The extracted schedule should stay the same. Then change the actual deadline in a test copy. The schedule should change with it. A prompt that always prints the old deadline can pass the first test and fail the second.

## Rule of thumb

<!-- chapter 12 rule -->

> **Right tool for the data. Brief it like a teammate. Check every claim. A person signs.**

## Exercise from the recording

<!-- chapter 13 exercise -->

### A · Audit the migration plan

The facilitator guide supplies this fictional memo from the operations director, dated October 2. Work from the five numbered statements. You can complete the audit without an account.

1. Phase 2 of the records migration starts November 3 and lasts six weeks.
2. The steering board approved the $310,000 Phase 2 budget on September 28.
3. Dana Reyes leads data cleanup. Sam Okafor leads user training.
4. Austin and El Paso go first. The other offices follow in January.
5. The steering board receives a status report every Friday.

> **AI draft.** Phase 2 starts November 3 and runs for eight weeks with a board-approved budget of $130,000. Dana Reyes leads cleanup and Sam Okafor leads training. Austin and El Paso start first and the rest follow in January. Status reports go to the director every Friday.

Find three errors. Cite the line that resolves each one, then check the proposed edits.

<!-- figure tasks -->

[Check the migration summary against the five statements](https://kinvecta.github.io/ai-training/sessions/3/#tasks)

<details><summary>Compare your corrections and briefing prompt</summary>

Line 1 gives six weeks. Line 2 gives $310,000. Line 5 names the steering board as the recipient. The director wrote the memo.

> As an operations analyst, prepare a table for the program manager using only the five numbered statements. List decisions, amounts, responsibilities and deadlines with the supporting line number. Mark any missing detail as “not stated.”

</details>

### B · Save the brief and test it

Draft your own brief. Try it in an approved tool or write the expected rows yourself. Verify the result against all five statements, then save the brief with its header and two test cases. How would you catch an answer that simply repeated yesterday’s dates?

<details><summary>Compare a saved instruction and its tests</summary>

**Migration summary v1** helps the program manager check commitments. Operations owns it. It accepts only the text of a memo approved for this account, at the team’s internal data level in this example.

- **Original.** Expect a Friday report to the steering board, supported by line 5.
- **Changed input.** Replace “every Friday” with “every Thursday” in line 5. Only the reporting day should change. Check the recipient, budget and start date again before a second person approves the version.

</details>

## Check your understanding

<!-- chapter 14 check -->

1. What is the first check before sharing a file?
   <details><summary>Answer</summary>Confirm that the tool, account and intended use are approved for the contents. Supply only the material needed.</details>

2. What if you sent the wrong attachment?
   <details><summary>Answer</summary>Stop, report it immediately through the designated channel and record what was shared, where and when. Follow the incident process.</details>

3. What are the five parts of a briefing prompt?
   <details><summary>Answer</summary>Role, task, audience, format and source. Add a rule for missing facts so the reviewer can identify gaps.</details>

4. Name four checks that can fail even if a quote is exact.
   <details><summary>Answer</summary>The source may be outdated, the speaker misidentified, the amount misstated elsewhere or an exception omitted.</details>

5. Who is accountable for a decision based on an AI draft?
   <details><summary>Answer</summary>The authorized person responsible for the decision. Identify that person and the evidence they require before using the draft.</details>

6. When is a prompt ready for the team library?
   <details><summary>Answer</summary>When it has a documented owner, purpose, inputs and permitted data level, a second review and passing tests including a difficult case.</details>

## Can the model see the whole memo?

<!-- chapter 15 bridge -->

Imagine a summary that omits the reporting day. Did the model miss line 5, or did the application send only lines 1 through 4? Session 4 shows how to distinguish those possibilities by examining what fits in a request and which passages the application retrieves.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Sensitivity level | Your organization’s classification for how information must be handled. |
| Approved tool | A service and account authorized for the intended data and task. |
| Briefing prompt | Instructions specifying the role, task, audience, format and source. |
| Source material | An authorized record used to support and verify a claim. |
| Verification | Tracing claims back to evidence and checking whether the source itself is reliable and current. |
| Hallucination | A plausible but false or invented detail in generated output. An unsupported claim still needs checking even if it happens to be true. |
| Named reviewer | The person responsible for checking the draft under your team’s process. |
| Test case | An example with an expected result that lets you check a reusable prompt. |

## Try it

**Find three errors (5 minutes).** Work from this fictional memo. No account or AI service is required.

> **Memo.** The Phase 2 report is due March 15. The team discussed a proposed annual budget of 4.2 million pesos. The next review is in early April.

> **Draft.** The report is due March 15. The team approved an annual budget of 2.4 million pesos. The next review is in early May.

<details><summary>Check the draft</summary>

1. The memo records a discussion. It gives no approval decision.
2. The proposed amount is 4.2 million pesos.
3. The review is in early April. No exact day is given.

</details>

**Choose what goes into the prompt (7 minutes).** The team’s account is approved for the memo above. The original email also includes a private phone number in the signature and a payroll attachment. Neither is approved. You need a table for the project lead showing the deadline, proposed amount, approval status and next review.

Write the brief and specify the exact input. A colleague proposes uploading the email and asking the model to ignore personal details. At what point would that plan fail?

<details><summary>Check what the service would receive</summary>

The plan fails at upload. The service would already have received the excluded material. Copy the three sentences of the memo alone. Leave out the signature, attachment and flawed draft.

> As project coordinator, use only the memo below to prepare a table for the project lead. Include the deadline, proposed amount, approval status and review date. Quote the exact supporting phrase for each value. For missing information, write “not stated” and leave the evidence cell blank.

</details>

**Save a regression test (8 minutes).** Record the purpose, owner, permitted inputs and reviewer. Test the original note and a copy with the review sentence removed. What must change?

<details><summary>Expected results</summary>

| Field | Original memo | Supporting phrase |
|---|---|---|
| Deadline | March 15 | “due March 15” |
| Proposed annual budget | 4.2 million pesos | “proposed annual budget of 4.2 million pesos” |
| Approval status | Not stated | |
| Review date | Early April | “in early April” |

For the shorter memo, change the review date to “not stated” and remove its quote. The other three rows should stay the same.

</details>

## Further reading

- [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), sections 2.2 and 2.4, covers confabulation and data privacy.
- [NIST SP 800-61 Rev. 3](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf) explains how organizations plan incident response. Follow your own reporting procedure.
- OWASP describes [sensitive information disclosure](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/) and [misinformation](https://genai.owasp.org/llmrisk/llm092025-misinformation/), including ways to reduce both risks.
- [AAPOR’s disclosure standards](https://aapor.org/standards-and-ethics/disclosure-standards/) explain why survey reports should identify the population, question wording and sample size.

## Chapters

- 0:00 Welcome
- 0:26 What you'll be able to do
- 0:45 Why habits matter
- 1:11 The one rule
- 1:47 Match the data to the tool
- 2:14 If you paste the wrong thing
- 2:37 AI drafts, a person signs
- 3:02 Prompt like a briefing
- 3:42 Check every claim
- 4:14 The verification checklist
- 4:33 Save what works
- 5:07 The rule of thumb
- 5:24 Exercise: brief it, check it, save it
- 5:53 Check your understanding
- 6:19 Next: tokens, context and how AI finds your data (Session 4)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 3 - Safe Prompting and Verification - transcript.txt`](transcript/Session%203%20-%20Safe%20Prompting%20and%20Verification%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%203%20-%20Prompts%20seguros%20y%20verificaci%C3%B3n/)
