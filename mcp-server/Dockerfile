# syntax=docker/dockerfile:1
FROM node:22-alpine AS fetch
ARG AADSEC_VERSION=0.3.1
ARG TARGETARCH
RUN apk add --no-cache ca-certificates coreutils curl \
    && case "${TARGETARCH}" in amd64|arm64) ;; *) echo "TARGETARCH must be amd64 or arm64" >&2; exit 2 ;; esac \
    && printf '%s' "${AADSEC_VERSION}" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' \
    && asset="aadsec-agent_${AADSEC_VERSION}_linux_${TARGETARCH}" \
    && base_url="https://github.com/aadieng100/aadsec-public/releases/download/v${AADSEC_VERSION}" \
    && curl --fail --location --silent --show-error --retry 3 \
      --output /tmp/SHA256SUMS "${base_url}/SHA256SUMS" \
    && curl --fail --location --silent --show-error --retry 3 \
      --output "/tmp/${asset}" "${base_url}/${asset}" \
    && checksum="$(awk -v asset="${asset}" '$2 == asset || $2 == "*" asset { print $1 }' /tmp/SHA256SUMS)" \
    && printf '%s' "${checksum}" | grep -Eq '^[0-9a-fA-F]{64}$' \
    && printf '%s  %s\n' "${checksum}" "${asset}" > /tmp/agent.sha256 \
    && cd /tmp \
    && sha256sum --strict -c agent.sha256 \
    && install -m 0755 "${asset}" /aadsec-agent

FROM node:22-alpine
COPY --from=fetch /aadsec-agent /usr/local/bin/aadsec-agent
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin/aadsec-mcp.mjs ./bin/aadsec-mcp.mjs
RUN chown -R node:node /app
USER node
ENTRYPOINT ["node", "/app/bin/aadsec-mcp.mjs"]
