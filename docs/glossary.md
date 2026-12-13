# Glossary

Use each session link to see the term in a worked example. The [master guide](../master-guide.pdf) collects the review questions from the recorded course.

Sessions · [1](../Session%201%20-%20What%20an%20LLM%20Is/) · [2](../Session%202%20-%20AI%20Resilience/) · [3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) · [4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) · [5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) · [6](../Session%206%20-%20Building%20Workflows/) · [7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) · [8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) · [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) · [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/)

## Models and harnesses

| Term | Meaning | Taught in |
|---|---|---|
| **LLM (large language model)** | A model trained on large amounts of language data. A typical text generator estimates what token could come next and repeats that process to produce a response. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/) |
| **Memory (in an AI app)** | Information an app saves and supplies in later conversations. This is separate from a provider using conversations to train a future model. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/) |
| **Harness** | The software around a model. It assembles context, manages tool access and can require review before an action. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/) |
| **Six types of harness** | The course groups examples into chat assistants, built-in AI features, organization platforms, coding tools, open-source agents and custom applications. These categories overlap. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/) |
| **Chatbot** | A conversational interface. In a simple chat you direct each turn. The same interface can also start a workflow or an agent. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/) |
| **Workflow** | A sequence of steps defined in advance, including any branches, retries and stopping conditions. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/), [Session 6](../Session%206%20-%20Building%20Workflows/) |
| **Agent** | A system in which a model can select its next step while it works, within the capabilities the application makes available. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/), [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **Five stages of AI use** | The course progresses from everyday chat through API calls in containers, workflows, tool calls and agents with skills. Choose the stages relevant to your role. Completing a stage grants no system permissions. | [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |

## Staying able to switch

| Term | Meaning | Taught in |
|---|---|---|
| **Model or vendor agnostic** | Designed to reduce dependence on one model or vendor. Switching providers can still require changes to authentication, data formats and tools. | [Session 2](../Session%202%20-%20AI%20Resilience/) |
| **Seven foundations** | Seven areas to review for portability are tool connections, containers, scanning, skills, software packages, the API layer and saved evaluations. | [Session 2](../Session%202%20-%20AI%20Resilience/) |
| **Eval (stored evaluation)** | Saved cases with criteria for judging the result. Compare repeated trials and include cases where the system should stop. | [Session 2](../Session%202%20-%20AI%20Resilience/) |
| **Model drift** | A change in model behavior over time on comparable inputs. Check for changes in prompts, tools and scoring before attributing a difference to the model. | [Session 2](../Session%202%20-%20AI%20Resilience/) |
| **Use-case drift** | Changes in the task, data or users that can make a previously useful prompt or test set less representative. | [Session 2](../Session%202%20-%20AI%20Resilience/) |
| **Pinned version** | An explicit version, commit or digest selected for repeatability. Check which identifiers are immutable and when a provider might retire a version. | [Session 2](../Session%202%20-%20AI%20Resilience/), [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |

## Safe everyday use

| Term | Meaning | Taught in |
|---|---|---|
| **The one rule** | Course policy requires approval for the tool, account, data and intended use. Share only what the task requires. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |
| **Data sensitivity level** | An organization’s classification of information and the handling rules that apply to it. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |
| **Briefing prompt** | Instructions that specify a role, task, audience, format and source. Ask the model to identify missing evidence. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |
| **Verification checklist** | Compare a draft with the original sources. Check figures, units, names, dates, quotes, omissions, certainty and bias. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |
| **"AI drafts, a person signs"** | The course assigns a named person responsibility for reviewing and approving the final work. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |
| **Prompt library** | A shared collection of reviewed, versioned prompts with owners, intended uses, input requirements, approved data categories and tests. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/), [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **Hallucination** | An incorrect or invented assertion presented as fact. A fluent answer can include a nonexistent source or an unsupported decision. | [Session 3](../Session%203%20-%20Safe%20Prompting%20and%20Verification/) |

## Tokens, context and finding data

| Term | Meaning | Taught in |
|---|---|---|
| **Token** | A unit a model processes, such as a word fragment or punctuation mark. Counts depend on the text, language and tokenizer. | [Session 4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) |
| **Context window** | The amount of information a model can work with in a request. Check the model’s input, output and combined limits when budgeting room for an answer. | [Session 4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) |
| **Prompt caching** | Reusing computation for a repeated opening portion of a prompt. Savings depend on eligibility, cache hits, expiration and charges for writing, reading or storing entries. | [Session 4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) |
| **Finder (course term)** | The course’s term for a way of supplying source material, such as including a document directly, searching by meaning or keyword, querying a table or retrieving an image. | [Session 4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) |
| **Search index** | An arrangement of text, metadata or numerical representations for fast lookup. Search results must respect current permissions on the source records. | [Session 4](../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/) |

## Calling the model from code

| Term | Meaning | Taught in |
|---|---|---|
| **API** | An application programming interface lets software request a service. An AI application can use it to submit input and receive a model response. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) |
| **Endpoint** | The address that receives a request. Keeping it in reviewed configuration makes address changes easier to manage. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) |
| **Three front doors** | Common routes include a vendor API, a cloud service and an internal gateway. Compare approvals, retention terms, available models and supported features. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) |
| **Six jobs your code owns** | The course asks teams to assign responsibility for instructions, data handling, logging, credentials and networking, review, and spending limits. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) |
| **Container** | An isolated process with its own view of files and networking. Docker permits outbound connections by default, and mounting a host directory can expose files to the process. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/), [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Egress allow-list** | A list of permitted outbound destinations. Enforce it with network controls and check that other destinations are blocked. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/), [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Four run controls** | The course recommends providing secrets at run time, selecting a tested version where available, recording decisions and enforcing usage limits. A budget alert alone only notifies you. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/) |
| **Audit log** | A record of who did what, when and with what result. Include identifiers, versions and approval decisions. Keep credentials and sensitive text out of the log. | [Session 5](../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/), [Session 6](../Session%206%20-%20Building%20Workflows/) |

