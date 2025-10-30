FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN apk add --no-cache ca-certificates
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY packages/ ./packages/
COPY services/notification-service/package.json ./services/notification-service/package.json
RUN pnpm install --no-frozen-lockfile --filter notification-service...
COPY . ./
WORKDIR /app/services/notification-service
EXPOSE 5007
CMD ["pnpm", "start"]


