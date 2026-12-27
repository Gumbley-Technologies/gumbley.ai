# syntax=docker/dockerfile:1
#
# The Gumbley AI product site: landing, product, pricing, sign-up and billing
# pages. Static files only, separate from the Open WebUI image, so either
# one can be rebuilt or rolled back alone. Build from the repository root:
#
#   docker build -f deploy/site.Dockerfile -t gumbley-site .
#
# Both images are pinned by digest, so a rebuild gives the same result. They
# don't update themselves: when nginx publishes a security fix, change the
# version and digest below. https://nginx.org/en/security_advisories.html
FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /site
COPY product-site/ ./
RUN node build.mjs

FROM nginx:1.30.9-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d
COPY product-site/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /site/dist/ /usr/share/nginx/html/
USER nginx
EXPOSE 8080
ENTRYPOINT ["nginx", "-g", "daemon off;"]
CMD []
