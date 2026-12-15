# Session 4 · Tokens, context and how AI finds your data

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/YGxlkAdf1RQ) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data%20-%20transcript.txt)

<a href="https://youtu.be/YGxlkAdf1RQ"><img src="thumbnail.png" width="560" alt="Watch Session 4: Tokens, context and how AI finds your data"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/4/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:59 · **For:** Everyone · **Classroom version:** 90 minutes

An answer depends on the evidence the application puts in the request. Tokens measure how much fits. Retrieval determines which parts of your files and records reach the model.

## What you'll learn

- Read a token count and budget for a response.
- Calculate the cost of a multi-turn conversation and test a caching assumption.
- Choose among six ways to retrieve evidence and verify who can see it.

## What did the application send?

<!-- chapter 3 request -->

Suppose the summary from Session 3 leaves out the Friday report. You can see the entire memo in the chat. The model may have received an excerpt, a summary of an earlier exchange or the original document. Inspect the actual request or the application’s evidence log before deciding what failed.

The recording connects three complaints to that inspection. An unexpected bill calls for counting repeated input. A forgotten detail calls for checking which turns survived. A missing table calls for checking whether retrieval preserved the rows and column labels. Each problem needs a different correction.

## How a tokenizer divides text

<!-- chapter 4 units -->

A **tokenizer** maps text to units in a model’s vocabulary. A token can contain a word, part of one, a space or a punctuation mark. About four characters per token is a rough estimate for some English prose. Names, languages, codes and punctuation change the ratio.

The recording illustrates “The quarterly report is due Friday.” with eight pieces. Read the blocks from left to right. The dots inside the blocks below stand for spaces.

`The` `·quarter` `ly` `·report` `·is` `·due` `·Friday` `.`

The shorter line `PO-2026-0412: $41,250.00` takes fourteen pieces in the illustration. The split within `0412` is one reason character counts mislead. A second tokenizer in the demonstration counts nine tokens for the original sentence. Use the counter for your target model and confirm actual usage after a run.

### Which counts belong on the bill?

<!-- chapter 5 usage -->

Count each unit once at the applicable rate. A usage report can show a total with subtotals beneath it, so adding every line can double-count work.

| Category | What to look for |
|---|---|
| Input | System instructions, tool descriptions, earlier messages, retrieved material and the current question. |
| Cached input | A repeated beginning of the request, called a prefix, may qualify for a discounted rate. Split it out of total input when the report includes it there. |
| Output and reasoning | Some services include internal reasoning in billed output. A short visible answer can represent many more generated tokens. |
| Images and audio | Check how the provider measures each type of media and which input or output rates apply. |
| Search and tools | Creating **embeddings**, numerical representations for similarity search, can incur indexing charges. Some tools also charge per call. |

## How much evidence can fit?

<!-- chapter 6 capacity -->

The **context window** limits what a model can process in one request. In the recording’s example, instructions, tool definitions, history, retrieved documents and the new question all share space with the answer. Check the model’s separate input and output limits as well as any combined limit.

Consider an illustrative **4,000-token** combined window. Instructions and the question take 600 tokens. Set aside 1,000 for the reply. The remaining 4,000 − 600 − 1,000 = **2,400 tokens** can hold eight equal passages of at most **300 tokens each**, including their citations. At 350 each, you need 400 more tokens than the window allows.

Reserving 1,000 tokens helps plan capacity. The actual output count depends on what the model generates. A cache discount can reduce the price of repeated input while that input still occupies the same space.

### Why does the third question cost more?

<!-- chapter 7 conversation -->

The video shows an application that resends the conversation on each turn. Each answer becomes part of the next input. Other applications may select, shorten or summarize history. Follow the three requests in the video. Assume no cache discount for the first calculation.

<!-- figure trace -->

