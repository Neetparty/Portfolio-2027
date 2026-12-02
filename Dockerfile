FROM node:24.22.3-alpine@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5 AS builder

WORKDIR /usr/src/app
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm install --global bun@1.3.14

COPY package.json bun.lock ./
COPY scripts/prepare-hooks.mjs ./scripts/
RUN bun install --frozen-lockfile

COPY . .
# Keep the runtime copy valid when the project has no public assets yet.
RUN mkdir -p public && NEXT_OUTPUT_STANDALONE=1 bun run build

FROM alpine:3.24.4@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf AS runner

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
