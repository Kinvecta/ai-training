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

1. Obtain the key from a secrets store at run time.
2. Load the approved endpoint from configuration.
3. Specify a tested version when available.
4. Extract only the authorized clause before calling the model. If you cannot identify it, stop for review. Pass it separately from the approved instructions.
5. Route the draft to an authorized reviewer. Printing the whole reply can expose sensitive text in logs.

</details>

**Test the boundaries (10 minutes).** Design a weekly summary job for fictional contracts. Allow one model endpoint, one read-only input folder and at most three calls per run. Treat these as independent tests. Predict each result and name the control responsible.

1. The first call sends approved sample text to the configured service.
2. The program tries to overwrite an input.
3. It contacts a second, unapproved service.
4. It requests a fourth call after three completed calls.

<details><summary>Expected results</summary>

Allow the first call. The read-only mount blocks the write, the network policy blocks the second destination and the request counter refuses call four before sending it. Record all four decisions without storing contract text.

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
