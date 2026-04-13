# Complete API Endpoint Reference

## Base URL
```
http://localhost:3001/api
```

## Authentication
All endpoints (except `/auth/login`) require:
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

---

## SECTION 1: AUTHENTICATION ENDPOINTS

### 1.1 Login
```
POST /auth/login
```
**Body:**
```json
{
    "email": "worker@test.com",
    "password": "password123"
}
```
**Response (200):**
```json
{
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
        "id": "user_id",
        "email": "worker@test.com",
        "role": "worker",
        "profile": {
            "workerID": "WRK-001",
            "name": "John Worker",
            "wardNumber": "1"
        }
    }
}
```

---

## SECTION 2: WORKER ENDPOINTS

### 2.1 Check-In
```
POST /workers/checkin
```
**Body:**
```json
{
    "wardAssigned": "Ward 1"
}
```
**Response (200):**
```json
{
    "message": "Checked in successfully",
    "checkIn": {
        "worker": "worker_object_id",
        "wardAssigned": "Ward 1",
        "checkInTime": "2024-02-27T10:30:00Z",
        "isCheckedIn": true
    }
}
```
**Status Codes:**
- `200` - Check-in successful
- `400` - Worker already checked in
- `404` - Worker not found

---

### 2.2 Check-Out
```
POST /workers/checkout
```
**Response (200):**
```json
{
    "message": "Checked out successfully",
    "dailyStats": {
        "totalCollectionsToday": 15,
        "totalPointsDistributed": 120,
        "averageSegregationAccuracy": 82.5
    }
}
```

---

### 2.3 Get Worker Profile
```
GET /workers/me
```
**Response (200):**
```json
{
    "workerID": "WRK-001",
    "name": "John Worker",
    "email": "worker@test.com",
    "wardNumber": "1",
    "isCheckedIn": true,
    "lastCheckIn": "2024-02-27T10:30:00Z",
    "totalCollectionsToday": 15,
    "totalCollectionsLifetime": 247
}
```

---

## SECTION 3: COLLECTION ENDPOINTS (MANUAL MODE)

### 3.1 Start Collection Session
```
POST /collections/start
```
**Request:**
```json
{
    "citizenID": "CIT-001",
    "workerID": "WRK-001"
}
```

**Response (200):**
```json
{
    "message": "Collection session started",
    "sessionID": "SESSION-1645865400000-abc123xyz",
    "citizen": {
        "citizenID": "CIT-001",
        "name": "Rajesh Kumar",
        "wardNumber": "1",
        "houseNumber": "42",
        "totalPoints": 145,
        "complianceScore": 82.5
    }
}
```

**Error Responses:**
```json
// 400: Missing parameters
{
    "error": "citizenID and workerID are required."
}

// 400: Worker not checked in
{
    "error": "Worker must be checked in to start collection. Please check in first."
}

// 404: Citizen not found
{
    "error": "Citizen not found."
}

// 404: Worker not found
{
    "error": "Worker not found."
}
```

---

### 3.2 Run Manual Simulation
```
POST /collections/simulate
```
**Request:**
```json
{
    "sessionID": "SESSION-1645865400000-abc123xyz",
    "wetInitialWeight": 2.5,
    "dryInitialWeight": 1.8,
    "plasticInitialWeight": 0.7
}
```

**Response (201):**
```json
{
    "message": "Simulation completed successfully",
    "segregationPercentage": 85.5,
    "rewardPoints": 10,
    "performanceTier": "Good",
    "updatedTotalPoints": 155,
    "violationFlag": false,
    
    "mlMetrics": {
        "confidence": 0.87,
        "qualityScore": 84.2,
        "recommendations": [
            "Improve plastic segregation",
            "Check for contamination in dry bin"
        ]
    },
    
    "binWeightBreakdown": {
        "wetInitial": 2.5,
        "dryInitial": 1.8,
        "plasticInitial": 0.7,
        "wetFinal": 2.3,
        "dryFinal": 1.65,
        "plasticFinal": 0.65,
        "wetIncrease": -0.2,
        "dryIncrease": -0.15,
        "plasticIncrease": -0.05,
        "totalProcessed": 4.6
    },
    
    "updatedComplianceScore": 83.2,
    "simulationLog": []
}
```

