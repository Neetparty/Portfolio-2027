# Alpine 3.24.4; apply security fixes from the stable branch to both stages.
FROM alpine:3.24.4 AS base
RUN apk upgrade --no-cache

FROM base AS builder

WORKDIR /usr/src/app
ENV NEXT_TELEMETRY_DISABLED=1

RUN apk add --no-cache nodejs

# Install Bun 1.3.14 directly so the builder does not need npm.
ARG TARGETARCH
RUN set -eu; \
    case "$TARGETARCH" in \
        amd64) artifact=bun-linux-x64-musl-baseline; checksum=56a7d6806cf155536c0178f0ea5fbd098e684fa509ebdb4fc0a7e19fb65382dc ;; \
        arm64) artifact=bun-linux-aarch64-musl; checksum=b98e0ad3625c5c00d1d5b5ff55605c7adddbfae151861e68ade57b2d3b8703bb ;; \
        *) printf 'Unsupported architecture: %s\n' "$TARGETARCH" >&2; exit 1 ;; \
    esac; \
    wget -q -O /tmp/bun.zip "https://github.com/oven-sh/bun/releases/download/bun-v1.3.14/$artifact.zip"; \
    printf '%s  /tmp/bun.zip\n' "$checksum" | sha256sum -c -; \
    unzip -p /tmp/bun.zip "$artifact/bun" > /usr/local/bin/bun; \
    chmod 0755 /usr/local/bin/bun; \
    rm /tmp/bun.zip

COPY package.json bun.lock ./
COPY scripts/prepare-hooks.mjs ./scripts/
RUN bun install --frozen-lockfile

COPY . .
# Keep the runtime copy valid when the project has no public assets yet.
RUN mkdir -p public && NEXT_OUTPUT_STANDALONE=1 bun run build

FROM base AS runner

WORKDIR /usr/src/app
RUN apk add --no-cache dumb-init gcompat libstdc++ \
    && addgroup -S nextjs && adduser -S -G nextjs nextjs

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=builder /usr/local/bin/bun /usr/local/bin/bun
COPY --from=builder --chown=nextjs:nextjs /usr/src/app/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /usr/src/app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nextjs /usr/src/app/public ./public

USER nextjs
EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["bun", "server.js"]