## Workflows

| Term | Meaning | Taught in |
|---|---|---|
| **Six steps in the example workflow** | The example workflow starts on a trigger, gathers inputs, runs a saved prompt, validates the draft, requests human review and delivers the approved version. Failed checks interrupt that path. | [Session 6](../Session%206%20-%20Building%20Workflows/) |
| **Validation check** | An automatic test against a rule, such as requiring a ticket ID. A correctly formatted ID can still refer to the wrong ticket. | [Session 6](../Session%206%20-%20Building%20Workflows/) |
| **Human review gate** | A pause for an authorized person to approve a specific draft or action. In the course examples, changing the content, target or recipient requires renewed approval. | [Session 6](../Session%206%20-%20Building%20Workflows/), [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |

## Tools, MCP and prompt injection

| Term | Meaning | Taught in |
|---|---|---|
| **Tool calling** | A model can suggest an operation and arguments. The application checks policy before issuing a request, and the service must validate inputs and enforce permissions. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **Read tool / action tool** | Reads retrieve information and still require access rights. In this course, low-risk authorized reads may run automatically. Sends, changes and deletions also require a person’s confirmation. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **MCP (Model Context Protocol)** | An open protocol for connecting applications to servers that offer tools or context. Check that both sides support the needed revision, transport and features. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/), [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Host, client, server** | The host application manages one or more MCP clients. Each client communicates with a server that provides capabilities and enforces its own access controls. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Tools, resources, prompts** | Optional server capabilities. Tools perform operations, resources expose data and prompts provide reusable templates. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/), [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Tool definition** | A name and input schema, often accompanied by a description and optional annotations. The server must validate inputs and permissions. Annotations are hints. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Prompt injection** | Input that steers a model away from the intended task. It can distort a summary even when the model has no tools or private data. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **Indirect prompt injection** | Misleading instructions that reach a model through material it reads, such as a document, email or tool result. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **Three conditions for a data leak** | One data-leak scenario combines access to private information, untrusted content and an outbound channel. Other forms of prompt injection can cause harm without all three. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **Layered defenses** | Combining limited permissions, confirmation, output checks, network restrictions and review of external code reduces risk. A misleading instruction may still affect the model. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/) |
| **Least access (least privilege)** | Giving each tool, credential or agent only the permissions its task requires. | [Session 7](../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/), [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **stdio / Streamable HTTP** | Two standard MCP transports. With stdio a client exchanges messages with a subprocess through standard input and output. Streamable HTTP carries messages over HTTP to a local or remote server. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Multi-round-trip request** | In the lab, the server requests more input and the client can resubmit with a response. A client may respond automatically. A positive response alone cannot establish who approved an action. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **Token passthrough** | Forwarding a client’s access token to a downstream API. MCP forbids this practice. Verify that the incoming token was issued for the MCP server and obtain separate credentials for downstream access. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |
| **OAuth 2.1** | The authorization framework referenced by MCP for protected HTTP services. Access tokens authorize requests within a scope. A service must still check access to each record and operation. | [Deep Dive A](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/) |

## Agents, skills and the program

| Term | Meaning | Taught in |
|---|---|---|
| **Skill** | Reusable instructions with optional scripts, templates and references. In the Agent Skills format, a host can read the name and description before loading the full `SKILL.md` file. | [Session 1](../Session%201%20-%20What%20an%20LLM%20Is/), [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **"Treat every skill like code"** | Review the source, files and dependencies, test the skill, record the approved version and restrict who may install or update it. | [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **Skill + tools + model** | The skill describes a method, tools retrieve data or perform actions, and the model can propose steps or draft content. Results can vary between runs. | [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **Guardrails** | Controls an application implements, such as limits on tools, attempts and cost, plus checks on permissions and approval. An agent needs these controls configured explicitly. | [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |
| **Pilot measures** | Compare time per task, correction rates and unwanted actions against a baseline on similar work. Track adoption separately. A small pilot alone cannot establish what caused a change. | [Session 8](../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/) |

## Shipping it: DevSecOps

| Term | Meaning | Taught in |
|---|---|---|
| **DevSecOps** | Integrating security into software design, development, testing, release and ongoing operation. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Image** | A packaged set of filesystem layers and configuration used to start a container. Running containers can have writable storage and additional mounts. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Digest** | A content hash that identifies a specific object, such as an image manifest or a multi-platform index. A tag can move. Verify the digest for each platform you deploy. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Hardened image** | An image built to reduce risk. Common measures include a minimal reviewed base, an explicit digest, a non-root user and keeping build tools and credentials out of the final image. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Secrets manager** | A service that controls access to credentials and supports rotation. Applications can retrieve secrets at run time without embedding them in an image. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Scanning** | Automated checks of code, dependencies, images or configuration for potential problems. Results depend on the scanner’s coverage, rules and data freshness. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Triage (KEV, EPSS, VEX)** | CISA’s KEV catalog records known exploitation. EPSS estimates exploitation probability in the next 30 days. VEX states how a vulnerability affects a specific product. Weigh this evidence alongside exposure, impact and available fixes. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Signing and attestation** | A signature binds a key to signed data. An attestation states a claim, such as how an image was built. Verify the signer, artifact digest and evidence against your release policy. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **CI/CD pipeline** | Automated steps for continuous integration and delivery or deployment. Teams configure which tests, scans, approvals and verification checks must pass before release. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Pin actions to SHAs** | Select a GitHub Action by its full commit hash so moving a tag cannot change the selected code. Verify the source and review updates. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |
| **Default deny** | A policy that blocks traffic unless a rule permits it. Check which directions and workloads it covers and verify enforcement in the deployed environment. | [Deep Dive B](../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) |

Content license · [CC BY 4.0](../LICENSE-CONTENT.md). © 2026 Mark D. Espinoza / Kinvecta.
