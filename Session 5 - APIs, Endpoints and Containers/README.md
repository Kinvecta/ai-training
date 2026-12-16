# Session 5 · APIs, endpoints and containers

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/LbK3n2ddfek) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers%20-%20transcript.txt)

<a href="https://youtu.be/LbK3n2ddfek"><img src="thumbnail.png" width="560" alt="Watch Session 5: APIs, endpoints and containers"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/5/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:07 · **For:** Automators · **Classroom version:** 90 minutes

When a program calls a model, the program becomes its harness. It selects the words the model sees, the service that receives them and the person who can release the result.

## What you'll learn

- Reconstruct a model call from its inputs and audit record.
- Compare three routes to a model and identify what a change of route requires.
- Explain how file access, network policy and four run controls limit a program.

## Why a working script can be hard to trust

<!-- chapter 3 ownership -->

A team copies its summary script into a second department. The copy contains a live key, the address of the old service and the name of a model due for retirement. Neither department can say which instructions produced Friday’s summary.

Each problem has a different remedy. A **secret** needs controlled access and replacement if exposed. A **setting** belongs in reviewed configuration so a change can reach all the copies. A **run record** ties the result to the exact settings used that day.

### Follow a request from the library to the reviewer

<!-- chapter 4 request -->

An **application programming interface (API)** defines how one program asks another for a service. An **endpoint** is the address that receives a request. Approval to use a chat app may exclude its provider’s API. Check the service, use case, data terms and retention policy before sending a document.

In the recording, the program retrieves a saved prompt, adds a memo, specifies a tested model version and sends the request to the configured address. The answer comes back as a draft. Follow run `0412` and identify where the model’s work ends.

<!-- figure trace -->

