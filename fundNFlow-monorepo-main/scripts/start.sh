#!/usr/bin/env bash
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ok() { echo -e "${GREEN}✅ $1${NC}"; }
err() { echo -e "${RED}❌ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }
inf() { echo -e "${BLUE}ℹ️  $1${NC}"; }

echo "🚀 FundNflow Backend Monorepo Startup"
echo "===================================="

echo "🔍 Checking prerequisites..."
if ! docker info > /dev/null 2>&1; then
  err "Docker is not running"
  inf "Start Docker Desktop and re-run"
  exit 1
fi
ok "Docker is running"

if ! command -v docker compose >/dev/null 2>&1 && ! command -v docker-compose >/dev/null 2>&1; then
  err "Docker Compose not found"
  inf "Install Docker Compose"
  exit 1
fi
ok "Docker Compose is available"

if ! command -v pnpm >/dev/null 2>&1; then
  warn "pnpm not found. Installing..."
  npm install -g pnpm || { err "Failed to install pnpm"; exit 1; }
  ok "pnpm installed"
else
  ok "pnpm is available"
fi

echo "\n📦 Installing dependencies..."
pnpm install
ok "Dependencies installed"

echo "\n🔧 Building Docker images..."
if command -v docker compose >/dev/null 2>&1; then CMD="docker compose"; else CMD="docker-compose"; fi
$CMD build
ok "Images built"

echo "\n🎯 Starting services..."
$CMD up -d
ok "Services started"

echo "\n⏳ Waiting for services to be ready..."
sleep 12

echo "\n🏥 Checking service health..."
SERVICES=(
  "API Gateway::5000/health"
  "Auth Service::5001/health"
  "Verification Service::5002/health"
  "Notification Service::5007/health"
)

ALL_HEALTHY=true
for S in "${SERVICES[@]}"; do
  NAME=${S%%::*}
  PATH=${S##*::}
  if powershell -Command "try { Invoke-WebRequest -Uri 'http://localhost:${PATH}' -UseBasicParsing -TimeoutSec 5 | Out-Null; exit 0 } catch { exit 1 }" 2>/dev/null; then
    ok "$NAME is healthy"
  else
    err "$NAME is not responding"
    ALL_HEALTHY=false
  fi
done

echo ""
if [ "$ALL_HEALTHY" = true ]; then
  ok "All services healthy"
  echo "\n📍 Service URLs:"
  echo "   🌐 API Gateway: http://localhost:5000"
  echo "   🔐 Auth Service: http://localhost:5001"
  echo "   🔎 Verification Service: http://localhost:5002"
  echo "   📬 Notification Service: http://localhost:5007"
  echo "\n📍 Datastores:"
  echo "   🍃 MongoDB: ${MONGODB_URI:-MongoDB Atlas Cluster}"
  echo "   ⚡ Redis: redis://localhost:6380"
  echo "\n🔧 Useful:"
  echo "   View logs: $CMD logs -f"
  echo "   Stop: $CMD down"
  echo "   Health re-check: ./scripts/health.sh"
else
  warn "Some services not healthy yet"
  inf "They may need more time. Try ./scripts/health.sh in a minute."
fi


