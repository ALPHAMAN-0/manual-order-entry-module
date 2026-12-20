FROM node:24-alpine AS source
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

FROM source AS setup
USER node
CMD ["sh", "-c", "npm run db:migrate && npm run db:seed && npm run db:seed:demo"]

FROM source AS build
ENV BUILD_STANDALONE=1
RUN npm run build

FROM node:24-alpine AS app
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD wget -qO /dev/null "http://127.0.0.1:${PORT}/orders" || exit 1
CMD ["node", "server.js"]
