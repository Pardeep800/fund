SHELL := /bin/bash
DC := $(shell if command -v docker compose >/dev/null 2>&1; then echo "docker compose"; else echo "docker-compose"; fi)
API_GATEWAY_PORT ?= 5000

.PHONY: help install start dev build test lint clean clean-docker logs logs-service status \
	docker-build docker-up docker-down docker-restart docker-restart-service docker-rebuild \
	start-api-gateway start-auth start-verification start-notification health

help:
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS":.*?## "}; {printf "\033[36m%-28s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies (pnpm)
	@command -v pnpm >/dev/null 2>&1 || { echo "pnpm not found, installing..."; npm install -g pnpm; }
	pnpm install

start: ## Start all services with Docker
	$(DC) up -d
	@echo "Services started. Use 'make logs' or 'make health'"

restart: ## Restart all services with Docker
	$(DC) restart
	@echo "Services restarted. Use 'make logs' or 'make health'"

dev: ## Alias to start (containers run node directly)
	$(DC) up -d

build: ## Build docker images
	$(DC) build

test: ## Placeholder for tests
	@echo "No tests configured"

lint: ## Lint workspace
	@echo "Running ESLint..."
	npx eslint .

clean: ## Stop and remove volumes
	$(DC) down -v || true

clean-docker: ## Prune Docker cache and reinstall deps
	$(DC) down || true
	docker system prune -a --volumes -f
	rm -rf node_modules services/*/node_modules || true
	pnpm store prune || true
	pnpm install

docker-build: ## Build images
	$(DC) build

docker-up: ## Up
	$(DC) up -d

docker-down: ## Down
	$(DC) down

docker-restart: ## Restart all
	$(DC) restart

docker-restart-service: ## Restart one service (SERVICE=auth-service)
	$(DC) restart $(SERVICE)

docker-rebuild: ## Rebuild no-cache and up
	$(DC) down
	$(DC) build --no-cache
	$(DC) up -d

logs: ## Follow all logs
	$(DC) logs -f

logs-service: ## Follow one service logs (SERVICE=name)
	$(DC) logs -f $(SERVICE)

status: ## Show status
	$(DC) ps

start-api-gateway: ## Start only API Gateway
	$(DC) up -d api-gateway

start-auth: ## Start only Auth Service
	$(DC) up -d auth-service

start-verification: ## Start only Verification Service
	$(DC) up -d verification-service

start-notification: ## Start only Notification Service
	$(DC) up -d notification-service

health: ## Check health of core services
	@echo "Checking service health..."
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:$(API_GATEWAY_PORT)/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ API Gateway: UP' } catch { Write-Output '❌ API Gateway: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5001/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ Auth Service: UP' } catch { Write-Output '❌ Auth Service: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5002/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ Verification Service: UP' } catch { Write-Output '❌ Verification Service: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5007/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ Notification Service: UP' } catch { Write-Output '❌ Notification Service: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5003/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ Document Service: UP' } catch { Write-Output '❌ Document Service: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5010/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ AI Service: UP' } catch { Write-Output '❌ AI Service: DOWN' }"
	@powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5015/health' -UseBasicParsing -TimeoutSec 2 | Out-Null; Write-Output '✅ Audit Service: UP' } catch { Write-Output '❌ Audit Service: DOWN' }"

