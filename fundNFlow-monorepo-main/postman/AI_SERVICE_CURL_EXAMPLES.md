# AI Service - cURL Examples

Base URL: `http://localhost:5000/api/ai` (via API Gateway)  
Direct URL: `http://localhost:5010` (direct to ai-service)

---

## 1. Health Check

```bash
curl -X GET http://localhost:5000/api/ai/health
```

---

## 2. Analyze Raw Text (Synchronous)

```bash
curl -X POST http://localhost:5000/api/ai/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "text": "Sample P&L: revenue 1.2Cr, EBITDA 12%, DSCR 1.4.",
    "metadata": { "vintageYears": 3 },
    "bankCriteria": { "minDSCR": 1.2 }
  }'
```

---

## 3. Parse PDF (Extract Text Only)

```bash
curl -X POST http://localhost:5000/api/ai/parse \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/document.pdf"
```

---

## 4. Analyze Document (Upload + Parse + Analyze - Synchronous)

```bash
curl -X POST http://localhost:5000/api/ai/analyze-document \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/document.pdf" \
  -F "metadata={\"vintageYears\":3}" \
  -F "bankCriteria={\"minDSCR\":1.2}"
```

---

## 5. Extract Text from Azure Blob URL

```bash
curl -X POST http://localhost:5000/api/ai/extract \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "url": "https://<account>.blob.core.windows.net/<container>/<path>.pdf?<sas_token>"
  }'
```

---

## 6. Create Async Analysis Job (Background Processing)

```bash
curl -X POST http://localhost:5000/api/ai/jobs/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "url": "https://<account>.blob.core.windows.net/<container>/<path>.pdf?<sas_token>",
    "userId": "user123",
    "applicationId": "app456",
    "metadata": { "vintageYears": 3 },
    "bankCriteria": { "minDSCR": 1.2 }
  }'
```

**Response:**

```json
{
  "success": true,
  "data": { "jobId": "123" },
  "message": "Job accepted"
}
```

**Alternative with text instead of URL:**

```bash
curl -X POST http://localhost:5000/api/ai/jobs/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "text": "Long document text here...",
    "userId": "user123",
    "applicationId": "app456",
    "bankCriteria": { "minDSCR": 1.2 }
  }'
```

---

## 7. Get Job Status/Result

```bash
curl -X GET http://localhost:5000/api/ai/jobs/JOB_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response Example:**

```json
{
  "success": true,
  "data": {
    "id": "123",
    "state": "completed",
    "progress": 100,
    "result": { "metrics": {...}, "score": 85 },
    "createdAt": "2025-01-01T10:00:00Z",
    "completedAt": "2025-01-01T10:05:00Z",
    "processingTime": 300
  }
}
```

---

## 8. Get Job History

```bash
# By userId
curl -X GET "http://localhost:5000/api/ai/jobs/history?userId=user123&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# By applicationId
curl -X GET "http://localhost:5000/api/ai/jobs/history?applicationId=app456&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Filter by status
curl -X GET "http://localhost:5000/api/ai/jobs/history?userId=user123&status=completed&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "jobs": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "pages": 5,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "message": "History retrieved successfully"
}
```

---

## 9. Secure Upload & Analyze (RBI/DPDPA Compliant)

**⚠️ Requires JWT Authentication and Azure services configured**

```bash
curl -X POST http://localhost:5000/api/ai/secure/upload-analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/financial_document.pdf"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "documentUrl": "https://<storage>.blob.core.windows.net/secure-docs/user123/1234567890_document.pdf.enc",
    "resultUrl": "https://<storage>.blob.core.windows.net/secure-docs/user123/1234567890_analysis.json.enc"
  },
  "message": "Processed"
}
```

**Features:**

- Encrypts document before upload (AES-256-GCM)
- Stores in Azure Blob Storage (India region)
- Anonymizes sensitive data (PAN, GSTIN, account numbers)
- Processes with Azure OpenAI (India region)
- Encrypts analysis results
- Publishes audit logs to audit-service

---

## Environment Variables for Testing

```bash
export GATEWAY_URL="http://localhost:5000"
export AI_SERVICE_URL="http://localhost:5010"
export JWT_TOKEN="your_jwt_token_here"
export USER_ID="user123"
export APPLICATION_ID="app456"
export JOB_ID="job_id_from_create_response"
```

---

## Complete Workflow Example

```bash
# 1. Create async job
RESPONSE=$(curl -s -X POST http://localhost:5000/api/ai/jobs/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -d "{
    \"url\": \"https://example.com/document.pdf\",
    \"userId\": \"$USER_ID\",
    \"applicationId\": \"$APPLICATION_ID\",
    \"bankCriteria\": { \"minDSCR\": 1.2 }
  }")

JOB_ID=$(echo $RESPONSE | jq -r '.data.jobId')
echo "Job ID: $JOB_ID"

# 2. Poll for completion
while true; do
  STATUS=$(curl -s -X GET "http://localhost:5000/api/ai/jobs/$JOB_ID" \
    -H "Authorization: Bearer $JWT_TOKEN" | jq -r '.data.state')

  echo "Status: $STATUS"

  if [ "$STATUS" == "completed" ] || [ "$STATUS" == "failed" ]; then
    break
  fi

  sleep 5
done

# 3. Get final result
curl -X GET "http://localhost:5000/api/ai/jobs/$JOB_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" | jq
```

---

## Notes

- All endpoints except `/health` require JWT authentication when accessed via API Gateway
- For direct ai-service access (port 5010), only `/secure/*` routes require auth
- Async jobs are processed by the worker service (`src/worker.js`)
- Job status can be: `queued`, `processing`, `completed`, `failed`
- Secure endpoint requires Azure Key Vault, Azure Blob Storage, and Azure OpenAI configured
