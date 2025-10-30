FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN apk add --no-cache ca-certificates
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY packages/ ./packages/
COPY services/api-gateway/package.json ./services/api-gateway/package.json
RUN pnpm install --no-frozen-lockfile --filter @fundnflow/api-gateway...
COPY . ./
WORKDIR /app/services/api-gateway
EXPOSE 5000
CMD ["pnpm", "start"]

