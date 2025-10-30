FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY packages/ ./packages/
COPY services/audit-service/package.json ./services/audit-service/package.json
RUN pnpm install --no-frozen-lockfile -r
COPY . ./
WORKDIR /app/services/audit-service
EXPOSE 5015
CMD ["pnpm", "start"]


