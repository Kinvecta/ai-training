# Session 5 · APIs, endpoints and containers

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/LbK3n2ddfek) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers%20-%20transcript.txt)

<a href="https://youtu.be/LbK3n2ddfek"><img src="thumbnail.png" width="560" alt="Watch Session 5: APIs, endpoints and containers"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/5/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/5/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:07 · **For:** Automators · **Classroom version:** 90 minutes

An approved service receives a private note. How can that happen if the application contacted only the right address? Trace the files, fields and network request.

## What you'll learn

- Compare three ways to access a model through an API.
- Identify the controls your application needs around a model call.
- Check both the destination and the data that crosses the network.

## Rule of thumb

> **Call it from code. Keep the endpoint in config. Seal it in a container.**

“Seal it” describes a design goal. Docker enables outgoing connections by default. Your team must restrict network access and decide which files to share.

## Key ideas

- Your software becomes the harness around the model. Assign responsibility for instructions, data handling, logging, credentials and network access, human review and spending limits.
- Consider the model vendor, a cloud provider or an internal gateway. Check approval for the data, retention terms and available model versions for each service. An approval for the chat app may exclude the API.
- Keep the endpoint in reviewed configuration. When you change providers, check credentials, request fields, limits and response formats. Run the same sample tasks before switching.
- Give the container only the files it needs. Share inputs as read-only when possible. Enforce outbound restrictions with network controls and check that an unapproved destination is blocked.
- Supply keys at run time. Record the run ID, prompt and model versions, usage and review decision. Keep keys and sensitive text out of logs. Set limits on calls and spending, and check which limits actually stop work.

### What left the museum?

A museum educator asks for a 40-word label. The model service is approved for public catalog fields. A fictional run succeeds, but the educator spots a donor’s name in the draft. Where did it come from?

| Evidence from run 18 | What it tells you |
|---|---|
| The input folder was read-only. | The program could still read the entire catalog export, including donor notes. |
| The network log shows one call to the approved service. | The destination check passed. It says nothing about the fields sent. |
| The request contained the entire row. | The application sent the donor notes along with the title, artist and year. |

**Fix the export first.** Build a new record from just the three public fields. Test with a fictional note containing `SAMPLE-18`. Inspect the outgoing request in the test environment. It should contain all three fields and no marker. Checking the label alone could miss the disclosure.

## Follow one request from code to review

A developer pastes a key into a script. Another person copies the script for a second department. Now a credential is circulating, two versions of the prompt exist and nobody knows which produced last Friday’s summary. The recording’s six responsibilities give you a way to reconstruct that run.

| Responsibility | Evidence to look for |
|---|---|
| Instructions | The program loaded the reviewed summary prompt, version 3, from the team library. |
| Data | The request included only the approved portion of the memo. |
| Logging | Run `0412` connects the caller, prompt, model and usage records. |
| Credentials and network | The process obtained a key at run time and used the approved route. |
| Review | A named reviewer compared the returned draft with the memo and recorded a decision. |
| Cost | The application checked the remaining allowance before permitting another call. |

The sample log shows about 2,100 input tokens and 400 output tokens. That adds up to 2,500 tokens. To estimate cost, price the two counts separately under the service’s terms. A rate limit restricts calls over time. A spending limit must also account for the size and price of each call.

## When can you switch with one edit?

The 2026 demonstration changes a setting to route a request directly to the model vendor, through a cloud account or through the organization’s gateway. Its model identifiers are illustrative. Compare each route’s data terms, available versions, pricing and approvals before choosing.

Keep one internal request format. If a provider expects different fields, translate them at the point of connection. One edit works only after the new connection, credentials, network rules and response handling have been tested. Run the same fictional memo through both routes and compare the facts and usage records.

## Prepare the Stage 2 practice environment

Start each group with a scanned container image, reviewed dependencies, a small prompt library with tests and fictional documents. Restrict the training network and issue low-limit keys separately. Verify that the model endpoint works, unrelated destinations are blocked and unrelated host files are unavailable. Revoke training keys and reset the environment between groups.

One approved call is Stage 2. A script that repeats it on a schedule with checks and review can take you to Stage 3 without giving the model control over the next step.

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

## Check your understanding

1. How can a read-only folder still expose private data?

   <details><summary>Answer</summary>The program can copy readable fields into a request. Limit the files it sees and the fields it sends.</details>

2. Name three possible routes to a model.

   <details><summary>Answer</summary>The vendor API, a cloud provider and an internal gateway.</details>

3. Can you use an API because the chat app was approved?

   <details><summary>Answer</summary>Check the approval for that API, data type and use. Terms and retention may differ.</details>

4. Why keep the endpoint in configuration?

   <details><summary>Answer</summary>You can change the address without editing application code. A new provider may still require code changes and testing.</details>

5. What stops a container from reaching other services?

   <details><summary>Answer</summary>An enforced network policy. Docker permits outbound connections by default.</details>

6. Will an alert stop a fourth call?

   <details><summary>Answer</summary>An alert only notifies someone. The application or service must enforce the limit.</details>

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
