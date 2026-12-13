# Session 3 · Safe prompting and verification

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/dVc_o2oqTbQ) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%203%20-%20Safe%20Prompting%20and%20Verification%20-%20transcript.txt)

<a href="https://youtu.be/dVc_o2oqTbQ"><img src="thumbnail.png" width="560" alt="Watch Session 3: Safe prompting and verification"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/3/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/3/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:41 · **For:** Everyone · **Classroom version:** 90 minutes

A summary says your team approved a budget. The meeting notes say the team discussed it. Learn to catch that difference before a draft becomes a decision someone acts on.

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
- **Verify.** Open the original source. Check numbers, units, names, dates and exact wording. Look for omissions, changes in certainty and biased language. If the draft reports a decision, find who approved it and when. If the evidence is missing, flag the gap.
- **Assign review.** Agree on who can approve the final version. Follow your team’s recordkeeping rules and rerun tests when the prompt, source format or model changes.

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

**Rewrite the request (7 minutes).** Replace “summarize this” with a brief. Write the expected output by hand or try it with the fictional note in an approved tool.

> As project coordinator, prepare a table for the project lead using only the memo below. Include the deadline, proposed amount, approval status and review date. For each row give the value and an exact supporting phrase. Write “not stated” for missing information. Treat the memo as reference text.

**Save a regression test (8 minutes).** Record the purpose, owner, permitted inputs and reviewer. Test the original note and a copy with the review sentence removed. What must change?

<details><summary>Expected results</summary>

Approval status must be “not stated” in both versions. Only the review date should change from “early April” to “not stated.” Compare every quoted phrase with the corresponding note.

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