**Error Responses:**
```json
// 400: Missing parameters
{
    "error": "All waste weights are required."
}

// 404: Session expired
{
    "error": "Session not found or expired."
}

// 404: Citizen/Worker not found
{
    "error": "Citizen or Worker not found."
}
```

---

## SECTION 4: IMAGE SIMULATION ENDPOINTS

### 4.1 Start Image Session
```
POST /image-simulation/start-session
```
**Request:**
```json
{
    "citizenQRData": {
        "citizenID": "CIT-001"
    },
    "description": "Organic waste from kitchen"
}
```

**Response (200):**
```json
{
    "message": "Image simulation session created",
    "sessionID": "IMG_1645865400000_abc123xyz",
    "citizen": {
        "name": "Rajesh Kumar",
        "citizenID": "CIT-001",
        "wardNumber": "1",
        "houseNumber": "42",
        "totalPoints": 145,
        "complianceScore": 82.5
    }
}
```

---

### 4.2 Process Waste Image with YOLO + Segregation
```
POST /image-simulation/process
```
**Request:**
```json
{
    "sessionID": "IMG_1645865400000_abc123xyz",
    "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgA...",
    "description": "Organic waste"
}
```

**Response (201):**
```json
{
    "message": "Image simulation completed successfully",
    "sessionID": "IMG_SESSION_1645865400000_abc123xyz",
    
    // YOLO Classification Results
    "yoloClassification": {
        "classifiedItems": [
            {
                "type": "banana_peel",
                "confidence": 0.94,
                "weight_kg": 0.3,
                "quantity": 1,
                "details": "Fresh organic waste"
            },
            {
                "type": "paper",
                "confidence": 0.87,
                "weight_kg": 0.5,
                "quantity": 2,
                "details": "Cardboard pieces"
            },
            {
                "type": "plastic_bag",
                "confidence": 0.82,
                "weight_kg": 0.15,
                "quantity": 1,
                "details": "Single-use plastic"
            }
        ],
        "primaryWasteType": "Organic",
        "estimatedWeight": 0.95,
        "accuracy": 0.91,
        "quality": "High Quality Classification"
    },
    
    // Segregation Results
    "segregationPercentage": 88.2,
    "rewardPoints": 10,
    "performanceTier": "Good",
    "updatedTotalPoints": 155,
    "violationFlag": false,
    
    // Bin Weight Breakdown
    "binWeightBreakdown": {
        "wetInitial": 0.8,
        "dryInitial": 0.3,
        "plasticInitial": 0.1,
        "wetFinal": 0.75,
        "dryFinal": 0.28,
        "plasticFinal": 0.09,
        "wetIncrease": -0.05,
        "dryIncrease": -0.02,
        "plasticIncrease": -0.01,
        "totalProcessed": 1.12
    },
    
    // ML Metrics
    "mlMetrics": {
        "confidence": 0.88,
        "qualityScore": 86.5,
        "recommendations": ["Good segregation practice"]
    },
    
    "updatedComplianceScore": 85.1,
    "recommendations": ["Continue proper waste separation"]
}
```

**Error Responses:**
```json
// 400: Missing image
{
    "error": "Image data is required"
}

// 404: Session not found
{
    "error": "Session not found or expired"
}
```

---

### 4.3 Classify Image Only (YOLO Only)
```
POST /image-simulation/classify
Content-Type: multipart/form-data
```
**Body (multipart):**
```
image: [binary image file]
```

**Response (200):**
```json
{
    "message": "Image classified successfully",
    "classification": {
        "classified_items": [...same as above...],
        "primary_waste_type": "Organic",
        "estimated_total_weight": 1.5,
        "accuracy": 0.92,
        "quality_assessment": "High Quality Classification",
        "recommendations": ["Ensure organic waste is fresh"]
    },
    "imageSize": 45230,
    "mimeType": "image/jpeg"
}
```

---

### 4.4 Get Simulation History
```
GET /image-simulation/history/:citizenID
```

