FROM node:20-alpine
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
RUN apk add --no-cache ca-certificates
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY pnpm-lock.yaml ./
COPY packages/ ./packages/
COPY services/document-service/package.json ./services/document-service/package.json
RUN pnpm install --no-frozen-lockfile -r
COPY . ./
WORKDIR /app/services/document-service
RUN mkdir -p uploads/temp
EXPOSE 5003
CMD ["pnpm", "start"]
