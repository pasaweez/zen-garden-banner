# One image: the small server and the built site. It has no npm packages.
FROM node:24.20.0-slim@sha256:ba849c60be29959425b8734d57b8b4b7d56f98edd9504c9af091d5281095a71e AS build
WORKDIR /app
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 COREPACK_HOME=/opt/corepack
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && corepack install && pnpm fetch
COPY apps ./apps
COPY garden.js profile.mjs ./
RUN pnpm install --offline --frozen-lockfile && pnpm build

FROM node:24.20.0-slim@sha256:ba849c60be29959425b8734d57b8b4b7d56f98edd9504c9af091d5281095a71e
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080 STATIC_DIR=/app/dist
COPY LICENSE package.json server.mjs cache.mjs limits.mjs profile.mjs ./
COPY --from=build /app/apps/web/dist ./dist
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
