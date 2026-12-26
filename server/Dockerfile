# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Daniel Sterzeck Dian
# MCP server over stdio. Build from the repository root: docker build -f server/Dockerfile .
# The base image is pinned by digest; Dependabot updates it.
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /app
COPY server/package.json server/package-lock.json server/tsconfig.json ./
RUN npm ci --ignore-scripts
COPY server/src ./src
RUN npm run build && npm prune --omit=dev --ignore-scripts

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server/package.json LICENSE ./
USER node
ENTRYPOINT ["node", "dist/index.js"]
