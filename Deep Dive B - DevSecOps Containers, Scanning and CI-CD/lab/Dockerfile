# syntax=docker/dockerfile:1
#
# Hardened example Dockerfile for the ticket-desk MCP server from Deep Dive A (Python, Streamable HTTP).
# Follow Part 1 of README.md. In a clean folder, put this file and .dockerignore alongside
# server.py, app.py and requirements.txt from Deep Dive A. Build from that folder.
#
# The runtime inherits the Python base (including its shell) and adds the virtual environment
# and two application files. Run as a non-root user and keep credentials out of the image.

# ---------- Build stage: has pip and build tools; nothing from here ships unless copied ----------
# The default tag can move. Part 1 resolves and reviews its top-level index digest, then
# passes --build-arg BASE_IMAGE="python:3.13-slim@${base_digest}" to pin both stages.
# The optional release template uses the default, so pin that default before using it.
ARG BASE_IMAGE=python:3.13-slim
FROM ${BASE_IMAGE} AS build

ENV PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_NO_CACHE_DIR=1 \
    PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

# Dependencies first, so this layer is cached until requirements.txt changes.
COPY requirements.txt .
# The lab pins the direct dependency. For production, lock transitive dependencies with hashes:
#   pip-compile --generate-hashes --output-file=requirements.lock requirements.txt
#   pip install --require-hashes -r requirements.lock   # copy the lock into the stage first
RUN python -m venv /opt/venv && /opt/venv/bin/pip install -r requirements.txt

# Only the files the server needs. .dockerignore keeps tests, caches and local env files out of the context.
COPY server.py app.py ./

# ---------- Runtime stage: fresh base, only the virtual environment and the code ----------
FROM ${BASE_IMAGE}

# Metadata for traceability (CI fills these from the commit; see ci-pipeline.yml.example).
ARG GIT_SHA=unknown
LABEL org.opencontainers.image.title="ticket-desk" \
      org.opencontainers.image.description="Deep Dive A lab MCP server, hardened build example" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.licenses="MIT"

ENV PATH="/opt/venv/bin:$PATH" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
# Host headers the server accepts. Behind a proxy, set this to your real host name at run time.
ENV MCP_ALLOWED_HOSTS="localhost:*,127.0.0.1:*"

WORKDIR /app
COPY --from=build /opt/venv /opt/venv
COPY --from=build /app/server.py /app/app.py ./

# Non-root. A numeric UID works without a passwd entry and matches the common "nonroot" convention (65532).
# The app writes nothing, so it also runs with a read-only root filesystem (docker run --read-only).
USER 65532:65532

EXPOSE 8000

# Liveness only. This verifies a listener, while the Inspector checks MCP behavior.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["python", "-c", "import socket; socket.create_connection(('127.0.0.1', 8000), timeout=3).close()"]

# Listen on all interfaces inside the container; publish it to localhost only on the host:
#   docker run --rm --read-only -p 127.0.0.1:8000:8000 ticket-desk:dev
# The Host-header check in app.py still applies, so a request with Host: evil.example gets 421.
ENTRYPOINT ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]

# Deliberately absent: API keys, .env files, a shell session, a package manager step in the runtime stage,
# and "RUN rm" of anything secret (deleting in a later layer does not remove it from an earlier one).
