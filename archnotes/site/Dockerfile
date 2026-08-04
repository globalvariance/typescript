# Multi-stage build producing a static export served by nginx — matches the
# "documentation site, not a web app" architecture (see docs/adr/0003).
#
# Build context must be the REPOSITORY ROOT (not site/), since the content
# loader reads ../docs at build time:
#   docker build -f site/Dockerfile -t forge-playbook-site .
FROM node:20-alpine AS build
WORKDIR /app
COPY site/package.json site/package-lock.json* ./
RUN npm ci
COPY site/ .
COPY docs/ ../docs/
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost/ || exit 1
