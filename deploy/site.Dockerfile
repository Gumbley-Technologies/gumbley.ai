# syntax=docker/dockerfile:1
#
# The Gumbley AI product site: landing, pricing, models, assistant, sign-up and
# billing pages. Static files only, separate from the Open WebUI image, so either
# one can be rebuilt or rolled back alone. Build from the repository root:
#
#   docker build -f deploy/site.Dockerfile -t gumbley-site .
FROM node:22-alpine AS build
WORKDIR /site
COPY product-site/ ./
RUN node build.mjs

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY product-site/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist/ /usr/share/nginx/html/