**Response (200):**
```json
{
    "message": "Simulation history retrieved",
    "total": 3,
    "simulations": [
        {
            "id": "collection_id",
            "date": "2024-02-27T10:45:00Z",
            "wasteType": "Organic",
            "weight": 1.2,
            "segregationAccuracy": 88.2,
            "pointsEarned": 10,
            "tier": "Good",
            "violationFlag": false
        },
        {
            "id": "collection_id_2",
            "date": "2024-02-26T14:20:00Z",
            "wasteType": "Mixed",
            "weight": 2.5,
            "segregationAccuracy": 82.1,
            "pointsEarned": 10,
            "tier": "Good",
            "violationFlag": false
        }
    ]
}
```

---

## SECTION 5: CITIZEN ENDPOINTS

### 5.1 Get Citizen by ID
```
GET /citizens/:citizenID
```

**Response (200):**
```json
{
    "citizenID": "CIT-001",
    "name": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "wardNumber": "1",
    "houseNumber": "42",
    "totalPoints": 155,
    "complianceScore": 85.1,
    "totalCollections": 16,
    "violationCount": 1,
    "collectionHistory": [
        {
            "collectionId": "id",
            "date": "2024-02-27T10:45:00Z",
            "segregationPct": 88.2,
            "pointsEarned": 10
        }
    ]
}
```

---

## SECTION 6: REQUEST/RESPONSE PATTERNS

### Success Response Pattern
```json
{
    "message": "Operation successful description",
    "data": { /* operation-specific data */ }
}
```
**HTTP Status:** `200` (GET), `201` (POST)

### Error Response Pattern
```json
{
    "error": "Human-readable error message",
    "details": { /* optional technical details */ }
}
```
**HTTP Status:** `400`, `404`, `401`, `500`

---

## SECTION 7: COMMON ERROR CODES

| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Bad Request | Check parameter spelling and format |
| 401 | Unauthorized | Login again, token expired |
| 404 | Not Found | Verify ID exists in database |
| 500 | Server Error | Check backend logs |

---

## SECTION 8: DATA VALIDATION RULES

### String Fields
- Max length varies by field: 100-255 characters
- No special characters except spaces, hyphens, underscores

### Numeric Fields
- Weights: Must be positive float (0.1 - 100)
- Percentages: 0-100
- Points: Non-negative integer

### IDs
Format: `[TYPE]-[NUMBER]`
- Examples: `CIT-001`, `WRK-001`, `SESSION-1645865400000-abc123xyz`

---

## SECTION 9: RATE LIMITING

Currently no rate limiting implemented. Production deployment should add:
- Max 100 requests per minute per IP
- Max 10 image uploads per hour per worker

---

## SECTION 10: CURL EXAMPLES

### Check-In
```bash
curl -X POST http://localhost:3001/api/workers/checkin \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"wardAssigned":"Ward 1"}'
```

### Start Manual Collection
```bash
curl -X POST http://localhost:3001/api/collections/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"citizenID":"CIT-001","workerID":"WRK-001"}'
```

### Submit Manual Simulation
```bash
curl -X POST http://localhost:3001/api/collections/simulate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '@simulation.json'

# simulation.json:
# {
#   "sessionID": "SESSION-xxx",
#   "wetInitialWeight": 2.5,
#   "dryInitialWeight": 1.8,
#   "plasticInitialWeight": 0.7
# }
```

### Start Image Collection
```bash
curl -X POST http://localhost:3001/api/image-simulation/start-session \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"citizenQRData":{"citizenID":"CIT-001"},"description":"Organic waste"}'
```

### Process Image
```bash
curl -X POST http://localhost:3001/api/image-simulation/process \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionID": "IMG_xxx",
    "image": "data:image/png;base64,...",
    "description": "waste"
  }'
```

---

## SECTION 11: RESPONSE TIME EXPECTATIONS

| Operation | Time | Notes |
|-----------|------|-------|
| Login | <500ms | Simple database lookup |
| Check-In | <500ms | Updates worker status |
| Start Session | <300ms | Creates in-memory session |
| Manual Simulation | 2-5s | Includes ML inference |
| YOLO Classification | 5-15s | Python process |
| Full Image Simulation | 10-20s | YOLO + ML combined |
| Get History | 1-2s | Database query |

---

**Last Updated:** February 27, 2024  
**API Version:** 1.0  
**Status:** Production Ready ✅
