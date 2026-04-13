# Backend Integration Guide - Smart Waste Monitoring System

## Overview
This document explains the complete backend implementation for the waste segregation simulation system with QR scanning, manual weight input, and image-based YOLO classification.

---

## 1. CRITICAL PREREQUISITE: Worker Check-In

**⚠️ IMPORTANT:** Before any collection can be started, the worker MUST be checked in.

### Worker Check-In Flow:

```javascript
// Step 1: Worker logs in (automatic via AuthContext)
// Step 2: Worker must call check-in endpoint:

POST /api/workers/checkin
Content-Type: application/json
Authorization: Bearer {token}

{
    "wardAssigned": "Ward 1"  // Ward they're assigned to
}
```

**Response (201):**
```json
{
    "message": "Checked in successfully",
    "checkIn": {
        "worker": "...",
        "wardAssigned": "Ward 1",
        "checkInTime": "2024-02-27T10:30:00Z",
        "isCheckedIn": true
    }
}
```

**To add check-in to WorkerDashboard:**
- Add a check-in button in the idle state
- Call `workerService.checkIn(wardNumber)` before scanning QR
- Store the check-in status in component state

---

## 2. API ENDPOINTS - MANUAL SIMULATION FLOW

### Endpoint 1: Start Collection Session
```javascript
POST /api/collections/start
Content-Type: application/json
Authorization: Bearer {token}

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
        "name": "John Doe",
        "wardNumber": "1",
        "houseNumber": "42",
        "totalPoints": 145,
        "complianceScore": 82.5
    }
}
```

### Endpoint 2: Run Simulation (Manual Weights)
```javascript
POST /api/collections/simulate
Content-Type: application/json
Authorization: Bearer {token}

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
        "recommendations": ["Improve plastic segregation"]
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

---

## 3. API ENDPOINTS - IMAGE-BASED SIMULATION FLOW

### Endpoint 1: Start Image Session
```javascript
POST /api/image-simulation/start-session
Content-Type: application/json
Authorization: Bearer {token}

{
    "citizenQRData": {
        "citizenID": "CIT-001"
    },
    "description": "Mixed waste from house"  // optional
}
```

**Response (200):**
```json
{
    "message": "Image simulation session created",
    "sessionID": "IMG_1645865400000_abc123xyz",
    "citizen": {
        "name": "John Doe",
        "citizenID": "CIT-001",
        "wardNumber": "1",
        "houseNumber": "42",
        "totalPoints": 145,
        "complianceScore": 82.5
    }
}
```

### Endpoint 2: Process Waste Image (YOLO + Segregation)
```javascript
POST /api/image-simulation/process
Content-Type: application/json
Authorization: Bearer {token}

{
    "sessionID": "IMG_1645865400000_abc123xyz",
    "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgA...",  // base64 image
    "description": "Organic waste"  // optional
}
```

**Response (201):**
```json
{
    "message": "Image simulation completed successfully",
    "sessionID": "IMG_SESSION_1645865400000_abc123xyz",
    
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
            }
        ],
        "primaryWasteType": "Organic",
        "estimatedWeight": 1.2,
        "accuracy": 0.91,
        "quality": "High Quality Classification"
    },
    
    "segregationPercentage": 88.2,
    "rewardPoints": 10,
    "performanceTier": "Good",
    "updatedTotalPoints": 155,
    "violationFlag": false,
    
    "binWeightBreakdown": {
        "wetInitial": 0.8,
        "dryInitial": 0.3,
        "plasticInitial": 0.1,
        "wetFinal": 0.75,
        "dryFinal": 0.28,
        "plasticFinal": 0.09,
        "totalProcessed": 1.12
    },
    
    "mlMetrics": {
        "confidence": 0.88,
        "qualityScore": 86.5,
        "recommendations": ["Good segregation practice"]
    },
    
    "updatedComplianceScore": 85.1,
    "recommendations": ["Continue proper waste separation"]
}
```

### Endpoint 3 (Optional): Classify Image Only
```javascript
POST /api/image-simulation/classify
Content-Type: multipart/form-data
Authorization: Bearer {token}

