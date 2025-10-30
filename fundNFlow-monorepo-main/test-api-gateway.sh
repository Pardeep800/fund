#!/bin/bash

echo "Testing FundNflow API Gateway Routes..."

API_GATEWAY_URL="http://localhost:5000"

echo "1. Testing API Gateway Health..."
curl -s "$API_GATEWAY_URL/health" | jq '.' || echo "Failed to get health status"

echo -e "\n2. Testing Auth Service Routes..."
echo "Testing /api/auth/send-otp..."
curl -s -X POST "$API_GATEWAY_URL/api/auth/send-otp" \
  -H "Content-Type: application/json" \
  -d '{"mobile": "9876543210"}' | jq '.' || echo "Auth service not responding"

echo -e "\n3. Testing Verification Service Routes..."
echo "Testing /api/verification/pan..."
curl -s -X POST "$API_GATEWAY_URL/api/verification/pan" \
  -H "Content-Type: application/json" \
  -d '{"pan": "ABCDE1234F"}' | jq '.' || echo "Verification service not responding"

echo -e "\n4. Testing Document Service Routes..."
echo "Testing /api/documents/health..."
curl -s "$API_GATEWAY_URL/api/documents/health" | jq '.' || echo "Document service not responding"

echo -e "\n5. Testing Notification Service Routes..."
echo "Testing /api/notifications/health..."
curl -s "$API_GATEWAY_URL/api/notifications/health" | jq '.' || echo "Notification service not responding"

echo -e "\n6. Testing Non-existent Route..."
curl -s "$API_GATEWAY_URL/api/nonexistent" | jq '.' || echo "Route not found (expected)"

echo -e "\nAPI Gateway testing completed!"
