# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Daniel Sterzeck Dian
# MCP server over stdio. Build from the repository root: docker build -f server/Dockerfile .
# The base image is pinned by digest; Dependabot updates it.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build
WORKDIR /app
COPY server/package.json server/package-lock.json server/tsconfig.json ./
RUN npm ci --ignore-scripts
COPY server/src ./src
RUN npm run build && npm prune --omit=dev --ignore-scripts

FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server/package.json LICENSE ./
USER node
ENTRYPOINT ["node", "dist/index.js"]
