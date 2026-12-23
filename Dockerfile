FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Coolify passes its own address as a build argument, so a preview points to itself
ARG COOLIFY_URL
ARG IMPRINT_ADDRESS
ARG IMPRINT_PHONE
ENV SITE=$COOLIFY_URL IMPRINT_ADDRESS=$IMPRINT_ADDRESS IMPRINT_PHONE=$IMPRINT_PHONE
RUN npm run build && ./check.sh

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/health || exit 1