[Reconstruct the summary request and its audit record](https://kinvecta.github.io/ai-training/sessions/5/#trace)

### Six responsibilities of a harness

<!-- chapter 5 duties -->

Your team may rely on shared infrastructure for some controls. Identify who operates each one and what evidence they can provide.

| Responsibility | How to check run 0412 |
|---|---|
| Instructions | Retrieve version 3 of the summary prompt from the library. |
| Data | Compare the fields sent in a test request with the fields approved for this use. |
| Logging | Connect the caller, model, usage and review records using the run ID. |
| Credentials and network | Verify that the process received a key at run time and reached only the approved service. |
| Review | Match J. Ortiz’s approval to the specific draft reviewed. |
| Cost | Check how much the call consumed and whether the program can afford another. |

## Choose the route before the model

<!-- chapter 6 routes -->

The video holds the model constant and changes the endpoint. A different route can put a different party in charge of the data.

1. **Model vendor.** The application calls the maker’s API directly. Check the account’s terms and available model versions.
2. **Cloud service.** The application uses a deployment in your cloud account. Check the region, access roles and models available there.
3. **Organization gateway.** An internal service routes requests. Check which providers it can choose and what it retains in its own logs.

### When does one edit suffice?

<!-- chapter 7 settings -->

Keep the **endpoint** in reviewed configuration. **Pin the version** to a tested release when available, since a name such as `latest` may change its target. Use **one internal request format**, translating fields at the connection to each provider. Enforce a **list of allowed destinations** through network policy.

Changing one setting works when the second route is already authorized and tested. Run the same fictional memo through both routes. Check authentication, the fields each service received, the facts in both drafts and the usage records. Even a successful authenticated request leaves the other three checks open.

## What a container can reach

<!-- chapter 8 boundaries -->

A **container image** packages code and dependencies. A **container** runs that image with specific permissions. The recording places the reviewed libraries, code and saved prompt inside the image. A secrets store supplies a key at run time.

Three different decisions determine what can leave the machine.

- **File access.** A bind mount makes a host file or folder visible to the container. A read-only mount protects the original from edits. The program can still copy its contents.
- **Network access.** Docker normally allows outgoing connections. The single exit shown in the video requires an enforced network policy. Test that the approved call succeeds and a call to an unrelated test destination fails.
- **Request contents.** Build the request from approved fields. The service receives whatever your application includes, even when the destination is correct.

### What left the museum?

A museum educator asks for a 40-word label. The model service is approved for public catalog fields. A fictional run succeeds, but the educator spots a donor’s name in the draft. Where did it come from?

| Evidence from run 18 | What it tells you |
|---|---|
| The input folder was read-only. | The program could still read the entire catalog export, including donor notes. |
| The network log shows one call to the approved service. | The destination check passed. It says nothing about the fields sent. |
| The request contained the entire row. | The application sent the donor notes along with the title, artist and year. |

**Fix the export first.** Build a new record from just the three public fields. Test with a fictional note containing `SAMPLE-18`. Inspect the outgoing request in the test environment. It should contain all three fields and no marker. Checking the label alone could miss the disclosure.

The same distinction matters in a call center. Compare the two paths below. If both logs hide the phone number, what evidence would distinguish them?

<!-- figure diagram -->

[Track a callback number from the transcript to the API](https://kinvecta.github.io/ai-training/sessions/5/#diagram)

## Four controls for each run

<!-- chapter 9 controls -->

1. **Supply the key at run time.** Restrict access to the process that needs it. Keep it out of source files, images, prompts and logs.
2. **Record the tested model version.** Test a replacement on the same inputs before you switch.
3. **Keep an audit record.** Record the run ID, caller, time, prompt and model versions, usage, outcome and review decision. Use protected references to documents and drafts when raw text would expose private data.
4. **Enforce limits before the next call.** A rate limit bounds requests per period. A budget alert tells someone about spending. To stop work, the app must check and reserve enough budget for a call or decline it.

Run `0412` shows roughly 2,100 input tokens and 400 output tokens. With illustrative prices of $2 and $8 per million tokens respectively, the estimate is **(2,100 × 2 + 400 × 8) / 1,000,000 = $0.0074**. Identical totals of 2,500 tokens can cost different amounts because the input and output rates differ.

**Audit the recording.** The request diagram labels the model `model-2026-09`, while the run record for `0412` shows `pinned-2026-09`. Could both names refer to one version? Look up the gateway’s version mapping at the time of the call. Until you have it, record the discrepancy and leave the version unverified.

**Two clocks for a retry.** The request counter looks back over a time window. The run budget lasts for the entire job. Waiting can free a request slot, but it cannot refund a charge. A timeout leaves the cost uncertain. Keep the reservation until a usage record resolves it.

### How far can you go with an API?

<!-- chapter 10 stages -->

The course starts with manual chat at stage 1. A program making one approved model call reaches stage 2. Scheduling that call, checking the draft and waiting for review gives you a stage 3 workflow. Stage 4 adds model requests for tools. At stage 5 an agent can choose its next action and draw on reusable skills. The weekly summary needs only the first three stages.

## Rule of thumb

<!-- chapter 11 rule -->

> **Call it from code. Keep the endpoint in config. Seal it in a container.**

“Seal it” is a design goal. Check the deployed permissions every time you reuse a scanned image in a new environment.

## Exercise from the recording

<!-- chapter 12 exercise -->

### A · Find five problems in six lines

Only the renewal clause of a contract may go to the model. The variable `doc` contains the whole contract. Read the pseudocode from the slide with a fictional key. Identify the five lines you would change before running a test.

```text
1  API_KEY = "example-only"
2  url = "https://api.vendor.example/v1"
3  model = "latest"
4  prompt = "Summarize this: " + doc
5  reply = send(url, API_KEY, model, prompt)
6  print(reply)
```

<!-- figure tasks -->

[Review the five design decisions and compare fixes](https://kinvecta.github.io/ai-training/sessions/5/#tasks)

### B · Specify the weekly contract service

Sketch a container. Label what runs inside, its sole permitted model endpoint, the source of the key, the audit fields and the rate and cost limits. Then mark where a missing renewal clause would interrupt the run.

<details><summary>Compare your design</summary>

Package the reviewed code, libraries and prompt. Provide only the approved clause as read-only input. If extraction fails, stop for a person before any model call. Supply a short-lived key at launch and restrict outbound traffic to the approved gateway.

Log the caller, run ID, timestamp, versions, usage, outcome and reviewer. An illustrative policy allows two requests per minute and $1 per run. Count retries and reserve the maximum estimated cost of each request before sending. A timeout leaves the final charge uncertain.

</details>

## Check your understanding

<!-- chapter 13 check -->

1. Which six jobs must the team cover when it replaces a chat app with its own program?
   <details><summary>Answer</summary>Manage instructions, data handling, logging, credentials and network access, review and cost.</details>

2. Which three routes might reach the same model?
   <details><summary>Answer</summary>The vendor’s API, a cloud deployment and an organization gateway.</details>

3. Why choose the route first?
   <details><summary>Answer</summary>It determines which service receives the data and which terms apply. Choose a model available through a route approved for that use.</details>

4. What does configuring the endpoint separately buy you?
   <details><summary>Answer</summary>One reviewed setting can redirect compatible clients. Test credentials, field mappings, response handling and network policy for the new route.</details>

5. How can a container with one allowed endpoint and a read-only input still disclose a donor’s name?
   <details><summary>Answer</summary>The program can read a private field and send it to the permitted address. Limit the input and inspect a test request.</details>

6. Which four controls would let you explain why the application stopped after two calls?
   <details><summary>Answer</summary>Check the runtime credential, pinned model version, audit log and enforced limits. The log should distinguish a denied credential from a budget decision or an unavailable version.</details>

## What changes when the call repeats?

<!-- chapter 14 bridge -->

A single approved request can produce a useful draft. Next Monday, one contract may be missing or arrive twice. Session 6 adds a schedule, input checks, review and delivery to make that recurring work testable.

## A stage 2 practice environment for facilitators

<!-- chapter 15 sandbox -->

Start each group with a scanned image, fictional documents and a library of prompts with expected results. Issue separate low-limit training keys. Test file and network restrictions before class. Revoke the credentials and reset the environment between groups.

## Key terms

| Term | Plain-language meaning |
|---|---|
| API | An interface for software to request a service and receive a response. |
| Endpoint | The address that receives a request. |
| Gateway | A service between an application and one or more providers that can enforce shared policies. |
| Pinned version | An explicit version identifier where the provider offers one. Check retirement dates and test replacements. |
| Container | An isolated process with its own view of files and networking. Its permissions depend on its configuration. |
| Bind mount | A host file or directory shared with a container. Docker allows writes by default on these mounts. |
| Allowlist | A list of permitted destinations. A network control must enforce it. |
| Secrets store | A service that controls access to credentials such as API keys. |
| Audit log | A record of who did what, when and with what result. |
| Budget alert | A notification at a spending threshold. A hard limit must also stop new requests. |

## Try it

**Review a sample design (5 minutes).** Use this fictional pseudocode on paper. Only the renewal clause is approved for summarization. The variable `doc` holds the entire contract. Propose a fix for each of lines 1, 2, 3, 4 and 6.

```text
1  API_KEY = "example-only"
2  url = "https://api.vendor.example/v1"
3  model = "latest"
4  prompt = "Summarize: " + doc
5  reply = send(url, API_KEY, model, prompt)
6  print(reply)
```

<details><summary>Compare your five fixes</summary>

- **Line 1.** Obtain the key from a secrets store at run time.
- **Line 2.** Load the approved endpoint from configuration.
- **Line 3.** Specify a tested version when available.
- **Line 4.** Extract only the authorized clause before calling the model. If you cannot identify it, stop for review. Pass it separately from the approved instructions.
- **Line 6.** Route the draft to an authorized reviewer. Printing the whole reply can expose sensitive text in logs.

</details>

**Reconstruct run 27 (6 minutes).** The contract folder is read-only. Network policy permits only the approved gateway. The app allows two outbound model requests per run. Every request sent uses one slot, even if the response never arrives. Local blocks use none.

Read these events in order. For each, record the decision, the control responsible and the number of requests left.

1. The program tries to save a draft in the input folder.
2. It sends the renewal clause to the gateway. The request times out.
3. It tries a backup address outside the allowed network route.
4. It retries through the gateway and receives a draft.
5. The reviewer requests a shorter draft from the same service.

<details><summary>Check the request counter</summary>

1. **2 left.** The read-only mount blocks the write.
2. **1 left.** The request went out. A timeout leaves the service’s processing status unknown.
3. **1 left.** Network policy blocks the backup route locally.
4. **0 left.** The retry uses the last slot. Send the draft to review.
5. **0 left.** The counter prevents another call. The reviewer can edit by hand. The log should show two requests sent and one reply received. It cannot establish the final bill.

</details>

## Further reading

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) explains what to exclude from logs and how to test for accidental disclosure.
- [Docker networking](https://docs.docker.com/engine/network/). See the default bridge and outbound connectivity.
- [Docker bind mounts](https://docs.docker.com/engine/storage/bind-mounts/). Check the default write access and read-only option.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html). Review storage, access and rotation of credentials.
- [Anthropic’s SDK compatibility guide](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk). A concrete example of provider-specific feature differences.
- [Google Cloud budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets). Compare alerts with enforced spending caps.

## Chapters

- 0:00 Welcome: who owns the controls?
- 0:27 What you'll be able to do
- 0:46 Three problems that start when code calls the model
- 1:14 Through the API, your code becomes the harness
- 1:43 Six jobs your code now owns
- 2:10 Three front doors to the same model
- 2:40 Four habits: keep the endpoint in config
- 2:57 Sealed in a container, one way out
- 3:30 The four run controls
- 3:56 What you can do today
- 4:16 The rule of thumb
- 4:30 Exercise: read it, then box it
- 5:02 Check your understanding
- 5:29 Next: building workflows (Session 6)
- 5:46 For facilitators: the Stage 2 sandbox

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 5 - APIs, Endpoints and Containers - transcript.txt`](transcript/Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%205%20-%20APIs%2C%20endpoints%20y%20contenedores/)
