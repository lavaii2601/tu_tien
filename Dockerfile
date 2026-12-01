# syntax=docker/dockerfile:1
# Thiên Mệnh Vô Danh — one image serves the game client and the API (Railway, Fly, any Docker host).

FROM node:22-alpine AS build
WORKDIR /app
# Manifests first so dependency install is cached between source changes.
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/client/package.json apps/client/
COPY apps/server/package.json apps/server/
RUN npm ci
COPY packages/shared packages/shared
COPY apps/client apps/client
COPY apps/server apps/server
# VITE_API_BASE is baked into the client at build time; default "/api" (same origin).
ARG VITE_API_BASE=/api
ENV VITE_API_BASE=${VITE_API_BASE}
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/package.json packages/shared/
COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/apps/server/package.json apps/server/
COPY --from=build /app/apps/server/dist apps/server/dist
COPY --from=build /app/apps/client/package.json apps/client/
COPY --from=build /app/apps/client/dist apps/client/dist
# File-storage fallback directory (only used when DATABASE_URL is not set).
RUN mkdir -p apps/server/.data && chown node:node apps/server/.data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s --start-period=15s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" >/dev/null || exit 1
CMD ["node", "--enable-source-maps", "apps/server/dist/main.js"]
