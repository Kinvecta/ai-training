# Deep Dive B · DevSecOps for containers and CI/CD

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/zGLWpj00n3U) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD%20-%20transcript.txt) [![Research brief](https://img.shields.io/badge/read-brief-blue)](research-brief.md) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/zGLWpj00n3U"><img src="thumbnail.png" width="560" alt="Watch Deep Dive B: DevSecOps: containers, scanning and CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/b/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 19:41 · **For:** Builders and reviewers · **Classroom version:** 120 minutes

A release decision rests on evidence about a specific image. Follow the ticket desk into production and decide which checks to repeat when the platform or model changes.

## What you'll learn

- Trace a container back to its image, platform and build.
- Read a Dockerfile, identify what ships and decide which scan findings block a release.
- Verify a signed release and specify the network access and behavior checks it needs after deployment.

## Three questions a release team has to answer

<!-- chapter 3 problems -->

“The server worked on my laptop.” Did staging run the same files on the same kind of processor? “The scanner reported 40 findings.” Which ones matter to this service? “Our scanner changed overnight.” Who authorized the code that ran with the build job’s permissions?

The recording connects three kinds of evidence. **Identity** tells us which artifact ran. **Risk assessment** tells us what we know about its contents and exposure. **Provenance** tells us who built it, from which source and by which process. A release needs all three.

### Security through the life of a service

<!-- chapter 4 lifecycle -->

**DevSecOps** integrates security into development and operations. A **gate** is a decision point where a failed condition stops a change from progressing.

| Stage | Decision for the ticket desk |
|---|---|
| Plan and code | Who can close a ticket? Review the authorization rule and check the source for credentials. |
| Build and test | Record the exact components. Test that a declined closure leaves the ticket open. |
| Release and deploy | Sign the artifact and check its identity and supporting evidence before allowing it to run. |
| Operate and monitor | Limit access, investigate unusual events and reassess the image as new vulnerabilities become known. |

## What exactly did we build?

<!-- chapter 5 identity -->

An **image** packages a filesystem and configuration. A **container** runs an instance of that image. A **registry** stores images. A **tag** such as `latest` names an image and can be reassigned unless the registry prevents it.

A **digest** identifies specific content. A registry digest can identify a **manifest** that references the image configuration and filesystem layers, or an **index** that lists manifests for different platforms. A local image ID can identify a different object. Record what each identifier refers to before comparing them.

The recording follows two builds. The first fails. The second uses a patched base. Here `R` stands for the full registry digest of the replacement on one platform. Identify the last point where a rebuild is necessary.

<!-- figure trace -->

[Follow two release candidates through staging and production](https://kinvecta.github.io/ai-training/sessions/b/#trace)

### The captions worked in rehearsal. Can the kiosks run them?

A fictional museum is rolling out a caption generator. The same signed release index points to two builds for different processors. Museum policy requires a scan and a successful caption test on **each target platform**. Letters stand in for full digests.

| Record | Evidence | What it covers |
|---|---|---|
| Release index `M` | Verified signature. Lists `X` and `Y`. | The publisher signed this set of images. |
| Rehearsal laptop | `linux/amd64` → `X`. Scan passed. The test clip displayed its captions. | Both checks cover `X`. |
| Gallery kiosks | `linux/arm64` → `Y`. Scan passed. No playback report. | There is no evidence that captions work on `Y`. |

<details>
<summary>Decide whether to open the gallery with this release</summary>

Hold the kiosk rollout. Run the same clip on a representative arm64 kiosk using `Y`. Check that the first caption appears on cue and the final line fits the screen. Record the result against `Y` and the platform. If both checks pass, the team can approve that image under the museum’s policy.

The signature on `M` covers the list of images. It cannot tell you whether the caption renderer works on a different processor. Repeating the laptop test would leave the same gap.

</details>

### Who patches the system?

<!-- chapter 6 hosting -->

On a laptop, keep production credentials out of development. On a self-managed server, assign updates to the operating system, container engine and firewall. With a managed container service, check which infrastructure the provider maintains. Your team still chooses the image, roles, secrets and permitted network paths.

On Kubernetes, verify who enforces admission and network policies. In a disconnected environment, plan how to refresh the registry mirror and vulnerability data. Typical Linux containers share the host kernel. For untrusted generated code, assess whether the workload needs stronger isolation, such as a sandbox or a dedicated virtual machine.

## What belongs in the runtime image?

<!-- chapter 7 hardening -->

Start from a small, reviewed base and pin its digest. Schedule updates so the pin does not keep a vulnerable version in service. Use a **multi-stage build** to leave compilers and caches behind. Copy only required files, supply secrets separately and choose a non-root account.

A Dockerfile instruction such as `COPY` can add a filesystem layer. Removing a copied secret in a later layer leaves its earlier bytes recoverable. An instruction such as `USER` changes image configuration without adding application files. Inspect both the layers and the configuration.

### Read the ticket-desk Dockerfile

<!-- chapter 8 dockerfile -->

The [lab Dockerfile](lab/Dockerfile) and the video illustrate different stages of the same design. Follow these lines in the lab.

| Instruction or setting | What it establishes |
|---|---|
| `ARG BASE_IMAGE=python:3.13-slim` | The starter uses a tag. Resolve and review its digest, then pin it before building. The slide’s abbreviated digests are placeholders. |
| `FROM … AS build` | The builder installs the Python environment in `/opt/venv`. The lab pins its direct dependency. The slide also uses [hash checking](https://pip.pypa.io/en/stable/topics/secure-installs/) for the dependency set. |
| `COPY --from=build` | A fresh runtime stage receives the environment, `server.py` and `app.py`. The slim base still includes a shell and package manager. The recording shows a smaller alternative. |
| `USER 65532:65532` | The default process uses a non-root user and group. Check that deployment settings preserve that choice. |
| `HEALTHCHECK` | The TCP check confirms a listener on port 8000. To test the application, use an MCP client to list the tools and read a fictional ticket. |

<!-- figure layers -->

[Trace the files from build to runtime](https://kinvecta.github.io/ai-training/sessions/b/#build-boundary)

### Rotate a key without rebuilding the image

<!-- chapter 9 secrets -->

Suppose a separate assistant calls a model API. Keep its key out of the server image, Git history, build arguments and logs. Give the assistant its own identity and spending limit. A trusted workload can exchange an [OpenID Connect identity token](https://docs.github.com/en/actions/concepts/security/openid-connect) for short-lived access to a configured provider.

Supply the key at run time from a secrets manager. During planned rotation, load the new version, restart or reload as needed, verify the service and revoke the old credential. Audit secret access. If a credential leaks, revoke it promptly and investigate where it was used.

## What can a scan establish?

<!-- chapter 10 evidence -->

An inventory answers “What is present?” A **software bill of materials (SBOM)** records the components a tool identifies. A vulnerability scanner compares components and versions with known issues. A dated report is evidence about the scope and database used at scan time. A failed database download leaves the check incomplete.

### Choose the check that answers the question

<!-- chapter 11 scanners -->

| Question | Evidence to request |
|---|---|
| Did a key enter source control? | A history scan with Gitleaks and records of blocked pushes. |
| What changed in our code or dependencies? | Static analysis with CodeQL or Semgrep and a dependency report from a tool such as OSV-Scanner. |
| Does the configuration allow excessive privileges? | A review of the Dockerfile and deployment settings, supported by Checkov or Trivy configuration checks. |
| Which packages actually shipped? | A Syft inventory and Grype report for that image. Compare their coverage with a separate image scan. |
| Does the running service honor its rules? | Staging tests against the deployed digest, including an authorized test that declines a ticket closure and checks the resulting state. |

### Why four of forty findings stop the release

<!-- chapter 12 triage -->

A **CVE** identifies a vulnerability. **CVSS** describes severity. [EPSS](https://www.first.org/epss/) estimates the probability of exploitation in the wild over the next 30 days. It gives no site-specific probability. CISA’s **KEV** catalog records evidence of exploitation. An entry alone cannot establish that your system was attacked.

The recording starts with 214 components and 40 findings. Assigning each finding to one group gives **1 known exploited + 3 other high-probability + 6 fixable severe + 9 documented as unaffected + 21 backlog = 40**. Under this example policy, the first four findings block the release.

A **VEX** statement describes the impact of a specific vulnerability on a product. A claim of no impact needs evidence about this build and configuration. If a risk remains, an exception requires a mitigation, owner, approval and expiry date.

Now apply the lab’s **different manual policy** to six fictional findings. Block a KEV entry, an EPSS of at least 0.10 or a fixable critical finding with CVSS at least 9.0. What happens to a finding with CVSS 7.5 and EPSS 0.61?

<!-- figure diagram -->

[Compare thresholds and count each blocking finding once](https://kinvecta.github.io/ai-training/sessions/b/#diagram)

## Verify the release before deployment

<!-- chapter 13 signature -->

A signature binds a signer to an artifact. In the public Sigstore flow, the build job obtains a short-lived certificate for its identity. Cosign signs the digest and records evidence in a transparency log. [Verify the expected identity and issuer](https://docs.sigstore.dev/cosign/verifying/verify/) and match the signed digest to the intended release.

An **attestation** is a statement about an artifact. Check the subject digest on each one. Build provenance should identify the expected source commit and workflow. An inventory describes the contents. Check the dated scan report separately. A valid signature can cover an image with a known flaw.

### Who makes the decision to run it?

<!-- chapter 14 admission -->

A registry such as Harbor stores images. A configured admission policy can reject an image if the expected signature or evidence is missing. For example, a Kubernetes team can use Kyverno to enforce image verification. A runtime monitor such as Falco can then alert on unexpected activity. Recheck stored images when new findings emerge.

### Two attempts to ship one change

<!-- chapter 15 pipeline -->

**Continuous integration (CI)** builds and tests changes. **Continuous delivery (CD)** prepares a verified candidate for release. In the first run from the recording, code review and tests pass but an image scan finds a fixable critical issue. The pipeline stops. A patched base changes the image, so the team repeats the build and checks.

The team deploys the replacement to staging, verifies its behavior and promotes the tested digest unchanged. A rebuild from the same commit can select different dependencies. Record each environment’s settings as well, since permission and network changes can alter behavior without changing the image.

### Read the GitHub Actions example

<!-- chapter 16 workflow -->

The [annotated workflow](lab/ci-pipeline.yml.example) is a teaching file. The full commit SHA placeholders must be replaced with reviewed values. Follow its three jobs.

1. **Source checks.** The default permission is read access to repository contents. The job checks the history for credentials and examines configuration.
2. **Tests.** Unit tests run alongside a comparison of the MCP tool list with a reviewed snapshot. A changed description or input schema needs review.
3. **Build, scan and sign.** Only a push to the main branch can run this job after the other two succeed. It scans the local image before publication. It then pushes, pulls by registry digest and compares the local image IDs for `linux/amd64`. It signs the digest, attaches the SBOM and records build provenance.

**Which policy ran?** The slide and the first local scan in part 2 of the lab filter for fixable high and critical vulnerabilities. The workflow file sets `ignore-unfixed: false`, so its severity check also includes those without a fix. Neither setting implements the six-row manual EPSS and KEV policy. The file ends with verification. A production deployment still needs its own admission and staging checks.

<!-- figure evidence -->

[Compare the release evidence for two digests](https://kinvecta.github.io/ai-training/sessions/b/#release-evidence)

### The scanner is also a dependency

<!-- chapter 17 tooling -->

The [March 2026 Trivy advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) documents changes to release tags for GitHub Actions. A job using a moving tag could run different code without a change to its own repository.

Pin actions to reviewed [full commit SHAs](https://docs.github.com/en/actions/reference/security/secure-use) and verify any additional software they download. Grant publishing rights only where needed, use short-lived credentials and rotate any exposed secrets. A pin protects the chosen reference. It cannot certify the code you chose.

## Which connections should the service allow?

<!-- chapter 18 network -->

Start with a default denial for incoming and outgoing traffic. Specify each required exception. In the local lab, publish the service on loopback for the local client. On Linux, Docker can route published traffic before ufw processes it. Where remote access is required, restrict forwarded traffic using the host’s firewall backend. Docker provides the `DOCKER-USER` chain with iptables. Its nftables backend uses a different mechanism.

### Check each network layer

<!-- chapter 19 layers -->

| Layer | What to verify |
|---|---|
| Web edge and cloud network | Accept traffic from the intended entry point and rate-limit expensive calls. Restrict source addresses, ports and protocols. |
| Host and cluster | Review port publication and traffic between workloads. [Kubernetes NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) requires a compatible network plugin. |
| Outbound proxy | Permit required name resolution and approved service destinations. Standard NetworkPolicy lacks a hostname selector. A proxy or a compatible extension can enforce hostname rules. |

Verify both an allowed and a denied connection in an authorized test environment. Investigate unexpected denials. A configuration error can produce the same alert as a compromised dependency.

## When the image stays the same but the AI changes

<!-- chapter 20 behavior -->

The ticket-desk lab exposes MCP tools and calls no model. An assistant using those tools adds dependencies outside the container. Record the model version, prompt revision and tool definitions. Review changes to skills and descriptions, then repeat representative evaluations after changes and on a schedule.

For a declined closure, check that the reply follows the expected format, the tool reports that confirmation was withheld and the ticket remains open. A response that says “declined” while the ticket closes is a failed test even if the text is perfectly formatted.

**Read the release record in Figure 12.** The recording fixes the model ID (`claude-sonnet-4-6`), prompt revision (`v2026.10.1`) and a fingerprint of the tool definitions (`a41f…`). A fingerprint helps detect a change. It cannot tell you whether a description is appropriate.

On a reference set of cases with expected outcomes, the assistant scores **0.93** against a minimum of **0.90**. There are zero safety failures and every output has the required structure. The next check still stops the release. A tool description tries to override the user’s instructions. Inspect the change, correct it, record the new fingerprint and test the revised combination. The old results belong to the old definition.

The example also limits the running assistant to an approved model service and repeats evaluations on a schedule. These are controls for the assistant in the video. The sample ticket server’s CI workflow has no model to evaluate.

## Rule of thumb

<!-- chapter 21 rule -->

> **Pin everything. Scan before it ships. Sign it, and ship the same digest.**

Preserve the release identity and keep assessing it. New vulnerability data can change the decision even when the digest stays fixed.

## Exercise from the recording

<!-- chapter 22 exercise -->

### A · Find eight problems in the proposed release

Read the [deliberately flawed example](lab/Dockerfile.naive) on paper. Assume no ignore file. The sample starts from `python:latest`, copies the entire directory, installs dependencies in the runtime stage, embeds a placeholder key, deletes `.env` and leaves the default user unchanged. The workflow follows a moving scanner branch, pushes a `latest` tag before scanning and ignores a failing exit status. Explain why the trailing `|| true` breaks the intended check.

Name at least eight corrections. Then assess the evidence offered for five proposed fixes.

<!-- figure tasks -->

[Evaluate five proposed fixes to the release](https://kinvecta.github.io/ai-training/sessions/b/#tasks)

<details><summary>Compare your list with ten corrections</summary>

1. Select a reviewed base by digest.
2. Restrict the build context and copy specific files.
3. Separate the build and runtime stages.
4. Pin dependencies and verify their hashes.
5. Supply secrets at run time and revoke exposed credentials.
6. Exclude `.env` before the first copy.
7. Run as a non-root account.
8. Pin the scanner action to a reviewed commit and check its downloads.
9. Scan before publication. By default, [Trivy returns zero](https://trivy.dev/docs/latest/configuration/others/#exit-code) even when it reports findings. Set `--exit-code 1` for findings that should block release and remove `|| true` so the job can fail.
10. Sign and deploy the verified digest.

</details>

### B · Decide which findings block release

Use the lab’s manual policy. Block a KEV listing, EPSS ≥ 0.10 or a fixable finding with CVSS ≥ 9.0. Decide once per finding. For D, a developer says the affected code never runs. What would you ask them to show?

| Finding | CVSS | EPSS | KEV | Fix available |
|---|---|---|---|---|
| A | 9.8 | 0.92 | Yes | Yes |
| B | 9.1 | 0.01 | No | Yes |
| C | 7.8 | 0.03 | No | No |
| D | 8.1 | 0.02 | No | Yes |
| E | 5.3 | 0.01 | No | Yes |
| F | 7.5 | 0.61 | No | Yes |

<details><summary>Check the three blockers and the remaining work</summary>

A meets all three rules but counts once. B has a fix and a critical severity score. F crosses the EPSS threshold. That gives three blockers. C needs review for a time-limited exception with a mitigation and owner. For D, verify the affected code is unreachable in this exact build and configuration before documenting a VEX status. Schedule E for a routine fix.

</details>

## Check your understanding

<!-- chapter 23 check -->

1. Why sign and deploy by digest?
   <details><summary>Answer</summary>The digest identifies specific content. A tag can move between the scan and deployment. For an index, check the target platform as well.</details>

2. A key entered one image layer and was deleted in the next. Can you publish?
   <details><summary>Answer</summary>Hold the image. Revoke the key and rebuild without it. The earlier layer can still contain the secret.</details>

3. What would you check first among forty severe findings?
   <details><summary>Answer</summary>Identify affected deployments, evidence of exploitation and reachability. Apply the release policy using probability, impact and available fixes.</details>

4. Why do both scanning and signature verification matter?
   <details><summary>Answer</summary>A scan reports issues it can detect. Signature verification checks the signer and artifact. Match both to the same release.</details>

5. Why might a published Docker port still be reachable despite ufw? Give two remedies.
   <details><summary>Answer</summary>Docker can route forwarded traffic before ufw applies its rules. Publish only on loopback for local use or enforce the required forwarding restrictions with the appropriate firewall backend.</details>

6. What limits the damage if a scanner action changes unexpectedly?
   <details><summary>Answer</summary>Pin the action to a reviewed commit and give the job minimal, short-lived access. Review its dependencies and replace exposed credentials.</details>

## Hand off the ticket desk

<!-- chapter 24 bridge -->

Deep Dive A tested the server’s decisions. Deep Dive B ties those tests to a release. In the [container lab](lab/), record the source commit, platform, base digest, image identity, test results, scan scope and date. Name the person responsible for reviewing new findings after deployment.

## Key terms

| Term | Meaning |
|---|---|
| Image | A packaged filesystem and configuration used to start a container. |
| Container | A running instance of an image. Typical Linux containers share the host kernel. |
| Registry | Where images are stored and pulled from. |
| Tag | A movable label such as `:latest` or `:1.4`. It can point at different bytes tomorrow. |
| Digest | A content identifier. The registry digest refers to a manifest or multi-platform index. A local image ID can refer to a different object. |
| Image index | A list of image manifests, often one for each operating system and processor combination. |
| Layer | A set of filesystem changes. Deleting a file in a later layer leaves its contents in the earlier layer. |
| Multi-stage build | Use one stage to build the application and copy only the files needed into a fresh runtime stage. |
| Distroless, hardened base | A distroless runtime usually omits a shell and package manager. Check the contents of the particular image you use. |
| SBOM | A software bill of materials lists identified components in a format such as SPDX or CycloneDX. |
| CVE | The public ID of a known vulnerability. |
| CVSS | A 0 to 10 score of how bad a vulnerability could be. |
| EPSS | FIRST’s daily estimate of the probability of observing exploitation of a CVE in the next 30 days, across systems. |
| KEV | CISA’s catalog of vulnerabilities with evidence of exploitation in the wild. |
| VEX | A machine-readable assessment of a specific product and vulnerability. It can report affected, unaffected, fixed or under investigation. |
| SAST, SCA, DAST | Scanning your own code, your dependencies, and the running application. |
| Signing (Cosign, Notation) | Binds a signing key or identity to a digest. Verify both the expected signer and the artifact. |
| Attestation, provenance | An attestation makes a claim about an artifact. Build provenance records its source and build process. |
| SLSA | Supply-chain Levels for Software Artifacts defines levels for source and build integrity. |
| Admission control | A deployment policy check. When configured to require signatures, it can reject images that fail verification. |
| Pin by SHA | Referencing a CI action by its full 40-character commit SHA instead of a movable tag. |
| OIDC workload identity | A job can present its OpenID Connect token to a trusted provider for short-lived access. |
| Egress allow-list | A policy permitting outbound connections only to approved destinations. |
| `DOCKER-USER` chain | A chain for filtering forwarded traffic with Docker’s iptables backend. The nftables backend uses a different approach. |

## Try it

**Decide what blocks a release (10 minutes).** Use the six fictional findings from the [container lab](lab/). This exercise uses its manual policy. Block if **any** of these apply.

- The finding appears in the known exploited vulnerabilities catalog (KEV).
- The EPSS score is 0.10 or higher.
- The CVSS score is at least 9.0 **and** a fix is available.

| Finding | CVSS | EPSS | KEV | Fix available |
|---|---|---|---|---|
| A | 9.8 | 0.92 | Yes | Yes |
| B | 9.1 | 0.01 | No | Yes |
| C | 7.8 | 0.03 | No | No |
| D | 8.1 | 0.02 | No | Yes |
| E | 5.3 | 0.01 | No | Yes |
| F | 7.5 | 0.61 | No | Yes |

Count each blocking finding once. Give one reason per row. For D, a developer says the affected code never runs. What evidence would you request? If all blockers are fixed and the new scan covers digest X, can the team deploy digest Y built from the same commit?

<details><summary>Check each decision and the release evidence</summary>

**Three findings block release.** A meets all three criteria but counts once. B is critical and fixable despite its low EPSS. F crosses the EPSS threshold even with a CVSS below 9.0.

- **C.** No fix is available. Request a time-limited exception with a mitigation, owner and approver. Approval is still pending.
- **D.** Examine the exact build and configuration before documenting that the affected code cannot run. If the evidence is missing, keep investigating.
- **E.** It meets none of the blocking criteria. Schedule the available fix in the regular update cycle.

Hold Y. The scan covers X. Promote the verified X if all other checks pass, or repeat the checks for Y. A shared commit alone cannot establish identical contents.

</details>

**Optional review.** Inspect [Dockerfile.naive](lab/Dockerfile.naive) and the pipeline comments without building the image. Identify eight problems, propose a fix for each and compare your list with part 3 of the lab.

## Further reading

- [OCI image index specification](https://github.com/opencontainers/image-spec/blob/main/image-index.md) describes how the index identifies a platform and its manifest. Compare its example with the [Docker manifest inspection output](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/).
- [Docker image digests](https://docs.docker.com/dhi/explore/security-concepts/digests/), [Docker with nftables](https://docs.docker.com/engine/network/firewall-nftables/) and the [OpenVEX specification](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md)
- [NIST SP 800-190, Application Container Security Guide](https://csrc.nist.gov/pubs/sp/800/190/final): the reference for image, registry, orchestrator, container and host risks and countermeasures
- [NIST SP 800-218, Secure Software Development Framework (SSDF)](https://csrc.nist.gov/pubs/sp/800/218/final) and [SP 800-204D, supply chain security in DevSecOps pipelines](https://csrc.nist.gov/pubs/sp/800/204/d/final)
- [SLSA v1.2](https://slsa.dev/spec/v1.2/) and [Sigstore documentation](https://docs.sigstore.dev/): provenance levels, keyless signing with Cosign, and verification
- [FIRST EPSS](https://www.first.org/epss/) and [CISA Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog): the two inputs to risk-based triage
- [OWASP Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html) and [CI/CD Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)
- [Docker: packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/) (the ufw gotcha and the `DOCKER-USER` chain) and [GitHub: security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)

## Chapters

- 0:00 Welcome: one box, trusted everywhere
- 0:33 What you'll be able to do
- 0:56 Three problems a good pipeline solves
- 1:33 DevSecOps: security in every stage
- 2:19 Image, container, registry and digest
- 3:06 Where containers run
- 4:05 Hardening the image
- 4:52 Reading a hardened Dockerfile
- 6:00 Where secrets live
- 6:58 A scanner at every station
- 7:47 Scanning tools by category
- 8:57 Triage: fix what's exploited first
- 10:01 Sign, attest, verify
- 10:52 Signing, registry, admission and runtime tools
- 11:51 The CI/CD line and its gates
- 12:41 A GitHub Actions pipeline, annotated
- 13:44 When the scanner is the attack
- 14:31 Firewalls: default deny, both directions
- 15:27 Network layers and the tools for each
- 16:42 AI-specific gates
- 17:23 The rule of thumb
- 17:38 Exercise: find the problems, then triage
- 18:27 Check your understanding
- 19:22 Wrap-up: build it, box it, ship it

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Deep Dive B - DevSecOps Containers, Scanning and CI-CD - transcript.txt`](transcript/Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD%20-%20transcript.txt) | The narration as text, with chapter times |
| [`research-brief.md`](research-brief.md) | The research brief behind the session, with sources |
| [`lab/`](lab/) | Hands-on: a hardened Dockerfile and `.dockerignore` for the Deep Dive A server, a scan-and-triage walkthrough with Trivy, Syft and Grype, the find-the-problems exercise with answers, and an annotated pipeline example |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD/)
