#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

ok() { echo -e "${GREEN}✅ $1${NC}"; }
err() { echo -e "${RED}❌ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }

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
else
  warn "Some services are unhealthy"
  echo "Tip: check logs with 'docker compose logs -f'"
fi


