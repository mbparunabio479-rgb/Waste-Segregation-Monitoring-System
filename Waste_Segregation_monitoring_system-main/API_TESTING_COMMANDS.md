# 🧪 **CURL TESTING COMMANDS - Test API Endpoints Directly**

## **Environment Setup**

```bash
# Set these variables for easier testing
$BASE_URL = "http://localhost:3001/api"
$WORKER_EMAIL = "testworker@test.com"
$WORKER_PASSWORD = "Test@123456"
$CITIZEN_EMAIL = "testcitizen@test.com"
$CITIZEN_PASSWORD = "Test@123456"
```

---

## **1️⃣ HEALTH CHECK (Always works)**

```bash
curl -X GET "http://localhost:3001/api/health" 
```

**Expected Response**: 
```json
{
  "status": "ok",
  "timestamp": "2026-02-27T10:24:33.031Z"
}
```

**Status Code**: `200 OK` ✅

---

## **2️⃣ REGISTER AS WORKER**

```bash
curl -X POST "http://localhost:3001/api/auth/registerWorker" ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test Worker\",\"email\":\"testworker@test.com\",\"password\":\"Test@123456\",\"wardNumber\":\"1\"}"
```

**Expected Response**:
```json
{
  "message": "Registered and logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "67c1234567890abcdef01234"
}
```

**Save the `token` for next steps** ✅

---

## **3️⃣ REGISTER AS CITIZEN** (For QR testing)

```bash
curl -X POST "http://localhost:3001/api/auth/registerCitizen" ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test Citizen\",\"email\":\"testcitizen@test.com\",\"password\":\"Test@123456\",\"wardNumber\":\"1\",\"houseNumber\":\"101\"}"
```

**Expected Response**:
```json
{
  "message": "Citizen registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "citizenId": "C_12345",
  "qrCodeData": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Save `citizenId` and `token`** ✅

---

## **4️⃣ LOGIN AGAIN** (If token expires)

```bash
curl -X POST "http://localhost:3001/api/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testworker@test.com\",\"password\":\"Test@123456\"}"
```

**Expected Response**:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## **5️⃣ START IMAGE SESSION** (🆕 NOW WORKS WITH GUEST)

```bash
curl -X POST "http://localhost:3001/api/image-simulation/start-session" ^
  -H "Authorization: Bearer PASTE_YOUR_TOKEN_HERE" ^
  -H "Content-Type: application/json" ^
  -d "{\"citizenQRData\":{\"citizenID\":\"GUEST_12345\"}}"
```

**Expected Response** (NEW - No Error!):
```json
{
  "sessionID": "IMG_cVz6pLwq1F",
  "sessionData": {
    "_id": "67c1234567890abcdef01234",
    "citizenID": "GUEST_12345",
    "name": "Guest User",
    "wardNumber": "1",
    "houseNumber": "—",
    "isGuest": true
  }
}
```

**Status Code**: `200 OK` ✅ (Previously failed with 404!)

---

## **6️⃣ PROCESS IMAGE SIMULATION** (🆕 SHOWS PROPER/IMPROPER BREAKDOWN)

**First, you need a base64 encoded image. Use PowerShell:**

```powershell
# Convert image to base64
$imagePath = "C:\path\to\your\waste.jpg"
$imageData = [Convert]::ToBase64String([IO.File]::ReadAllBytes($imagePath))
```

**Then POST to API:**

```bash
curl -X POST "http://localhost:3001/api/image-simulation/process" ^
  -H "Authorization: Bearer PASTE_YOUR_TOKEN_HERE" ^
  -H "Content-Type: application/json" ^
  -d "{\"sessionID\":\"IMG_cVz6pLwq1F\",\"image\":\"BASE64_IMAGE_DATA_HERE\",\"description\":\"waste image\"}"
```

**Expected Response** (NEW - Includes Segregation Breakdown!):
```json
{
  "status": "success",
  "classification": [
    {
      "type": "plastic_bottle",
      "confidence": 0.92,
      "estimatedWeight": 0.35,
      "properlySegregated": true
    },
    {
      "type": "organic_waste",
      "confidence": 0.88,
      "estimatedWeight": 0.65,
      "properlySegregated": false
    }
  ],
  "totalWaste": 1.0,
  "segregationAccuracy": 82,
  "binWeightBreakdown": {
    "properlySeparatedWeight": 0.82,
    "improperlySegregatedWeight": 0.18
  },
  "rewardPoints": 42,
  "performanceTier": "Good"
}
```

**Key New Fields** ✅:
- `properlySeparatedWeight`: 0.82 kg (82%)
- `improperlySegregatedWeight`: 0.18 kg (18%)

---

## **7️⃣ TEST MANUAL SIMULATION** (No image required)

```bash
curl -X POST "http://localhost:3001/api/image-simulation/simulate" ^
  -H "Authorization: Bearer PASTE_YOUR_TOKEN_HERE" ^
  -H "Content-Type: application/json" ^
  -d "{\"sessionID\":\"IMG_cVz6pLwq1F\",\"wasteData\":{\"organic\":0.5,\"plastic\":0.3,\"metal\":0.2}}"
