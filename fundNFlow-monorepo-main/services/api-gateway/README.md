# FundNflow API Gateway

The API Gateway serves as the single entry point for all client requests to the FundNflow microservices.

## Services Configured

- **Auth Service** (`/api/auth`) → `http://auth-service:5001`
- **Verification Service** (`/api/verification`) → `http://verification-service:5002`
- **Document Service** (`/api/documents`) → `http://document-service:5003`
- **Notification Service** (`/api/notifications`) → `http://notification-service:5007`

## Features

- ✅ Request routing and load balancing
- ✅ Rate limiting per service
- ✅ CORS configuration
- ✅ Error handling and logging
- ✅ Health check endpoints
- ✅ Request/response logging

## Environment Variables

```bash
API_GATEWAY_PORT=5000
AUTH_SERVICE_URL=http://auth-service:5001
VERIFICATION_SERVICE_URL=http://verification-service:5002
DOCUMENT_SERVICE_URL=http://document-service:5003
NOTIFICATION_SERVICE_URL=http://notification-service:5007
```

## Running the Gateway

```bash
# Development
npm run dev

# Production
npm start

# Docker
docker-compose up api-gateway
```

## Testing Routes

```bash
# Health check
curl http://localhost:5000/health

# Auth service
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"mobile": "9876543210"}'

# Document service
curl http://localhost:5000/api/documents/health

# Verification service
curl -X POST http://localhost:5000/api/verification/pan \
  -H "Content-Type: application/json" \
  -d '{"pan": "ABCDE1234F"}'
```

## Troubleshooting

1. **Service not responding**: Check if the target service is running and healthy
2. **CORS issues**: Verify CORS configuration in app.js
3. **Rate limiting**: Check rate limit configuration in proxy router
4. **Path rewriting**: Ensure pathRewrite rules match service endpoints

## Architecture

```
Client Request → API Gateway → Target Service
     ↓              ↓              ↓
   CORS         Rate Limit    Service Logic
   Auth         Logging       Response
   Validation   Proxy         ↓
                ↓         Client Response
            Error Handling
```