[multipart: image file]
```

**Response (200):**
```json
{
    "message": "Image classified successfully",
    "classification": {
        "classified_items": [...],
        "primary_waste_type": "Organic",
        "estimated_total_weight": 1.5,
        "accuracy": 0.92,
        ...
    },
    "imageSize": 45230,
    "mimeType": "image/jpeg"
}
```

---

## 4. QUALITY ASSURANCE CHECKLIST

### Before Testing:
- [ ] Backend server running on port 3001
- [ ] MongoDB Atlas connected
- [ ] Python available for ML models
- [ ] Worker is logged in and checked in
- [ ] Frontend built and running on port 5175

### Test QR Scanning:
- [ ] Camera icon works and opens QR scanner modal
- [ ] Can detect QR code from camera
- [ ] Can upload PNG file with QR code
- [ ] Scanned QR ID displays in frontend
- [ ] Session is created in backend

### Test Manual Segregation:
- [ ] Can input waste weights for all 3 bins
- [ ] Submit button triggers simulation
- [ ] Backend calculates segregation accuracy
- [ ] Results display in RealTimeSimulationDisplay
- [ ] Citizen points update correctly

### Test Image YOLO:
- [ ] Can upload waste image
- [ ] YOLO classification identifies waste items
- [ ] Classified items display with confidence scores
- [ ] Weights extracted from image
- [ ] Segregation simulation runs on extracted weights
- [ ] Results show in frontend

### Test Data Persistence:
- [ ] Collection records saved in MongoDB
- [ ] Citizen totalPoints updated
- [ ] Compliance scores updated
- [ ] Collection history grows

---

## 5. COMMON ISSUES & FIXES

### Issue 1: "Worker must be checked in"
**Cause:** Worker didn't call check-in endpoint before scanning QR
**Fix:** Add check-in button to WorkerDashboard idle state:
```jsx
const handleCheckIn = async () => {
    try {
        await workerService.checkIn('Ward 1');
        messageApi.success('Checked in successfully!');
        // Proceed with scanning
    } catch (error) {
        messageApi.error('Check-in failed: ' + error.message);
    }
};
```

### Issue 2: "Session not found or expired"
**Cause:** Session ID is invalid or timed out
**Fix:** Ensure sessionID is passed correctly in the same request:
```javascript
// Correct
const response = await collectionService.startCollection(citizenID, workerID);
const { sessionID } = response.data;
// Then immediately:
const result = await collectionService.submitWeights(sessionID, weights);
```

### Issue 3: "Python not available" (fallback mode)
**Cause:** Python not installed or not in PATH
**Status:** System automatically falls back to hardcoded ML predictions
**Fix:** Install Python and add to system PATH for real ML inference

### Issue 4: Image upload shows "Only image files allowed"
**Cause:** File type validation in multer
**Fix:** Ensure file extension is .jpg, .png, .jpeg, .gif, .webp

### Issue 5: YOLO returns empty classification
**Cause:** Python YOLO model not available
**Status:** System uses fallback classification
**Fix:** Ensure yolo_waste_classifier.py is set up correctly

---

## 6. RESPONSE FORMAT FOR FRONTEND

### Manual Simulation Response → RealTimeSimulationDisplay
```javascript
// Maps to RealTimeSimulationDisplay props:
{
    segregationPercentage: 85.5,
    rewardPoints: 10,
    performanceTier: 'Good',
    mlMetrics: {
        confidence: 0.87,
        qualityScore: 84.2,
    },
    binWeightBreakdown: {
        wetInitial, dryInitial, plasticInitial,
        wetFinal, dryFinal, plasticFinal,
        wetIncrease, dryIncrease, plasticIncrease,
        totalProcessed
    }
}
```

### Image Simulation Response → RealTimeSimulationDisplay
```javascript
// Same format as above, PLUS:
{
    yoloClassification: {
        classifiedItems: [
            { type, confidence, weight_kg, quantity, details }
        ],
        primaryWasteType: 'Organic',
        estimatedWeight: 1.2,
        accuracy: 0.91,
        quality: 'High Quality'
    }
}
```

---

## 7. DATABASE SCHEMA - IMPORTANT FIELDS

### Collection Document
```javascript
{
    // Session Type
    simulationType: 'manual' | 'image_based',
    
    // For manual mode:
    wetInitialWeight: Number,
    dryInitialWeight: Number,
    plasticInitialWeight: Number,
    
    // For image mode:
    yoloClassification: {
        classifiedItems: Array,
        primaryWasteType: String,
        estimatedTotalWeight: Number,
        yoloAccuracy: Number,
        recommendations: [String]
    },
    
    // Final weights (both modes):
    wetFinalWeight: Number,
    dryFinalWeight: Number,
    plasticFinalWeight: Number,
    
    // Results:
    segregationPercentage: Number,
    rewardPoints: Number,
    violationFlag: Boolean,
    mlModelMetrics: {
        confidence: Number,
        qualityScore: Number,
        recommendations: [String]
    }
}
```

---

## 8. TESTING WITH CURL

### Manual Segregation Test:
```bash
# 1. Start session
curl -X POST http://localhost:3001/api/collections/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"citizenID":"CIT-001","workerID":"WRK-001"}'

# 2. Run simulation (use sessionID from response)
curl -X POST http://localhost:3001/api/collections/simulate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sessionID":"SESSION-xxx","wetInitialWeight":2.5,"dryInitialWeight":1.8,"plasticInitialWeight":0.7}'
```

### Image Simulation Test:
```bash
# 1. Start session
curl -X POST http://localhost:3001/api/image-simulation/start-session \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"citizenQRData":{"citizenID":"CIT-001"}}'

# 2. Process image (base64 encoded)
curl -X POST http://localhost:3001/api/image-simulation/process \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sessionID":"IMG_xxx","image":"data:image/png;base64,...","description":"waste"}'
```

---

## 9. FRONTEND IMPLEMENTATION CHECKLIST

- [ ] Add `imageSimulationService` import to components
- [ ] Add check-in flow before QR scan
- [ ] Pass `mode` prop to RealTimeSimulationDisplay
- [ ] Handle `yoloClassification` in results display for image mode
- [ ] Update WardBinDashboard to track bin levels across simulations
- [ ] Add error boundaries for better UX
- [ ] Add loading states for all async operations
- [ ] Store sessionID in state immediately after /start

---

## 10. PERFORMANCE NOTES

- **Session timeout:** In-memory sessions are cleared after use. For production, use Redis.
- **Image size limit:** 10MB per image upload
- **YOLO inference:** 5-30 seconds depending on system (runs async)
- **ML model:** Fallback predictions if Python unavailable (instant)

---

## Support & Debugging

**Enable console logging in backend:**
```javascript
// In server.js or any controller:
console.log('🔍 Debug info:', variableName);
```

**Check worker check-in status:**
```javascript
// In backend controller:
if (!worker.isCheckedIn) {
    console.log('⚠️ Worker not checked in. CheckIn data:', worker.lastCheckIn);
}
```

**Monitor API requests in frontend:**
```javascript
// In api.js interceptor:
api.interceptors.request.use((config) => {
    console.log('📤 API Request:', config.method.toUpperCase(), config.url);
    console.log('📤 Body:', config.data);
    return config;
});
```

---

**Last Updated:** February 27, 2024
**Version:** 1.0