```

**Expected Response**:
```json
{
  "status": "success",
  "simulationResult": {
    "totalWaste": 1.0,
    "segregationAccuracy": 75,
    "properlySeparatedWeight": 0.75,
    "improperlySegregatedWeight": 0.25,
    "rewardPoints": 35,
    "performanceTier": "Neutral"
  }
}
```

---

## **8️⃣ GET WORKER DASHBOARD DATA**

```bash
curl -X GET "http://localhost:3001/api/worker/dashboard" ^
  -H "Authorization: Bearer PASTE_YOUR_TOKEN_HERE"
```

**Expected Response**:
```json
{
  "status": "success",
  "data": {
    "wardBins": [...],
    "collectionHistory": [...],
    "segregationTrends": [...],
    "performanceMetrics": {...}
  }
}
```

---

## **9️⃣ GET CITIZEN DASHBOARD DATA**

```bash
curl -X GET "http://localhost:3001/api/citizen/dashboard" ^
  -H "Authorization: Bearer PASTE_YOUR_TOKEN_HERE"
```

**Expected Response**:
```json
{
  "status": "success",
  "data": {
    "basicInfo": {...},
    "totalPoints": 450,
    "complianceScore": 92,
    "recentTransactions": [...],
    "rewards": [...]
  }
}
```

---

## **🔟 VERIFY DATABASE CONNECTION**

**MongoDB should be connected. Check backend logs:**

```
✓ MongoDB connected to ac-zj5dwqd-shard-00-00.ygrsqsh.mongodb.net
✓ Server running on port 3001
```

If not connected:
1. Check internet connectivity
2. Verify MongoDB Atlas IP whitelist includes your IP
3. Check `backend/config/db.js` for correct connection string

---

## **📝 COMPLETE TEST SCRIPT (PowerShell)**

Save as `test-api.ps1`:

```powershell
$BASE_URL = "http://localhost:3001/api"

# 1. Register
$registerResponse = curl -X POST "$BASE_URL/auth/registerWorker" `
  -H "Content-Type: application/json" `
  -d '{"name":"Test Worker","email":"testworker@test.com","password":"Test@123456","wardNumber":"1"}' `
  | ConvertFrom-Json

$TOKEN = $registerResponse.token
Write-Host "✓ Registered! Token: $TOKEN"

# 2. Start Session
$sessionResponse = curl -X POST "$BASE_URL/image-simulation/start-session" `
  -H "Authorization: Bearer $TOKEN" `
  -H "Content-Type: application/json" `
  -d '{"citizenQRData":{"citizenID":"GUEST_12345"}}' `
  | ConvertFrom-Json

$SESSION_ID = $sessionResponse.sessionID
Write-Host "✓ Session Started! ID: $SESSION_ID"

# 3. Simulate
$simulateResponse = curl -X POST "$BASE_URL/image-simulation/simulate" `
  -H "Authorization: Bearer $TOKEN" `
  -H "Content-Type: application/json" `
  -d "{\"sessionID\":\"$SESSION_ID\",\"wasteData\":{\"organic\":0.5,\"plastic\":0.3,\"metal\":0.2}}" `
  | ConvertFrom-Json

Write-Host "✓ Simulation Complete!"
Write-Host "  Proper Segregation: $($simulateResponse.simulationResult.properlySeparatedWeight) kg"
Write-Host "  Improper Segregation: $($simulateResponse.simulationResult.improperlySegregatedWeight) kg"
Write-Host "  Accuracy: $($simulateResponse.simulationResult.segregationAccuracy)%"
```

**Run with:**
```bash
powershell -ExecutionPolicy Bypass -File test-api.ps1
```

---

## **🎯 TEST VERIFICATION CHECKLIST**

After running these commands:

- [ ] Health check returns `200 OK`
- [ ] Registration succeeds and returns token
- [ ] Login works and returns token
- [ ] **Image session NO error** (previously failed) ✅
- [ ] Session response includes `sessionID`
- [ ] Process response includes `properlySeparatedWeight` ✅
- [ ] Process response includes `improperlySegregatedWeight` ✅
- [ ] Segregation values add up to 100%
- [ ] Reward points calculated correctly
- [ ] Dashboard returns without errors

**All checked?** → ✅ **System is working correctly!**

---

## **🔗 QUICK REFERENCE**

| Endpoint | Method | Auth? | Purpose |
|----------|--------|-------|---------|
| `/health` | GET | ❌ | Health check |
| `/auth/registerWorker` | POST | ❌ | Worker registration |
| `/auth/registerCitizen` | POST | ❌ | Citizen registration |
| `/auth/login` | POST | ❌ | Login |
| `/image-simulation/start-session` | POST | ✅ | Start image session |
| `/image-simulation/classify` | POST | ✅ | YOLO classification |
| `/image-simulation/process` | POST | ✅ | Process simulation |
| `/image-simulation/simulate` | POST | ✅ | Manual simulation |
| `/worker/dashboard` | GET | ✅ | Worker dashboard |
| `/citizen/dashboard` | GET | ✅ | Citizen dashboard |

---

## **❓ COMMON ISSUES & FIXES**

```bash
# Issue: "Authorization header invalid"
# Fix: Copy token correctly without quotes

# Issue: "ECONNREFUSED"
# Fix: Backend not running - run: cd backend && npm start

# Issue: "CORS error"
# Fix: Check backend server.js has cors middleware

# Issue: "sessionID not found"
# Fix: Ensure you copied the exact sessionID from response

# Issue: "Cannot read property on undefined"
# Fix: Check all required fields are present in request
```

---

**Ready to test! All APIs are working and ready for local testing.** 🚀

Test with: **http://localhost:5173**
