# Lab: box it, scan it, triage it, ship it

Hands-on material for [Deep Dive B](../README.md). It takes the ticket-desk server from [Deep Dive A](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) through the pipeline the video describes: a hardened image, several scanners, risk-based triage, and a signed digest. About 60 to 90 minutes with the tools installed.

**Choose your route.** For a 20-minute review without Docker, use parts 3 and 4. Record eight fixes and a decision for each of six sample findings. For the full lab, build and inspect the image locally, scan it and finish by reviewing the example release workflow. Registry upload and signing are optional. Use fictional data only.

**Evidence to keep.** Record your source commit, platform, pinned base, local image ID, scanner versions, scan date and decision. If you publish to an authorized test registry, also record the registry digest and verification result. Keep all of these together so a reviewer can reproduce the decision.

| File | What it is |
|---|---|
| [`Dockerfile`](Dockerfile) | A hardened, annotated two-stage build of the Python ticket-desk server (Streamable HTTP) |
| [`.dockerignore`](.dockerignore) | Keeps secrets, caches, tests and git history out of the build context |
| [`Dockerfile.naive`](Dockerfile.naive) | The "find the problems" exercise from the video, as a file you can scan |
| [`ci-pipeline.yml.example`](ci-pipeline.yml.example) | An annotated GitHub Actions workflow: test, build, scan before push, sign the digest, attest, verify. Renamed so it does not run here |

## What you need