[Follow the three turns and total their token counts](https://kinvecta.github.io/ai-training/sessions/4/#trace)

The last call uses **4,100 input tokens**. The whole exchange uses **1,200 + 2,600 + 4,100 = 7,900 input tokens** and **3 × 300 = 900 output tokens**. Using the last call alone would miss 3,800 input tokens from the first two requests. This example uses a different context window large enough for each request.

Suppose each million input tokens costs $2 and each million output tokens costs $8. These fictional rates exclude extra fees. For 1,000 conversations per month, the input costs 7.9 × $2 = **$15.80** and the output costs 0.9 × $8 = **$7.20**. The total is **$23.00**. Input accounts for most of the bill here because of its volume. Another workload can reverse that result.

**Compare one change at a time.** Start with the same output length and volume. Caching 1,000 input tokens at these rates saves $1.50 per 1,000 runs. Removing the same 1,000 tokens saves $2.00, but the model loses that context. Check the revised answer against a known case before adopting the shorter version.

### Six decisions that depend on token counts

<!-- chapter 8 tradeoffs -->

1. **Cost.** Multiply usage in each price category by its rate and the number of runs. Include retries.
2. **Capacity.** Decide which evidence must fit before allocating space to optional examples.
3. **Speed.** Measure time to the first token and time to completion. Generating a long answer can dominate the second.
4. **Rate limits.** Test the busiest minute. Concurrent jobs can exceed a service’s token or request allowance even when every call fits.
5. **Quality.** Check whether the model uses a required exception when it appears deep in a long document. A passage can fit and still be overlooked.
6. **Switching models.** Count and evaluate the same workload again. The tokenizer, rates and limits can all change.

Start a new chat when the topic changes. For a related question, preserve the facts and source references needed to answer it. Compare the effect on accuracy as well as cost.

## How the application finds evidence

<!-- chapter 9 retrieval -->

In **retrieval-augmented generation (RAG)**, the application finds material and supplies it as context for the answer. The model can propose a search. The surrounding software, or harness, controls which searches run and what evidence comes back.

The recording asks which vendors scored lowest on site safety last quarter. Four searches run in parallel.

| Search | Returned evidence | What it establishes |
|---|---|---|
| Semantic | A passage about safety lapses on page 4 of a memo | Related observations, even when the wording differs. |
| Keyword | The identifier `VND-0412` | An exact code to check against the vendor register. |
| Structured | Three rows from a scores table | Values to compare after checking dates, units, missing vendors and ties. |
| Multimodal | A chart on scanned page 7 | A visual cross-check once the axes and labels are clear. |

The illustrated answer names **Vendor C at 2.1 out of 5**. To verify “lowest,” inspect the scores of all eligible vendors for that quarter. The memo can explain an incident. A mention of a safety lapse alone cannot establish a ranking.

### Six ways to get material into context

<!-- chapter 10 methods -->

The six approaches can work together. The choice depends on whether the answer requires complete coverage, a particular record, a calculation or a visual relationship.

1. **Full context.** Include a short authorized document in full when every clause matters and it fits.
2. **Semantic search.** Find passages by meaning, often by comparing embeddings. Similarity can surface paraphrases.
3. **Keyword search.** Look for distinctive terms. For a precise identifier, use an exact-match field when available.
4. **Agentic search.** Let a model choose successive searches through approved files when the next step depends on a result. Set limits and check the files it used.
5. **Structured query.** Filter rows and compute counts or sums using the fields in a table. Check date ranges, currency and duplicate rows.
6. **Multimodal retrieval.** Retrieve a page or image when spatial layout carries meaning. Verify labels and connections against the original.

An **index** can store passages, metadata and embeddings derived from protected documents. Apply the user’s permissions before returning results. Test a permission change by verifying that a revoked document disappears from snippets, citations and answers to fresh requests.

### Which source settles which question?

<!-- chapter 11 sources -->

For prose, combine meaning with exact terms to find the current policy. For live inventory, use an approved connection to query the current records. A single question can require both.

### How many cameras can the library lend today?

At 10 a.m., a librarian asks, “Can a visitor borrow two cameras from the North branch today?” A search result says the branch owns six. The answer needs two more pieces of evidence.

| Source in this fictional example | What to retrieve | What it tells you |
|---|---|---|
| Equipment register at 10 a.m. | Filter by North branch and camera. Count each asset once by status. | 2 on loan, 1 under repair and 3 available. The counts sum to 6. |
| Current lending policy | Look for “visitor,” “camera” and “equipment loan.” Check the effective date and exceptions. | “Visitors may borrow one camera at a time.” |

**Answer.** A visitor can borrow at most one camera under this policy. Three were available at 10 a.m. Check availability again before promising a pickup.

**Use the same approach elsewhere.** Split “how many are available?” from “how many are allowed?” Give the model the timestamped counts and the relevant policy passage. The answer needs no borrower names or complete loan history.

Now apply that reasoning to trip records. A data dictionary defines what a column measures. Decide whether adding more rows or adding a definition would better resolve an ambiguous zero.

<!-- figure diagram -->

[Compare two ways to interpret a recorded tip of zero](https://kinvecta.github.io/ai-training/sessions/4/#diagram)

## Rule of thumb

<!-- chapter 12 rule -->

> **Send less. Cache what's stable. Fetch with the finder that fits.**

## Exercise from the recording

<!-- chapter 13 exercise -->

### A · Count a month of requests

On an approved tool, measure one non-sensitive prompt with its source material. Record input, output and monthly frequency. If you have just a tokenizer, label output as an estimate. Without a service, use the three-turn conversation above.

Assume 1,200 tokens on turn 2 and 2,600 on turn 3 qualify as cached input at **$0.50 per million**. The remaining tokens keep their original rates. Ignore cache write and storage fees. What would 1,000 conversations cost? Which assumption would you verify first?

<details><summary>Check your bill</summary>

3,800 of 7,900 input tokens per conversation receive the discount. For 1,000 conversations, regular input costs 4.1 × $2 = $8.20, cached input costs 3.8 × $0.50 = $1.90 and output still costs $7.20. The new total is **$17.30**, a saving of **$5.70**.

Check the reported cache hits. A changed prefix, minimum length or expired entry can reduce reuse. Include any storage or write fees in a real estimate. If you shorten the prompt instead, retest the answer against the source.

</details>

### B · Choose a retrieval method for six questions

Choose the evidence for the first five questions. For each, identify a case where the other method might help with a different part of the task.

<!-- figure tasks -->

[Match five questions to the evidence they need](https://kinvecta.github.io/ai-training/sessions/4/#tasks)

**Sixth question.** You need a summary of a three-page brief. The recommendation is on page 1 and its only exception is on page 3. The approved document fits. Would you send the best-matching paragraph or all three pages?

<details><summary>Compare your reasoning</summary>

Include the whole brief, ask for the recommendation and any conditions with page references, then check both pages. If the result loses the exception, you have evidence that the failure occurred even with the source available.

</details>

## Check your understanding

<!-- chapter 14 check -->

1. Can you count tokens reliably by dividing characters by four?
   <details><summary>Answer</summary>That is a rough estimate for some English prose. Check the actual text with the target tokenizer.</details>

2. Why can a later chat turn cost more?
   <details><summary>Answer</summary>Prior questions and answers can reappear as input. The cost depends on retained history, output length and actual discounts.</details>

3. What shares the combined context window?
   <details><summary>Answer</summary>Instructions, tool definitions, history, documents, the new question and generated output all need space.</details>

4. What does a cache hit change?
   <details><summary>Answer</summary>It can reduce the cost of processing a repeated prefix. That prefix still counts toward context capacity.</details>

5. Which methods could support an invoice audit?
   <details><summary>Answer</summary>Use exact identifiers to locate invoices, a structured query to total eligible payments by currency and semantic search to locate the policy on exceptions.</details>

6. Why test an index after removing a user’s access?
   <details><summary>Answer</summary>The indexed material may outlast a permission change at the source. Verify that the application excludes it from that user’s results.</details>

## Who controls the request when your code sends it?

<!-- chapter 15 bridge -->

The library example needed a count and a policy passage. If you write a program to send those two items, where will the request go and how will you confirm that borrower names stayed out? Session 5 follows the request through an API endpoint and a container’s network controls.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Tokenizer | The rules and software that break text into tokens. |
| Input and output | What the model receives and generates. Rates vary by model and service. |
| Context window | The amount of information a model can process in a request. |
| Cache | Saved computation for reuse, such as processing the same beginning of a request. |
| Reasoning tokens | Tokens some models use for intermediate work. Check how the service counts and charges for them. |
| Embedding | A numerical representation used to compare items by similarity. |
| Semantic search | Finding related passages by meaning, even when wording differs. |
| Keyword search | Finding terms in indexed text. For an exact ID, prefer a dedicated field with an exact-match filter. |
| Structured query | A request over specific fields, such as summing invoice amounts by currency. |
| RAG | Retrieval-augmented generation. The system adds retrieved material to the context used to generate a response. |

## Try it

**Calculate a monthly estimate (7 minutes).** Use these fictional rates, with no caching or extra fees. Each request uses 1,200 input tokens and 300 output tokens. Input costs $2 per million tokens and output costs $8 per million. Your team makes 1,000 requests. What is the total? How much would you save by cutting 300 input tokens per request? Would cutting 75 output tokens instead save more or less?

<details><summary>Show the calculation</summary>

- Input costs 1,200 × 1,000 ÷ 1,000,000 × $2 = $2.40.
- Output costs 300 × 1,000 ÷ 1,000,000 × $8 = $2.40.
- The total is $4.80. With 900 input tokens and unchanged output, it becomes $4.20. You save $0.60.
- Cutting 75 output tokens also saves $0.60 because the output rate is four times the input rate. Try both versions on the same examples. Reject a shorter answer if it drops a required exception.

</details>

**Fit the evidence into the window (8 minutes).** A travel coordinator asks whether a visitor can claim a $95 rail ticket. This fictional model has a combined limit of 2,000 tokens. Instructions, the question and tool descriptions use 600. Reserve 300 for the reply. The following passages are authorized. Their sizes include source labels.

| Passage | Tokens | Evidence |
|---|---|---|
| A | 700 | Current policy, section 2. Rail fares up to $100 are reimbursable, subject to section 5. |
| B | 350 | Current policy, section 5. Visitors need written approval before booking. |
| C | 300 | Last year’s guide. Rail fares up to $80 qualify. |

Choose the passages, calculate the unused capacity and draft a reply. What should the search do if it initially returns only A and C?

<details><summary>Check the arithmetic and the condition</summary>

You can send 2,000 − 600 − 300 = **1,100 tokens** of evidence. A and B use 1,050, leaving 50. All three would exceed the limit by 250. Follow A’s reference to section 5 of the same policy version. C is shorter than B but cannot establish the current exception.

“The $95 fare is within the $100 limit in section 2. Section 5 requires written approval before booking. Do you have a dated approval?” Without it, eligibility is still unconfirmed.

</details>

**Match the six tasks from the video.** Pick a way to retrieve the evidence for each one before opening the answer.

Find the current remote work policy, locate ticket `INC-20418`, total approved invoices by vendor, identify a manager on an org chart, trace retry logic in code and summarize a short brief.

<details><summary>Compare retrieval choices</summary>

1. Combine keyword and semantic search for the current remote work policy. Check the effective date.
2. Filter by exact ticket ID `INC-20418` and verify the account.
3. Use a structured query to sum approved invoices by vendor, separating currencies and checking for duplicates.
4. Retrieve the original org chart image and inspect the reporting lines.
5. Search by symbol or let an authorized agent trace retries through the current code and tests.
6. Include the entire short brief if permitted and within the limit. Check the summary against it.

</details>

## Further reading

- [OpenAI’s token counting guide](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) explains why counts vary across languages and models.
- Anthropic documents [context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) and [prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) for its models.
- [Liu et al., Lost in the Middle](https://arxiv.org/abs/2307.03172) tested how the position of relevant information affected performance.
- Microsoft documents [hybrid search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview) and [document-level permissions](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview) in Azure AI Search.
- [PostgreSQL’s guide to aggregate functions](https://www.postgresql.org/docs/current/tutorial-agg.html) shows how to filter rows before counting them by group.

## Chapters

- 0:00 Welcome: what can the model see?
- 0:30 What you'll be able to do
- 0:49 Three complaints, one root cause
- 1:16 What a token is
- 1:48 Types of tokens
- 2:19 The context window budget
- 2:52 Why long chats cost more
- 3:19 Six reasons tokens matter
- 3:46 How AI finds your data
- 4:23 Six ways AI fetches data
- 4:58 Match the finder to the data
- 5:25 The rule of thumb
- 5:37 Exercise: count it, then find it
- 6:14 Check your understanding
- 6:37 Next: APIs, endpoints and containers (Session 5)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 4 - Tokens, Context and How AI Finds Your Data - transcript.txt`](transcript/Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos/)
