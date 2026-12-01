# MarketIQ AI container image. Used for local Docker and for Render's free Docker web service.
# - Everything heavy (npm ci, next build) happens at BUILD time so the runtime stays small (~250 MB RSS).
# - Listens on $PORT (Render sets 10000; defaults to 3000 locally). Runs as the unprivileged "node" user.
# - On every start: apply migrations + (re)seed demo data (fast), then start Next directly with node (no npx wrapper).
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN NODE_OPTIONS=--max-old-space-size=1536 NEXT_TELEMETRY_DISABLED=1 npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 NEXT_TELEMETRY_DISABLED=1 \
    DATABASE_PATH=/data/marketiq.db UPLOAD_DIR=/data/uploads \
    NODE_OPTIONS="--max-old-space-size=256 --max-semi-space-size=8" MALLOC_ARENA_MAX=2
COPY --from=build --chown=node:node /app ./
RUN mkdir -p /data && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 3000
CMD ["sh", "-c", "mkdir -p \"$(dirname \"$DATABASE_PATH\")\" \"$UPLOAD_DIR\" && node --import tsx scripts/seed.ts && exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p \"${PORT:-3000}\""]
