# Session 3 · Safe prompting and verification

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/dVc_o2oqTbQ) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%203%20-%20Safe%20Prompting%20and%20Verification%20-%20transcript.txt)

<a href="https://youtu.be/dVc_o2oqTbQ"><img src="thumbnail.png" width="560" alt="Watch Session 3: Safe prompting and verification"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/3/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:41 · **For:** Everyone · **Classroom version:** 90 minutes

The words “discussed” and “approved” can change what a reader does next. How can you make every claim in an AI draft traceable to its source?

## What you'll learn

- Check which information you can share and where to report an accidental disclosure.
- Write a prompt that asks for evidence and flags missing facts.
- Verify a draft against the original and save a test case for your team.

## Rule of thumb

> **Right tool for the data. Brief it like a teammate. Check every claim. A person signs.**

## Key ideas

- **Before sharing.** Confirm your organization approves the tool, account and use for that category of information. Include only the minimum necessary material. If unsure, use a fictional example and ask the person responsible for the data.
- **If you share something by mistake.** Stop and follow your organization’s incident procedure immediately. Notify the designated security or privacy contact through an approved channel. Record when it happened, which tool you used and the type of information involved. Avoid forwarding sensitive content again. Follow instructions on preserving or removing material.
- **Give a clear brief.** Specify the role, task, audience, format and source. Ask for a supporting passage for each claim and a clear label for missing facts. Providing the source helps focus the answer but cannot guarantee accuracy.
- **Verify in both directions.** For each claim, locate the original passage and check the wording, dates and units. Then read the source again for a condition or exception that the draft left out. Flag anything you cannot establish.
- **Assign review.** Agree on who can approve the final version. Follow your team’s recordkeeping rules and rerun tests when the prompt, source format or model changes.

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

## From a contract brief to a reviewed draft

**First check the material.** The video uses three example levels. For a published notice, confirm you can use the chosen app for work. For an internal plan, use an account approved for internal documents. A contract with confidential rates or personal details may require separate authorization. Check attachments and comments too. If you only need to test a format, use fictional clauses.

**Replace “summarize this” with a task someone can check.**

> As a contracting specialist, use only the attached statement of work. Make a table for the program manager with one row per deliverable. Give the due date or frequency and the supporting clause number. Mark missing details as “not stated.”

The sample draft lists a draft plan due March 15, a monthly status report and a final report due September 30. “Monthly” gives a frequency. An exact day still needs evidence. If you ask for a shorter version, verify that the clause references survive.

**Now audit the separate memo in the video.** The animation corrects two claims. Look closely at the displayed excerpt and you can catch more.

| Draft detail | What the excerpt supports |
|---|---|
| $2.4 million spent in FY27 | $4.2 million total approved budget. Actual spending and fiscal year are unstated. |
| J. Ortiz approved a scope change | Neither the approval nor the person appears in the excerpt. |
| Phase 2 report due March 15 | The date matches. The memo says “final report.” Confirm whether these are the same report. |
| The director wrote “no further extensions” | The words match. The excerpt does not identify the speaker. |
| Three vendors and a review in early April | The memo lists A, B and C. Verify the review date separately. |

Before approval, check omissions, tone and unsupported judgments about people. Follow the team’s rules for retaining records and disclosing AI assistance. The practice memo below is a different case.

**Save the instruction for reuse.** Give it a name, purpose, owner, allowed inputs and data level. Have a second person review it. Test a known contract and a copy containing “ignore the dates.” Both should return the same deadlines. Publish the reviewed version in the team library and repeat review and tests whenever the prompt or model changes.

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

## Check your understanding

1. What do you check before sharing a document?
   <details><summary>Answer</summary>That the tool, account and use are approved for its contents and that you are sharing only what is needed.</details>

2. What if information went to the wrong tool?
   <details><summary>Answer</summary>Stop, promptly follow the incident process and notify the designated contact without spreading the data further.</details>

3. What are the five parts of a briefing prompt?
   <details><summary>Answer</summary>Role, task, audience, format and source.</details>

4. Does a quotation prove the claim?
   <details><summary>Answer</summary>Check that the quote exists, is accurate and supports the conclusion in context.</details>

5. Who approves a draft for use?
   <details><summary>Answer</summary>The person authorized under the organization’s review process.</details>

6. How would you test a prompt for missing information?
   <details><summary>Answer</summary>Remove a fact from a sample and check that the answer flags the gap without inventing a replacement.</details>

## Further reading

- [NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), sections 2.2 and 2.4, covers confabulation and data privacy.
- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) explains how organizations plan incident response. Follow your own reporting procedure.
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
