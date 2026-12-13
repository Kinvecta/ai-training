# Deep Dive B · DevSecOps: containers, scanning and CI/CD

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/zGLWpj00n3U) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD%20-%20transcript.txt) [![Research brief](https://img.shields.io/badge/read-brief-blue)](research-brief.md) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/zGLWpj00n3U"><img src="thumbnail.png" width="560" alt="Watch Deep Dive B: DevSecOps: containers, scanning and CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/b/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/b/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 19:41 · **For:** Builders and reviewers · **Classroom version:** 120 minutes

Follow the ticket-desk server from source code to a container release. Learn how to keep secrets out of image layers, decide which findings should stop a release and check that the image you deploy matches the one you approved.

## What you'll learn

- DevSecOps: security in every stage, not one gate at the end (shift left, keep watching right)
- Images, containers, registries, and why the digest, not the tag, is the true identity
- Where containers run: laptop, single server, serverless containers, Kubernetes, edge and air-gapped, and who patches what
- How to harden a Dockerfile: minimal pinned base, multi-stage build, no secrets, non-root user
- Where secrets live: never in the image or repo; secrets managers, OIDC workload identity and runtime injection
- The kinds of scanning (secrets, SAST, SCA, IaC, image, SBOM, DAST) and the open-source and commercial tools for each
- Triage that works: KEV first, then EPSS, then fixable criticals, with VEX for what doesn't apply
- Signing, attestations and admission control (Cosign, SBOM, provenance, Kyverno)
- An annotated GitHub Actions teaching example, and why you pin actions by full commit SHA
- Firewalls and network controls: WAF, cloud firewalls, host firewalls, the Docker/ufw gotcha, NetworkPolicy and egress allow-lists
- AI-specific gates: pinned models and prompts, evals, MCP/skill scanning and egress control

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

- DevSecOps means security in every stage, not one gate at the end: shift left, and keep watching right.
- A tag can point to a different build tomorrow. Record the approved manifest digest. If you support several platforms, check each platform image referenced by the index. A scan of one architecture tells you little about the others.
- Harden the image (minimal base pinned by digest, multi-stage build, non-root) and keep secrets out of images and repos: inject them at run time from a secrets manager.
- Consider evidence of exploitation (KEV), estimated probability (EPSS), severity and available fixes alongside how your system is exposed. The thresholds in the lab are an example policy.
- Sign and attest the digest, verify it at admission, and promote the same digest from staging to production. Pin CI actions to full commit SHAs, because your scanner is a dependency too.
- Firewalls: default deny in both directions, layer by layer. On Linux, Docker port forwarding can bypass ufw, and AI workloads should reach only the LLM API and approved backends through an egress allow-list.

## Key terms

| Term | Meaning |
|---|---|
| Image | A sealed, immutable bundle of your code, runtime and libraries, built once. |
| Container | An image running as an isolated process on a shared kernel. |
| Registry | Where images are stored and pulled from. |
| Tag | A movable label such as `:latest` or `:1.4`. It can point at different bytes tomorrow. |
| Digest | A content identifier. The registry digest refers to a manifest or multi-platform index. A local image ID can refer to a different object. |
| Layer | A set of filesystem changes. Deleting a file in a later layer leaves its contents in the earlier layer. |
| Multi-stage build | Build tools stay in a builder stage; only the result is copied into a minimal runtime stage. |
| Distroless, hardened base | A base image with no shell or package manager, so there is less to scan and less for an attacker to use. |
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
| Admission control | The gate at deploy time that refuses unsigned or unverified images (Kyverno, Gatekeeper, policy-controller). |
| Pin by SHA | Referencing a CI action by its full 40-character commit SHA instead of a movable tag. |
| OIDC workload identity | Short-lived credentials issued to a CI job or workload, instead of long-lived keys stored in CI. |
| Egress allow-list | Default-deny outbound traffic, then allow only the LLM API and approved backends by hostname. |
| `DOCKER-USER` chain | A chain for filtering forwarded traffic with Docker’s iptables backend. The nftables backend uses a different approach. |

## Try it

**Would you approve this release?** Allow 20 minutes. Use parts 3 and 4 of the [container lab](lab/) with a text editor. No Docker installation or registry account is required.

1. Review [Dockerfile.naive](lab/Dockerfile.naive) and the pipeline comments at the end. Find eight issues. For each, write one change and the evidence you would ask to see in review. Do not build this deliberately flawed example.
2. Apply the lab policy to findings A through F. Record a decision and one reason per row before opening the answer key.
3. The report names digest A, but the release points to digest B. Both builds came from the same commit. Can you approve B?

**Check your work.** The example policy blocks A, B and F. For the digest mismatch, pause the release. Either promote the verified image at digest A or run the checks on B and record fresh evidence. A matching commit or cache hit alone cannot establish that both images are identical.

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

KEV first, then high EPSS, then fixable critical and high, focusing on what actually runs. Use VEX to record supported conclusions and flag unresolved findings for investigation. Often a newer minimal base image is the fastest fix.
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
