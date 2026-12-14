# Session 4 · Tokens, context and how AI finds your data

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/YGxlkAdf1RQ) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data%20-%20transcript.txt)

<a href="https://youtu.be/YGxlkAdf1RQ"><img src="thumbnail.png" width="560" alt="Watch Session 4: Tokens, context and how AI finds your data"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/4/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/4/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 6:59 · **For:** Everyone · **Classroom version:** 90 minutes

A search result can tell you how many cameras a library owns. To promise one to a visitor, you need a current count of what is available and the rules for lending it.

## What you'll learn

- Estimate input and output costs separately using a worked example.
- Explain why context limits, chat history and caching can affect results and cost.
- Choose a retrieval method and check whether the user may see the results.

## Rule of thumb

> **Send less. Cache what's stable. Fetch with the finder that fits.**

## Key ideas

- **Count for the model you use.** A token is a unit of text. Four characters per token is a rough guide for some English prose. The language, punctuation, numbers and model’s tokenizer can change the count. Use the model’s counter for planning. For a usage-based bill, multiply the recorded count in each category by its own rate, then add any separate fees.
- **Leave room for the answer.** Instructions, tool definitions, conversation history, documents and the question can all occupy context. Check the model’s input, output and combined limits where applicable. A long request may be rejected, shortened or summarized. A passage can fit and still be overlooked.
- **Read the usage breakdown.** Reusing more history can increase the input billed per turn. Apps may also summarize history or select relevant turns. Reusing a cached opening section can lower the input charge. That text can still occupy space in the context window. Check minimum lengths, expiration, write fees and storage fees before assuming savings.
- **Match the source to the question.** Use a structured query for totals and verify filters, date ranges and units. Combine keyword and semantic search when wording varies. Check the source document, date and relevant passage before relying on a retrieved answer.
- **Respect access.** An index can contain text, metadata or numerical representations of documents. Enforce the user’s access rights before returning results. Test that removing access to a source also stops its contents from appearing in search results.

### How many cameras can the library lend today?

At 10 a.m., a librarian asks, “Can a visitor borrow two cameras from the North branch today?” A search result says the branch owns six. The answer needs two more pieces of evidence.

| Source in this fictional example | What to retrieve | What it tells you |
|---|---|---|
| Equipment register at 10 a.m. | Filter by North branch and camera. Count each asset once by status. | 2 on loan, 1 under repair and 3 available. The counts sum to 6. |
| Current lending policy | Look for “visitor,” “camera” and “equipment loan.” Check the effective date and exceptions. | “Visitors may borrow one camera at a time.” |

**Answer.** A visitor can borrow at most one camera under this policy. Three were available at 10 a.m. Check availability again before promising a pickup.

**Use the same approach elsewhere.** Split “how many are available?” from “how many are allowed?” Give the model the timestamped counts and the relevant policy passage. The answer needs no borrower names or complete loan history.

## Follow three chat turns and one search

**Read the token counts.** The slide splits “The quarterly report is due Friday.” into eight tokens and a purchase order code plus an amount into fourteen. These are illustrations. Codes and punctuation can split into many small pieces. A different tokenizer can split the same sentence differently.

The video shows an app that resends the conversation with each request. Read across each row, then add the columns to estimate the entire exchange.

| Turn | What goes in | Input tokens | Output tokens |
|---|---|---|---|
| 1 | Instructions and first question | 1,200 | 300 |
| 2 | Previous exchange and new question, plus instructions | 2,600 | 300 |
| 3 | Both exchanges and new question, plus instructions | 4,100 | 300 |
| **Total** | **Three requests** | **7,900** | **900** |

The last request alone misses 3,800 input tokens from earlier calls. Start a fresh chat when the topic changes. For related work, preserve the facts you need. Check how much repeated input qualified for a cache discount. Some services also charge for reasoning, images, audio, tool calls or creating embeddings for search. Compare actual charges before deciding which part to shorten.

Longer answers can take more time to generate. Many simultaneous requests can hit a limit on requests or tokens per minute even when each request fits the context window. Test at the busiest expected hour and repeat the measurements after switching models.

**Which vendor scored lowest on site safety last quarter?** The recording combines four ways to find evidence.

1. Semantic search finds a related passage on page 4 of a memo, even if it uses different wording.
2. An exact search for the vendor ID helps distinguish similar names.
3. A structured query retrieves the quarter’s scores. Check the date range, missing rows, scoring scale and ties before ranking vendors.
4. Multimodal search finds a chart on a scanned page. Inspect the axes and labels on the original.

The illustrated answer names Vendor C at 2.1 out of 5. Use the scores table to verify the ranking and the memo for context. Two other approaches complete the six in the video. Include a short authorized brief in full, or let an agent choose successive searches through approved files when one result determines where to look next.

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

## Check your understanding

1. Can you count tokens reliably by dividing characters by four?
   <details><summary>Answer</summary>That is only a rough estimate for some English text. Check with the model’s tokenizer.</details>

2. Does every turn cost more than the last?
   <details><summary>Answer</summary>No. It depends on the history included, output length, cache use and pricing plan.</details>

3. Does a long context guarantee that the model uses every detail?
   <details><summary>Answer</summary>No. Verify key details against the original even if the whole document fits.</details>

4. When might caching help?
   <details><summary>Answer</summary>When requests repeat a qualifying prefix while the cache remains valid and savings exceed any extra charges.</details>

5. How would you verify an invoice total?
   <details><summary>Answer</summary>Check the query’s filters, dates and currencies, then reconcile the total with the source records.</details>

6. Why test access after a permission change?
   <details><summary>Answer</summary>A search index can lag behind the source. Confirm that restricted records stay out of results.</details>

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
