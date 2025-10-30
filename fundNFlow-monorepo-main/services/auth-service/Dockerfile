FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN apk add --no-cache ca-certificates
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY packages/ ./packages/
COPY services/auth-service/package.json ./services/auth-service/package.json
RUN pnpm install --no-frozen-lockfile --filter @fundnflow/auth-service...
COPY . ./
WORKDIR /app/services/auth-service
EXPOSE 5001
CMD ["pnpm", "start"]


