# Deep Dive B · DevSecOps: containers, scanning and CI/CD

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/zGLWpj00n3U) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD%20-%20transcript.txt) [![Research brief](https://img.shields.io/badge/read-brief-blue)](research-brief.md) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/zGLWpj00n3U"><img src="thumbnail.png" width="560" alt="Watch Deep Dive B: DevSecOps: containers, scanning and CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/b/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 19:41 · **For:** Builders and reviewers · **Classroom version:** 120 minutes

Follow the ticket-desk server from source code to a container release. Learn how to keep secrets out of image layers, decide which findings should stop a release and check that the image you deploy matches the one you approved.

## What you'll learn

- Read a Dockerfile and identify which files, credentials and permissions will reach the running container.
- Distinguish a movable tag from a digest. Trace a platform-specific image back to its entry in a multi-platform index.
- Decide which findings should stop a release and what evidence supports an exception.
- Follow one build through scanning, signing and deployment. Check what each step proves and what still needs review.
- Decide which network connections the workload needs and who will patch the image and host after launch.

## Rule of thumb

> **Pin everything. Scan before it ships. Sign it, and ship the same digest.**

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

## Key ideas

- **Build once.** Start with a minimal base pinned by digest. Copy only the runtime files from the build stage, run as a non-root user and supply credentials at runtime. Deleting a secret from a later image layer leaves the earlier copy intact.
- **Read the evidence.** A component inventory tells you what the scanner found. A vulnerability report adds known issues. Check exposure, evidence of exploitation, severity and available fixes before applying your release policy.
- **Verify the release.** Check the expected signer and build provenance. Match the approved digest to the deployment and promote it unchanged. Review the tools that run the checks, too. Pin GitHub Actions to full commit SHAs.
- **Keep checking.** Allow only required network traffic. Verify port exposure on the host, especially when using Docker with ufw on Linux. Assign an owner to reassess running images when new findings appear.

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

## Read the Dockerfile from build to runtime

Start with the [ticket-desk Dockerfile](lab/Dockerfile). Imagine someone gives you the finished image and asks whether it contains a key, which user starts the server and what the health check proves.

1. **Identify the base.** The lab starts from `python:3.13-slim`. Resolve the digest and pin it before building. The slide’s abbreviated digest is a placeholder. A pin holds content steady until you review an update, so schedule those updates.
2. **Follow the copies.** The build stage installs dependencies into `/opt/venv`. A fresh runtime stage copies that environment, `server.py` and `app.py`. The base still includes a shell and package manager. The video’s smaller runtime and hash-checked dependencies are further hardening steps.
3. **Check startup.** `USER 65532:65532` selects a non-root user and group. The TCP health check confirms a listener on port 8000. An MCP client still needs to list the tools and exercise a lookup to check application behavior.

**Rotate a key without rebuilding.** Keep it out of source, build arguments, image layers and CI logs. Let the workload authenticate to a secret manager with short-lived credentials. Supply the key at runtime, reload or restart the service as needed, verify the replacement works and revoke the old key. Use separate keys, spending limits and access logs per service.

## Turn a scan report into a release decision

| When | What to look for | Evidence to keep |
|---|---|---|
| Commit and review | Exposed credentials, unsafe code, vulnerable libraries and risky configuration | Secret scan, code analysis and dependency and configuration reports tied to the commit |
| Image build | Components actually shipped and known vulnerabilities | An inventory from Syft or a similar tool, plus a dated scan from Grype or Trivy for that image |
| Staging | Behavior of the running service, including what an unauthorized caller can access | Test results for the deployed digest and its configuration |

**Reconstruct the video’s 40 findings.** The inventory lists 214 components. The team assigns each finding to one group. One known exploited vulnerability and three other high-probability findings stop the release. Six fixable high or critical issues enter the sprint. Nine have documented evidence of no impact, and 21 enter the backlog. That accounts for all 40. A vulnerability can meet several criteria, so assign one decision per finding.

**Now change the policy.** The [six-row lab](lab/) blocks any KEV entry, EPSS of at least 0.10 or a fixable critical finding. A CVSS of 7.5 with EPSS 0.61 blocks under this rule. EPSS estimates exploitation in the wild over 30 days. It cannot predict your individual exposure. Support a VEX claim with evidence about this build. For an unresolved risk, document mitigation, owner, approval and expiry.

## Follow a failed build through to production

The [example workflow](lab/ci-pipeline.yml.example) has a different rule again. Its image scan includes **unfixed** high and critical vulnerabilities. Exit code 1 stops publication. Adding `|| true` would hide the failure. If a patched base fixes the issue, build a new candidate and repeat the checks.

- **Protect the job.** Start with read access. Give publishing and signing permissions only to the release job. The [March 2026 Trivy advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) describes moved action tags. Replace the workflow’s placeholders with reviewed full commit SHAs. Also check what an action downloads.
- **Verify the handoff.** Push the scanned image, record its registry digest and pull by digest. The example compares the local image IDs for that platform. Cosign signs the registry digest. [Verify the expected identity and issuer](https://docs.sigstore.dev/cosign/verifying/verify/), then check the attached inventory and build provenance against the intended commit and workflow.
- **Promote the tested digest.** Require release evidence at deployment, test in staging and promote unchanged. Record the model version, prompt revision and tool definitions alongside the digest. Rerun representative cases regularly and whenever any of these inputs changes. A valid response format can still conceal an unauthorized action.

## Decide who keeps the service safe after launch

On a self-managed host, assign operating system, engine and firewall updates. On managed infrastructure, confirm what the provider patches. Your team still owns the workload, its permissions, keys and image updates. Rescan deployed digests as new vulnerabilities emerge. For untrusted generated code, consider stronger isolation than a shared-kernel container.

**Inbound.** Allow the intended entry point and rate-limit costly calls. For the local lab, publish to loopback. Docker can route published traffic before ufw sees it. Check actual reachability from an authorized test client.

**Outbound.** Allow required DNS, approved APIs and backends. [Kubernetes NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) needs a compatible network plugin. For hostname rules, use a proxy or a network implementation that supports them. Investigate unexpected blocked connections. A configuration mistake and a compromised workload can produce the same alert.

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
| Multi-stage build | Build tools stay in a builder stage; only the result is copied into a minimal runtime stage. |
| Distroless, hardened base | A distroless runtime usually omits a shell and package manager. Check the contents of the particular image you use. |
| SBOM | Software bill of materials: an inventory of identified components (SPDX or CycloneDX). |
| CVE | The public ID of a known vulnerability. |
| CVSS | A 0 to 10 score of how bad a vulnerability could be. |
| EPSS | FIRST’s daily estimate of the probability of observing exploitation of a CVE in the next 30 days, across systems. |
| KEV | CISA’s catalog of vulnerabilities with evidence of exploitation in the wild. |
| VEX | A machine-readable assessment of a specific product and vulnerability. It can report affected, unaffected, fixed or under investigation. |
| SAST, SCA, DAST | Scanning your own code, your dependencies, and the running application. |
| Signing (Cosign, Notation) | Binds a signing key or identity to a digest. Verify both the expected signer and the artifact. |
| Attestation, provenance | Signed statements attached to the digest: the SBOM, who built it from which commit, the scan result. |
| SLSA | Supply-chain Levels for Software Artifacts: graded requirements for build provenance (v1.2 adds a Source track). |
| Admission control | A deployment policy check. When configured to require signatures, it can reject images that fail verification. |
| Pin by SHA | Referencing a CI action by its full 40-character commit SHA instead of a movable tag. |
| OIDC workload identity | Short-lived credentials issued to a CI job or workload, instead of long-lived keys stored in CI. |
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

## Check your understanding

Pause and answer in your own words, then open the answer.

<details>
<summary>1. Why sign and deploy by digest instead of tag?</summary>

A tag can move. Verify that the signature, scan evidence and release reference name the same digest and that the signer is trusted. Then deploy that digest.
</details>

<details>
<summary>2. A key was added in one step and deleted in the next. Is the image safe to publish?</summary>

No. If the key was copied into an image layer, it remains in that layer after a later deletion. Rotate it now, rebuild with run-time injection or build-secret mounts, and add secret scanning.
</details>

<details>
<summary>3. A scan shows 40 HIGH findings. What do you fix first?</summary>

Start with the affected deployments. Which packages run there? Are the vulnerable functions reachable? Prioritize evidence of exploitation, then consider EPSS, impact and available fixes. Record the owner and review date for any deferred finding.
</details>

<details>
<summary>4. Scanning versus signing: why do you need both?</summary>

Scanning looks for known problems. Signature verification checks who signed a particular digest. Verify the build provenance and scan report separately. A valid signature alone says nothing about the scan result.
</details>

<details>
<summary>5. ufw denies incoming traffic, but a port published with <code>docker run -p</code> is still reachable. Why, and what are two fixes?</summary>

On Linux, Docker can route forwarded traffic before ufw handles local input. Publish the service on loopback only when possible. Otherwise, restrict forwarding in the appropriate host firewall backend. Docker provides `DOCKER-USER` with iptables and uses separate tables with nftables.
</details>

<details>
<summary>6. A scanner's GitHub Action was hijacked. Which two controls limit the damage?</summary>

Pin actions to full commit SHAs (and scanner images by digest), and keep CI least-privilege with short-lived OIDC credentials, minimal permissions and fast secret rotation.
</details>

## Further reading

- [OCI image index specification](https://github.com/opencontainers/image-spec/blob/main/image-index.md) describes how the index identifies a platform and its manifest. Compare its example with the [Docker manifest inspection output](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/).
- [Docker image digests](https://docs.docker.com/dhi/explore/security-concepts/digests/), [Docker with nftables](https://docs.docker.com/engine/network/firewall-nftables/) and the [OpenVEX specification](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md)
- [NIST SP 800-190, Application Container Security Guide](https://csrc.nist.gov/pubs/sp/800/190/final): the reference for image, registry, orchestrator, container and host risks and countermeasures
- [NIST SP 800-218, Secure Software Development Framework (SSDF)](https://csrc.nist.gov/pubs/sp/800/218/final) and [SP 800-204D, supply chain security in DevSecOps pipelines](https://csrc.nist.gov/pubs/sp/800/204/d/final)
- [SLSA v1.2](https://slsa.dev/spec/v1.2/) and [Sigstore documentation](https://docs.sigstore.dev/): provenance levels, keyless signing with Cosign, and verification
- [FIRST EPSS](https://www.first.org/epss/) and [CISA Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog): the two inputs to risk-based triage
- [OWASP Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html) and [CI/CD Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)
- [Docker: packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/) (the ufw gotcha and the `DOCKER-USER` chain) and [GitHub: security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Deep Dive B - DevSecOps Containers, Scanning and CI-CD - transcript.txt`](transcript/Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD%20-%20transcript.txt) | The narration as text, with chapter times |
| [`research-brief.md`](research-brief.md) | The research brief behind the session, with sources |
| [`lab/`](lab/) | Hands-on: a hardened Dockerfile and `.dockerignore` for the Deep Dive A server, a scan-and-triage walkthrough with Trivy, Syft and Grype, the find-the-problems exercise with answers, and an annotated pipeline example |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD/)