- A running Docker Engine with Buildx and the [Deep Dive A Python lab](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/). Check `docker version` for both client and server, then run the six Python tests from that lab before packaging it.
- [Trivy](https://trivy.dev/latest/docs/), [Syft and Grype](https://oss.anchore.com/docs/) on your PATH. Each is a single binary, and each is also available as a container image; the commands below assume the binaries.
- Optional tools include [Cosign](https://docs.sigstore.dev/) for part 5 and Node 22.23.5 for the Inspector step in part 1.

Pin the scanners too. Install a specific version from the project's release page rather than "latest", and record it. In March 2026, a hijacked scanner action was the attack.

## Part 1: build the hardened image (15 min)

**Which files reach the running server?** In the [two-stage build](https://docs.docker.com/build/building/multi-stage/), each `FROM` starts from the Python base. Trace the two `COPY --from=build` instructions. Can you explain why the server can import `mcp` even though `/app/requirements.txt` is absent?

<!-- lab-figure layers -->

The builder installs the packages in `/opt/venv`. The runtime receives that directory, `server.py` and `app.py`. It also inherits everything in its own base, including the shell. Check that distinction when you read the package inventory in part 2.

1. From the repository root, create a clean build directory. This avoids copying any local secrets, test output or virtual environments and leaves the Python lab untouched. Keep the same terminal for the build.

   ```bash
   source_dir="Deep Dive A - Build an MCP Server from Scratch/lab"
   lab_dir="$PWD/Deep Dive B - DevSecOps Containers, Scanning and CI-CD/lab"
   build_dir=$(mktemp -d)
   revision=$(git rev-parse HEAD)
   git status --short -- "$source_dir/server.py" "$source_dir/app.py" "$source_dir/requirements.txt" \
     "$lab_dir/Dockerfile" "$lab_dir/.dockerignore"
   cp "$source_dir/server.py" "$source_dir/app.py" "$source_dir/requirements.txt" "$build_dir/"
   cp "$lab_dir/Dockerfile" "$lab_dir/.dockerignore" "$build_dir/"
   cd "$build_dir"
   ```

2. **Could two builds show the same revision but run different code?** The `GIT_SHA` argument supplies a label. The copy commands take files from your working directory, including uncommitted changes. Record any edits listed by Git and the base pin you add to the temporary Dockerfile below. Describe this build as a local variant of the recorded commit.
3. Pin the base by digest. Resolve the digest for the tag, then replace the `ARG BASE_IMAGE=` line with the pinned form:

   ```bash
   docker buildx imagetools inspect python:3.13-slim
   # ARG BASE_IMAGE=python:3.13-slim@sha256:<the digest you just printed>
   ```

   Use the top-level `Digest:` value only once, including the `sha256:` prefix. A [digest pin](https://docs.docker.com/dhi/explore/security-concepts/digests/) keeps selecting that content when a tag moves. If the content disappears, the build fails. Tools such as Renovate or Dependabot can keep the pin current through pull requests.

4. Build, then run it published to localhost only and with a read-only root filesystem:

   ```bash
   docker build -t ticket-desk:dev --build-arg GIT_SHA="$revision" .
   docker run --rm --name ticket-desk-lab --read-only -p 127.0.0.1:8000:8000 ticket-desk:dev
   ```

5. In a second terminal, prove three things:

   ```bash
   # Optional Inspector check. Expect get_ticket and close_ticket.
   npx @modelcontextprotocol/inspector@2.19.0 --cli http://127.0.0.1:8000/mcp --transport http --method tools/list
   # It runs as a non-root UID
   docker exec ticket-desk-lab id
   # After 30 seconds the TCP liveness check should report healthy.
   docker inspect ticket-desk-lab --format '{{.State.Health.Status}}'
   # A forged Host header is refused (421), the DNS-rebinding guard from Deep Dive A
   curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:8000/mcp -H "Host: evil.example" \
     -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{}}'
   ```

6. Return to the build terminal and press Ctrl+C. The container stops and the image remains available. Record the platform, local image ID, user and command history. These are useful review clues. Inspecting history alone cannot rule out hidden credentials.

   ```bash
   docker image inspect ticket-desk:dev --format '{{.Os}}/{{.Architecture}} {{.Id}}'
   docker image inspect ticket-desk:dev --format '{{index .Config.Labels "org.opencontainers.image.revision"}}'
   docker history ticket-desk:dev
   docker inspect ticket-desk:dev --format '{{json .Config.Env}}'   # ENV is visible to anyone who can pull
   docker inspect ticket-desk:dev --format '{{.Config.User}}'       # 65532:65532
   ```

**Checkpoint.** Expect UID 65532, a healthy listener, an invalid Host response of 421 and two tools in the optional Inspector check. A listening port alone tells you nothing about which tools work. If port 8000 is busy, use `127.0.0.1:8001:8000` and change only the client URLs to port 8001. If the Docker build cannot find a file, verify the five files with `ls -la` in the temporary directory.

**Match the platform.** Find the platform from step 6 in the base image listing from step 3. Record that platform’s manifest digest beside the top-level digest. Which one would you pin to support both amd64 and arm64? Choose the index digest after verifying that it lists both platforms. The local image ID from step 6 identifies your build and cannot serve as the base image pin.

**Before reuse.** `python:3.13-slim` still contains a shell and a package manager. The next step up is a distroless or hardened base with no shell at all (the research brief compares the options), which can reduce the runtime footprint but complicates debugging. Also add `pip-compile --generate-hashes` and `--require-hashes` so a substituted dependency cannot install.

## Part 2: scan it, three ways (15 min)

Different scanners look for different things. Run all three and compare.

```bash
# 1) Vulnerabilities in OS packages and Python libraries, failing on fixable HIGH/CRITICAL
trivy image --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ticket-desk:dev
# Also inspect unfiltered results. A finding without a patch may still need an urgent response.
trivy image --scanners vuln ticket-desk:dev

# 2) Secrets and misconfiguration inside the image (not just the code)
trivy image --scanners secret,misconfig ticket-desk:dev

# 3) The Dockerfile itself, before building
trivy config .

# 4) The inventory: an SBOM in CycloneDX, then Grype matching it against vulnerability data
syft ticket-desk:dev -o cyclonedx-json=sbom.cdx.json
grype sbom:./sbom.cdx.json
```

**Checkpoint.** Confirm that the inventory contains the Python `mcp` package and matches the direct version in `requirements.txt`. For a finding, record the affected package and version, whether a fix exists and your next action. If there are no findings, record the database date and scan scope. If a database download or scanner fails, mark the scan incomplete.

Things to notice:

- The SBOM is the inventory, not a verdict. Open `sbom.cdx.json` and count the components. Grype uses the packages Syft identified. An independent image scan may detect a different set. Neither result proves there are no problems.
- Grype's table sorts by a risk score and includes EPSS and, in the annotations column, `(kev)` for anything in CISA's Known Exploited Vulnerabilities catalog. That is the triage order from the video, built into the output. Try `grype sbom:./sbom.cdx.json --sort-by kev` and `--only-fixed`.
- Run the same scan a week later. New CVEs appear after you ship, which is why registries rescan stored images.

Now scan the naive Dockerfile and see how much a configuration scanner catches before an image is even built:

```bash
trivy config "$lab_dir"
# If Trivy does not pick the file up by name, tell it the type explicitly:
trivy config --file-patterns "dockerfile:Dockerfile.naive" "$lab_dir"
```

## Part 3: find the problems (12 min)

Read [`Dockerfile.naive`](Dockerfile.naive) and its commented pipeline as a hypothetical example without an ignore file. Do not build it. The sample contains a placeholder key, and the surrounding lab’s actual `.dockerignore` excludes `.env`. Find at least eight problems and name a fix for each. Check the base tag, what is copied in, where the key lives, who the app runs as, the action pin, the order of push and scan, and what happens when the scan fails. Hint from the video: look hard at `|| true`.

<details>
<summary>Answers (at least ten)</summary>

| # | Problem | Fix |
|---|---|---|
| 1 | `FROM python:latest`: a moving tag, and a full image with compilers and tools | A minimal base pinned by digest |
| 2 | `COPY . /app` with no `.dockerignore`: `.env`, `.git`, keys and tests all land in a layer | Copy only what the runtime needs; add `.dockerignore` |
| 3 | Single stage: pip caches and build tools ship in the final image | Multi-stage build; copy only the virtual environment and code |
| 4 | Dependencies installed without pins or hashes | Pin exact versions and use `--require-hashes` |
| 5 | `ENV OPENAI_API_KEY=...`: a secret in the image config, visible with `docker inspect` to anyone who can pull | Inject at run time from a secrets manager; rotate any real exposed key |
| 6 | `RUN rm /app/.env`: the file is still in the earlier `COPY` layer | Never copy it in; `.dockerignore` |
| 7 | No `USER`: the server runs as root | `USER 65532:65532`; in Kubernetes also `runAsNonRoot` |
| 8 | `trivy-action@master`: a moving branch whose target could change | Pin to a full commit SHA of a post-incident release |
| 9 | `docker push` runs before the scan | Build and load locally, scan, then push |
| 10 | `trivy ... \|\| true`: the scanner can never fail the build | Remove it; set `--exit-code 1` and let the gate work |
| 11 | Pushing and deploying `:latest`, nothing signed | Tag by commit, sign and deploy by digest |

</details>

## Part 4: triage by real risk (8 min)

A scan of a different image produced six findings. The policy is the one from the video: block anything on KEV, anything with EPSS of 0.1 or higher, and any fixable CRITICAL (CVSS 9.0 or higher). For remaining findings, document verified lack of impact with VEX or request a time-limited exception for a risk with no fix. An exception needs an owner, mitigations and approval. The automated severity gate in the example workflow is separate and does not implement this manual policy. These are illustrative numbers, not real CVEs.

| ID | CVSS | EPSS | KEV | Fix available | Note |
|---|---|---|---|---|---|
| A | 9.8 | 0.92 | yes | yes | |
| B | 9.1 | 0.01 | no | yes | |
| C | 7.8 | 0.03 | no | no | |
| D | 8.1 | 0.02 | no | yes | code never called |
| E | 5.3 | 0.01 | no | yes | |
| F | 7.5 | 0.61 | no | yes | |

Decide for each: block, exception, VEX, or backlog, and say why. Three should block.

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

Blocked: A, B, F. Often the fastest way to clear B, E and F at once is a newer minimal base image.

To make D stick in the tools, write an OpenVEX document and pass it to the scanner: `grype --vex vex.openvex.json ...` or `trivy image --vex vex.openvex.json ...`. The statement names the product by digest, the vulnerability, the status `not_affected`, and a justification such as `vulnerable_code_not_in_execute_path`.
</details>

## Part 5: sign the digest and read the pipeline (15 min)

**Would a green run authorize deployment?** Open [the example workflow](ci-pipeline.yml.example). It is a reading exercise with placeholder action SHAs and requires the [tool-list snapshot](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/exercises.md) from Deep Dive A. On a push to `main`, after checks pass, the publishing job builds once for `linux/amd64`, scans locally, pushes, pulls by digest and compares the two image IDs.

<!-- lab-figure evidence -->

1. **Read the final step.** Cosign checks the image signature and the CycloneDX inventory attestation against the expected workflow identity and issuer. The workflow creates a provenance attestation, but its final `echo` only asks for review. It also leaves the local scan without a signed report tied to the registry digest. There is no deployment step.
2. **Decide what is missing.** [Verify the provenance](https://slsa.dev/spec/v1.2/verifying-artifacts) against the trusted builder and expected source revision. Check that its `subject` digest identifies the release candidate. Request the scan report and the record linking the scanned image ID to that digest and platform.

   Without an approved test registry, skip step 3 and answer the review questions. The local route ends without an upload or signature.

3. **Optional registry exercise.** Only continue after the scan passes and you have permission to publish a disposable image and attestations. Cosign can also publish signing information to a transparency log. Use public training data, a registry that supports signatures and a fresh working directory for test keys. Keep the private key out of the repository and the Docker build context. Set `REPOSITORY` to the approved registry path without a tag.

   ```bash
   docker tag ticket-desk:dev "${REPOSITORY:?Set the authorized lab repository}:lab-$revision"
   docker push "$REPOSITORY:lab-$revision"
   ```

   Set `DIGEST` to the complete `sha256:...` value printed by the push.

   ```bash
   docker buildx imagetools inspect "$REPOSITORY@${DIGEST:?Set the digest from the push}"
   ```

   [Inspect the registry object](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/). For a single image manifest, set `MANIFEST=$DIGEST`. For an index or manifest list, record the index digest and set `MANIFEST` to the digest of the entry matching your platform from part 1. Stop if the match is missing or ambiguous. This exercise signs just that platform’s manifest.

   ```bash
   IMAGE="$REPOSITORY@${MANIFEST:?Set the platform manifest digest}"
   docker pull "$IMAGE"
   docker image inspect --format '{{.Os}}/{{.Architecture}} {{.Id}}' ticket-desk:dev "$IMAGE"
   ```

   Compare both lines with the platform and local image ID recorded in part 1. Stop if either differs. The manifest digest identifies the registry object you will sign. The local ID helps connect it to the build you scanned. Use the SBOM from that same build.

   ```bash
   cd "$(mktemp -d)"
   cosign generate-key-pair
   cosign sign --key cosign.key "$IMAGE"
   cosign verify --key cosign.pub "$IMAGE"
   cosign attest --key cosign.key --type cyclonedx --predicate "$build_dir/sbom.cdx.json" "$IMAGE"
   cosign verify-attestation --key cosign.pub --type cyclonedx "$IMAGE"
   ```

   **Checkpoint.** Verify both the signature and the SBOM attestation for the same digest. Review the inventory inside the attestation. A signature alone does not establish that a scan passed. Follow the [Sigstore verification guide](https://docs.sigstore.dev/cosign/verifying/verify/) for identity and trust settings.

Questions to answer in your own words:

- The scan report names yesterday’s image ID. Today’s build has the same revision label and a new ID. Can you reuse the report?
- Where would an attacker who controlled a tag of `trivy-action` get stopped in this workflow, and where would they succeed in `Dockerfile.naive`'s pipeline?
- An index lists two platforms. Staging passed on amd64 and production runs on arm64. Is the same index digest enough?

<details>
<summary>Suggested answers</summary>

- Scan today’s image. Even with the same revision label, a rebuild can resolve different dependencies or produce different metadata. Push the scanned image without rebuilding, compare image IDs after pulling by digest, and tie the report to that digest and platform.
- After the placeholders are replaced by reviewed commit SHAs, moving a tag will not change the action code. The naive version tracks a moving branch. Its separate scan command also suppresses failures.
- Hold the release. The index can select a different manifest on arm64. Identify that manifest, obtain its scan and inventory, verify its signer and build evidence, and test it on arm64 in staging. Promote the tested digest on that platform without rebuilding. Verify the evidence again before deployment.
</details>

## Where this leaves you

Hand a teammate your decision record. Can they identify the platform, build, scan results, remaining risks and evidence still missing? Label any skipped steps explicitly. A successful local scan alone does not approve a deployment.

Back to [Deep Dive B](../README.md) · [Research brief](../research-brief.md) with the tool tables and sources · [Deep Dive A lab](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/)
