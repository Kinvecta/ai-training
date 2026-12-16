# Lab: box it, scan it, triage it, ship it

The [ticket server](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) works on a laptop. Can you prove that the image in the release request contains the version you tested? Use the [Deep Dive B lesson](../README.md) to review how a tag can move.

**Choose your route.**

- **20 minutes without Docker.** [Review the proposed build](#part-3-find-the-problems-12-min) and [triage six findings](#part-4-triage-by-real-risk-8-min). Record eight fixes and six decisions. No installation or registry account is needed.
- **60–90 minutes with tools installed.** [Check prerequisites](#what-you-need), build the image, inspect the running server and compare scan results. Finish with the release workflow review. Uploading and signing are optional. Use fictional data only.

**Evidence to keep for the full lab.** Record your source commit, platform, pinned base, local image ID, scanner versions, scan date and decision. If you publish to an authorized test registry, also record the registry digest and verification result. Keep these together so a reviewer can reproduce the decision.

| File | What it is |
|---|---|
| [`Dockerfile`](Dockerfile) | A hardened, annotated two-stage build of the Python ticket-desk server (Streamable HTTP) |
| [`.dockerignore`](.dockerignore) | Keeps secrets, caches, tests and git history out of the build context |
| [`Dockerfile.naive`](Dockerfile.naive) | The "find the problems" exercise from the video, as a file you can scan |
| [`ci-pipeline.yml.example`](ci-pipeline.yml.example) | A GitHub Actions example for testing, scanning, publication and verification. Its filename keeps it from running here. |

## What you need

- A Git checkout, Bash or zsh, curl and a local Docker Engine with Buildx. Use the finished [Deep Dive A Python lab](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/). Run its six Python tests before packaging it.
- [Trivy](https://trivy.dev/docs/latest/), [Syft and Grype](https://oss.anchore.com/docs/) on your PATH. The commands below use the local binaries.
- Optional tools include [Cosign](https://docs.sigstore.dev/) for part 5 and Node 22.23.5 for the Inspector step in part 1.

Install reviewed scanner releases and record their versions. The [March 2026 Trivy advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) explains why moving tags matter.

```bash
docker version
docker buildx version
trivy --version
syft version
grype version
```

Check for both **Client** and **Server** in the Docker output. If the server is unavailable, use the [20-minute review](#part-3-find-the-problems-12-min) or start your local engine and repeat the check.

## Part 1: build the hardened image (15 min)

**Which files reach the running server?** In the [two-stage build](https://docs.docker.com/build/building/multi-stage/), each `FROM` starts from the Python base. Trace the two `COPY --from=build` instructions. Can you explain why the server can import `mcp` even though `/app/requirements.txt` is absent?

<!-- lab-figure layers -->

The builder installs the packages in `/opt/venv`. The runtime receives that directory, `server.py` and `app.py`. It also inherits everything in its own base, including the shell. Check that distinction when you read the package inventory in part 2.

1. **Prepare the build in terminal 1.** Start anywhere inside your [Git checkout](https://kinvecta.github.io/ai-training/labs/#setup), including A’s Python lab. Use this terminal for the rest of the build and scans. The commands copy five files to a new directory. Stop if any command fails.

   ```bash
   repo_dir=$(git rev-parse --show-toplevel)
   source_dir="$repo_dir/Deep Dive A - Build an MCP Server from Scratch/lab"
   lab_dir="$repo_dir/Deep Dive B - DevSecOps Containers, Scanning and CI-CD/lab"
   revision=$(git rev-parse HEAD)
   git status --short -- "$source_dir/server.py" "$source_dir/app.py" "$source_dir/requirements.txt" \
     "$lab_dir/Dockerfile" "$lab_dir/.dockerignore"
   build_dir=$(mktemp -d)
   cp "$source_dir/server.py" "$source_dir/app.py" "$source_dir/requirements.txt" "$build_dir/" &&
     cp "$lab_dir/Dockerfile" "$lab_dir/.dockerignore" "$build_dir/" &&
     cd "$build_dir" && ls -la
   ```

2. **Could two builds show the same revision but run different code?** The `GIT_SHA` argument supplies a label. The copy commands take files from your working directory. If Git listed changes, record them and describe the build as a local variant of this commit.

3. **Pin the base.** Read the [registry listing](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/) once. Keep it for the platform check below. The last line should repeat the top-level `Digest:` value, including a single `sha256:` prefix. Stop if it is missing or different.

   ```bash
   base_info=$(docker buildx imagetools inspect python:3.13-slim)
   printf '%s\n' "$base_info"
   base_digest=$(printf '%s\n' "$base_info" | awk '$1 == "Digest:" {print $2; exit}')
   printf 'Base digest: %s\n' "$base_digest"
   ```

4. **Build and run.** The `BASE_IMAGE` argument [pins the base by digest](https://docs.docker.com/dhi/explore/security-concepts/digests/) for this build without editing the Dockerfile. Docker [publishes port 8000 on loopback](https://docs.docker.com/engine/network/port-publishing/). Use a current local Docker Engine. This sample has no authentication. Leave the server running in the foreground.

   ```bash
   docker build -t ticket-desk:dev --build-arg GIT_SHA="$revision" \
     --build-arg BASE_IMAGE="python:3.13-slim@${base_digest:?Check the registry listing}" . &&
     docker run --rm --name ticket-desk-lab --read-only -p 127.0.0.1:8000:8000 ticket-desk:dev
   ```

5. **Check the running service in terminal 2.** If port 8000 was busy, use `127.0.0.1:8001:8000` above and change the endpoint below to port 8001. Expect user ID 65532 and `healthy` after the first successful TCP probe. If you see `starting`, wait 30 seconds and repeat the status check.

   ```bash
   endpoint=http://127.0.0.1:8000/mcp
   docker exec ticket-desk-lab id
   docker inspect ticket-desk-lab --format '{{.State.Health.Status}}'
   ```

   **Why test again if the listener is healthy?** A TCP connection says nothing about MCP behavior. Send one `tools/list` request, then change just one header at a time. All three requests go to the same local endpoint.

   ```bash
   check_ticket_desk() {
     curl -sS -o /dev/null -w '%{http_code}\n' "$endpoint" "$@" \
       -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
       -H 'MCP-Protocol-Version: 2026-07-28' -H 'Mcp-Method: tools/list' \
       -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{"_meta":{
         "io.modelcontextprotocol/protocolVersion":"2026-07-28",
         "io.modelcontextprotocol/clientInfo":{"name":"lab-check","version":"1.0.0"},
         "io.modelcontextprotocol/clientCapabilities":{}
       }}}'
   }
   check_ticket_desk
   check_ticket_desk -H 'Origin: https://untrusted.example'
   check_ticket_desk -H 'Host: untrusted.example'
   ```

   **Read the statuses in order.** Expect `200` for the local client. The [MCP Streamable HTTP specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) requires `403` for an invalid Origin. This lab’s Python SDK also returns `421` for a disallowed Host. These checks do not identify the caller or grant permission to close a ticket.

   **Optional Inspector check.** A successful HTTP status alone cannot tell you which tools the server advertises. Inspect the result and look for `get_ticket` and `close_ticket`.

   ```bash
   npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern "$endpoint" --transport http --method tools/list
   ```

6. **Return to terminal 1** and press Ctrl+C. The container stops and the image remains available. Record the platform, local image ID, revision label and runtime user. Inspect the image configuration and layer history. Neither can rule out hidden credentials by itself.

   ```bash
   docker image inspect ticket-desk:dev --format '{{.Os}}/{{.Architecture}} {{.Id}}'
   docker image inspect ticket-desk:dev --format '{{index .Config.Labels "org.opencontainers.image.revision"}}'
   docker image inspect ticket-desk:dev --format '{{json .Config.Env}}'
   docker image inspect ticket-desk:dev --format '{{.Config.User}}'
   docker history ticket-desk:dev
   ```

**Match the platform.** Find the platform from step 6 in the base image listing from step 3. Record that platform’s manifest digest beside the top-level digest. Which one would you pin to support both amd64 and arm64? Choose the index digest after verifying that it lists both platforms. The local image ID from step 6 identifies your build and cannot serve as the base image pin.

**Before reuse.** `python:3.13-slim` still contains a shell and a package manager. Compare smaller bases in the [research brief](../research-brief.md). Inspect the tools each includes before changing the base. For production, lock transitive dependencies with reviewed hashes and enable pip’s [hash-checking mode](https://pip.pypa.io/en/stable/topics/secure-installs/).

## Part 2: scan it, three ways (15 min)

Stay in terminal 1, inside `$build_dir`. Check the same local image three ways. The [Trivy image source](https://trivy.dev/docs/latest/guide/target/container_image/) and [Syft target](https://oss.anchore.com/docs/guides/sbom/scan-targets/) select Docker explicitly so a missing local image cannot silently turn into a registry pull. Scanners may still download vulnerability databases and checks.

**1. Check installed packages.** The first scan fails on fixable HIGH or CRITICAL findings. Record its result.

```bash
trivy image --image-src docker --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ticket-desk:dev
```

Now remove the severity and fix filters. A finding without a patch may still need an urgent response.

```bash
trivy image --image-src docker --scanners vuln ticket-desk:dev
```

**2. Compare files and configuration.** An `ENV` value can live in image metadata even when no file contains it. Enable the [metadata checks](https://trivy.dev/docs/latest/guide/target/container_image/) alongside the filesystem scan. Then scan the source Dockerfile separately. You can run the source check before building.

```bash
trivy image --image-src docker --scanners secret,misconfig \
  --image-config-scanners secret,misconfig ticket-desk:dev
trivy config .
```

**3. Compare an independent inventory.** Generate a software bill of materials (SBOM) in CycloneDX format with Syft, then use Grype to match the packages against vulnerability data. Keep the file for part 5.

```bash
syft docker:ticket-desk:dev -o cyclonedx-json=sbom.cdx.json &&
  grype sbom:./sbom.cdx.json
```

**Checkpoint.** Confirm that the inventory contains the Python `mcp` package and matches the direct version in `requirements.txt`. Record the affected package, version, available fix and next action for one finding. If there are no findings, record the database date and scan scope. If a download or scan fails, mark it incomplete. [Trivy can exit successfully even with findings](https://trivy.dev/docs/latest/configuration/others/#exit-code). Review every report before deciding whether to publish.

- Count the components in `sbom.cdx.json`. Which packages appear in both reports? Grype uses the packages Syft identified. A direct image scan may detect a different set.
- [Grype’s sort options](https://oss.anchore.com/docs/reference/grype/cli/) let you compare risk and known exploitation. Try `grype sbom:./sbom.cdx.json --sort-by kev`, then add `--only-fixed`. Which risks disappear from the display?
- Keep the image and repeat the scan a week later. New vulnerabilities can become known after a build.

**Compare the two Dockerfiles.** Scan the lab folder and look specifically for `Dockerfile.naive` in the output. The file contains a teaching example. Never build it.

```bash
trivy config "$lab_dir"
```

If your version skips the example, supply its file type explicitly.

```bash
trivy config --file-patterns 'dockerfile:Dockerfile\.naive$' "$lab_dir"
```

## Part 3: find the problems (12 min)

Open [`Dockerfile.naive`](Dockerfile.naive) and read the commented pipeline at the bottom. Treat it as a proposed build with no ignore file. Do **not** build it. The sample uses a placeholder key. The actual lab’s `.dockerignore` excludes `.env`.

For at least eight issues, name the line, the risk and a fix. Start with the base tag and the files copied into the image. Then inspect the user, how the key is stored and when the pipeline publishes. If `rm` looks like a fix, [inspect the layers in the browser](https://kinvecta.github.io/ai-training/sessions/b/playground/#image-layers).

**Worked example.** The pipeline publishes a tag before it checks the image. Even a later failure leaves that tag available. Scan the local build first and publish those same bytes only after the check passes.

<details>
<summary>Answers (at least ten)</summary>

| # | Problem | Fix |
|---|---|---|
| 1 | `FROM python:latest` selects a moving tag and a full image with compilers and tools | A minimal base pinned by digest |
| 2 | `COPY . /app` without an ignore file can put `.env`, `.git`, keys and tests in a layer | Add `.dockerignore` and copy only what the runtime needs |
| 3 | A single stage can leave pip caches and build tools in the final image | Use a separate stage to build the virtual environment. Copy it and the code. |
| 4 | `pip install` does not enforce a fully pinned, hash-checked dependency set | Pin exact versions and use `--require-hashes` |
| 5 | `ENV OPENAI_API_KEY=...` exposes the value in image metadata to anyone who can pull it | Inject at runtime from a secrets manager and rotate any exposed keys |
| 6 | `RUN rm /app/.env` leaves the file in the earlier `COPY` layer | Exclude the file with `.dockerignore` |
| 7 | The image defaults to root | Set `USER 65532:65532`. In Kubernetes also enforce `runAsNonRoot`. |
| 8 | `trivy-action@master` follows a moving branch | Pin to a reviewed full commit SHA |
| 9 | `docker push` runs before the scan | Build and load locally, scan, then push |
| 10 | `trivy ... \|\| true` masks scanner failures, and findings alone return zero by default | Remove the fallback and set `--exit-code 1` for blocking findings |
| 11 | Push uses a mutable `:latest` reference and shows no signature | Tag by commit, sign and deploy by digest |

</details>

## Part 4: triage by real risk (8 min)

Use six fictional findings from a different image. **Block once per finding** if any of the following conditions holds.

- [KEV](https://github.com/cisagov/kev-data) is **yes**. CISA’s Known Exploited Vulnerabilities catalog records evidence of exploitation.
- [EPSS](https://www.first.org/epss/) is **at least 0.10**. This score estimates the chance of exploitation in the wild in the next 30 days.
- A fix is available and [CVSS](https://www.first.org/cvss/v4.0/specification-document) severity is **critical** (9.0 or higher).

For the rest, request a time-limited exception for a risk with no fix, document verified lack of impact in a Vulnerability Exploitability Exchange (VEX) statement, or schedule routine work in the backlog. An exception needs an owner, mitigations, expiry and approval. These thresholds belong to the manual exercise. The sample workflow uses a different rule.

| ID | CVSS | EPSS | KEV | Fix available | Note |
|---|---|---|---|---|---|
| A | 9.8 | 0.92 | yes | yes | |
| B | 9.1 | 0.01 | no | yes | |
| C | 7.8 | 0.03 | no | no | |
| D | 8.1 | 0.02 | no | yes | code never called |
| E | 5.3 | 0.01 | no | yes | |
| F | 7.5 | 0.61 | no | yes | |

Record one decision and a reason per finding. Treat D’s note as a claim to verify. Then [check the blockers in the playground](https://kinvecta.github.io/ai-training/sessions/b/playground/#release-policy). Switch from the manual exercise to the slide scanner and the sample CI file. Which policy changes C’s outcome?

<details>
<summary>Answer key</summary>

| ID | Decision | Why |
|---|---|---|
| A | Block | KEV records evidence of exploitation. Fix before anything ships. |
| B | Block | Fixable CRITICAL (9.1). Low EPSS does not override a fix you can apply today. |
| C | Exception | HIGH with no fix available. Write a time-boxed risk acceptance with an owner and an expiry, and watch for the patch. |
| D | VEX | Verify the vulnerable code cannot execute in this build. Record a justified `not_affected` statement only if you have that evidence. Otherwise continue investigating. A fix is still cheap here, so schedule it. |
| E | Backlog | MEDIUM, low EPSS, fixable. Fix in the normal cadence, usually by moving to a newer base. |
| F | Block | EPSS 0.61 exceeds the exercise threshold of 0.10. This is a global estimate, not a forecast for your system. |

**Compare the decisions.** The manual policy blocks A, B and F. The slide scanner flags fixable high and critical findings (A, B, D and F). The CI example includes unfixed high and critical findings too, so it adds C. A human exception for C does not change the scanner’s configuration. D still appears in both scanner results before any justified VEX statement is applied.

For D, record the affected product digest, vulnerability ID, evidence and justification in [OpenVEX](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md). The justification `vulnerable_code_not_in_execute_path` requires evidence that the affected path cannot run in this build. If that evidence is missing, keep investigating.

</details>

## Part 5: sign the digest and read the pipeline (15 min)

**Would a green run authorize deployment?** Open [the example workflow](ci-pipeline.yml.example). It is a reading exercise with placeholder action SHAs and requires the [tool-list snapshot](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/exercises.md) from Deep Dive A. On a push to `main`, after checks pass, the publishing job builds once for `linux/amd64`, scans locally, pushes, pulls by digest and compares the two image IDs.

<!-- lab-figure evidence -->

1. **Read the final step.** Cosign checks the image signature and the CycloneDX inventory attestation against the expected workflow identity and issuer. The workflow creates a provenance attestation, but its final `echo` only asks for review. It also leaves the local scan without a signed report tied to the registry digest. There is no deployment step.
2. **Decide what is missing.** [Verify the provenance](https://slsa.dev/spec/v1.2/verifying-artifacts) against the trusted builder and expected source revision. Check that its `subject` digest identifies the release candidate. Request the scan report and the record linking the scanned image ID to that digest and platform.

   Without an approved test registry, skip step 3 and answer the review questions. The local route ends without an upload or signature.

3. **Optional registry exercise.** Only continue after the scan passes and you have permission to publish a disposable image and attestations. Cosign can also publish signing information to a transparency log. Use public training data, a registry that supports signatures and a fresh working directory for test keys. Keep the private key out of the repository and the Docker build context. Use terminal 1 so `revision` and `build_dir` are still set. Assign `REPOSITORY` to the approved registry path without a tag. Run the following blocks one at a time. Stop at the first failure.

   ```bash
   docker tag ticket-desk:dev "${REPOSITORY:?Set the authorized lab repository}:lab-${revision:?Check terminal 1}" &&
     docker push "$REPOSITORY:lab-$revision"
   ```

   Set `DIGEST` to the complete `sha256:...` value printed by the push.

   ```bash
   docker buildx imagetools inspect "$REPOSITORY@${DIGEST:?Set the digest from the push}"
   ```

   [Inspect the registry object](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/). For a single image manifest, set `MANIFEST=$DIGEST`. For an index or manifest list, record the index digest and set `MANIFEST` to the digest of the entry matching your platform from part 1. Stop if the match is missing or ambiguous. This exercise signs just that platform’s manifest.

   ```bash
   IMAGE="$REPOSITORY@${MANIFEST:?Set the platform manifest digest}"
   docker pull "$IMAGE" &&
     docker image inspect --format '{{.Os}}/{{.Architecture}} {{.Id}}' ticket-desk:dev "$IMAGE"
   ```

   Compare both lines with the platform and local image ID recorded in part 1. Stop if either differs. The manifest digest identifies the registry object you will sign. The local ID helps connect it to the build you scanned. Use the SBOM from that same build.

   ```bash
   key_dir=$(mktemp -d) && cd "$key_dir" &&
     cosign generate-key-pair &&
     cosign sign --key cosign.key "$IMAGE" &&
     cosign verify --key cosign.pub "$IMAGE" &&
     cosign attest --key cosign.key --type cyclonedx --predicate "$build_dir/sbom.cdx.json" "$IMAGE" &&
     cosign verify-attestation --key cosign.pub --type cyclonedx "$IMAGE"
   ```

   **Checkpoint.** Verify both the signature and the SBOM attestation for the same digest. Review the inventory inside the attestation. A signature alone does not establish that a scan passed. Follow the [Sigstore verification guide](https://docs.sigstore.dev/cosign/verifying/verify/) for identity and trust settings.

**Review the release request.** Give a reason for each decision.

- The scan report names yesterday’s image ID. Today’s build has the same revision label and a new ID. Can you reuse the report?
- If a scanner branch or tag changes, which pipeline would run the new code?
- An index lists two platforms. Staging passed on amd64 and production runs on arm64. Is the same index digest enough?

<details>
<summary>Suggested answers</summary>

- Scan today’s image. Even with the same revision label, a rebuild can resolve different dependencies or produce different metadata. Push the scanned image without rebuilding, compare image IDs after pulling by digest, and tie the report to that digest and platform.
- After the placeholders are replaced by reviewed commit SHAs, moving a tag will not change the action code. The proposed pipeline in `Dockerfile.naive` tracks a moving branch. Its separate scan command also suppresses failures.
- Hold the release. The index can select a different manifest on arm64. Identify that manifest, obtain its scan and inventory, verify its signer and build evidence, and test it on arm64 in staging. Promote the tested digest on that platform without rebuilding. Verify the evidence again before deployment.
</details>

## Where this leaves you

For the short route, explain one Dockerfile fix and why the CI result for C differs from your manual decision. For the full route, hand a teammate your decision record. Can they identify the platform, build, scan results, remaining risks and evidence still missing? Label any skipped steps explicitly. A successful local scan alone does not approve a deployment.

Back to [Deep Dive B](../README.md) · [Research brief](../research-brief.md) with the tool tables and sources · [Deep Dive A lab](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/)
