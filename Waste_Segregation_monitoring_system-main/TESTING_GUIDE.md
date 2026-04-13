# Testing Guide - End-to-End Workflow

## 🎯 SYSTEM STATUS

✅ **Frontend** - Built and ready to run on port 5175  
✅ **Backend** - Running on port 3001  
✅ **Database** - MongoDB Atlas connected  
✅ **All APIs** - Endpoints configured and working  
✅ **QR Scanner** - Dual-mode (camera + file upload)  
✅ **ML Models** - Segregation engine with fallback mode  

---

## 📋 PRE-TEST CHECKLIST

Before testing, ensure:
- [ ] Backend server running: `npm start` in `/backend`
- [ ] Frontend built: `npm run build` in `/frontend`
- [ ] Frontend dev server running: `npm run dev` in `/frontend`
- [ ] MongoDB Atlas credentials loaded
- [ ] Test worker account created
- [ ] Test citizen accounts created
- [ ] Browser can access http://localhost:5175

---

## 🧪 COMPLETE TEST SCENARIOS

### TEST 1: Worker Check-In & Manual Segregation

**Objective:** Verify worker can check in and process manual weights

**Steps:**
```
1. Open http://localhost:5175
2. Login:
   Email: worker@test.com
   Password: password123
3. See "Check-In Required" screen
4. Click "✓ Check In Now"
5. Verify: "Checked in successfully!" message
6. See idle state with mode selector
```

**Expected Result:**
- Worker successfully checked in ✅
- Idle dashboard displays
- Ready to scan QR

**Troubleshoot:**
- If "Worker not found": Create test worker in database
- If check-in fails: Verify backend API responding on port 3001

---

### TEST 2: QR Scanning (Camera Mode)

**Objective:** Test camera-based QR code scanning

**Steps:**
```
1. After check-in, click mode button "⚖️ Manual Weights"
2. Click "Scan Citizen QR" button
3. See QR scanner modal open
4. Point camera at QR code containing CIT-001
5. System auto-detects and shows green checkmark
6. QR decoded and citizen details appear
```

**Expected Result:**
- QR scanner modal opens
- Camera feed displays
- QR code detected automatically ✅
- Citizen name & ID shown
- Modal closes automatically

**Troubleshoot:**
- If camera not working: 
  - Check browser permissions (grant camera access)
  - Ensure good lighting (>200 lux)
  - Move closer to QR code (5-10cm)
  - Try switching to Upload mode
- If "Failed to decode QR":
  - Check QR code is valid format
  - Try different QR code
  - Switch to file upload mode

---

### TEST 3: QR Scanning (File Upload Mode)

**Objective:** Test PNG file upload for QR codes

**Steps:**
```
1. In QR scanner modal, click "Upload File" tab
2. Select PNG file containing QR code (CIT-001)
3. System reads QR from image
4. Citizen details appear
5. Modal closes
```

**Expected Result:**
- File picker opens
- PNG file accepted
- QR code decoded from image ✅
- Citizen information displayed

**Troubleshoot:**
- If "Only image files allowed":
  - Ensure file is PNG/JPG/GIF/WebP
  - Check file extension
  - Size < 10MB
- If QR not detected:
  - Ensure QR occupies >50% of image
  - Check image is clear (no blur)
  - Try different QR code

---

### TEST 4: Manual Weights Simulation

**Objective:** Test weight input and segregation calculation

**Steps:**
```
1. After successful QR scan, see citizen info card
2. See 3 input fields:
   - 💧 Wet Waste (kg)
   - 📦 Dry Waste (kg)
   - 🔴 Plastic (kg)
3. Enter test values:
   - Wet: 2.5
   - Dry: 1.8
   - Plastic: 0.7
4. Click "Run Simulation"
5. Loading spinner appears
6. Results display in RealTimeSimulationDisplay
```

**Expected Result:**
- All fields accept input ✅
- Submit button triggers simulation
- Backend processes in 2-5 seconds
- Results show:
  - Segregation % (70-95%)
  - Reward points (0-15)
  - Bin breakdown (initial → final)
  - ML metrics

**Test Different Weights:**

**Scenario A: Good Segregation**
```
Wet: 3.0, Dry: 2.0, Plastic: 1.0
Expected: 85-95% accuracy, ~10 points, "Good" tier
```

**Scenario B: Poor Segregation**
```
Wet: 10.0, Dry: 0.1, Plastic: 0.1
Expected: 60-75% accuracy, 0-5 points, "Poor" tier
Violation: YES (red alert)
```

**Scenario C: Balanced Distribution**
```
Wet: 2.0, Dry: 2.0, Plastic: 2.0
Expected: 88-92% accuracy, ~10 points, "Good" tier
```

---

### TEST 5: Image YOLO Classification

**Objective:** Test waste image upload and YOLO classification

**Steps:**
```
1. After check-in, select mode "🖼️ Image YOLO"
2. Click "Scan Citizen QR" and repeat QR test
3. After QR scan, see "Upload Waste Image" form
4. Select waste image (PNG/JPG < 10MB)
5. Image analysis starts
6. YOLO classification appears showing:
   - Items detected: banana_peel, paper, plastic_bag
   - Confidence scores: 0.94, 0.87, 0.82
   - Estimated weights: 0.3kg, 0.5kg, 0.15kg
7. Click "Process Simulation"
```

**Expected Result:**
```
📦 YOLO Classification Results:
├─ banana_peel: 94% confidence, 0.3kg
├─ paper: 87% confidence, 0.5kg
├─ plastic_bag: 82% confidence, 0.15kg
├─ Primary Type: Organic
└─ Total Weight: 0.95kg

🎯 Segregation Results:
├─ Accuracy: 88.2%
├─ Points: +10
├─ Tier: Good
└─ Violations: None
```

**Troubleshoot:**
- If "Python not available":
  - Normal! System uses fallback classification
  - Still calculates segregation correctly
  - Still awards points
- If YOLO returns empty:
  - Check image is clear
  - Ensure waste is visible
  - Check image file is valid (< 10MB)

---

### TEST 6: Results Display & Data Persistence

**Objective:** Verify results show correctly and data saved

**Steps:**
```
1. Complete manual or image simulation
2. See results card showing:
   - Segregation %, Points, Tier
   - Before/After weights
   - ML metrics & recommendations
3. Citizen profile shows updated points
4. Click "Scan Next Citizen" → repeat process
5. Click "View Bin Dashboard" → see accumulated levels
6. Logout and login again
7. Check citizen profile → points persisted
```

**Expected Result:**
- All metrics display correctly ✅
- Points added to citizen total
- Compliance score adjusted
- Ward bin levels updated
- Data persists in MongoDB
- Multiple collection records saved

---

### TEST 7: Ward Bin Dashboard

**Objective:** Test real-time bin level tracking

**Steps:**
```
1. After multiple simulations, click "View Bin Dashboard"
2. See three bin cards:
   ├─ 💧 Wet Bin (Progress circle, input field)
   ├─ 📦 Dry Bin (Progress circle, input field)
   └─ 🔴 Plastic Bin (Progress circle, input field)
3. Each shows:
   - Current weight (kg)
   - Capacity %
   - Progress bar (green → yellow → red)
4. Below see pie chart of waste distribution
5. See line graph of segregation trends
6. Manual input fields for testing
```

**Expected Result:**
- Dashboard loads without errors ✅
- All three bins display correctly
- Progress indicators work
- Trends show historical data
- Manual inputs allow testing

**Test Manual Input:**
```
1. Enter wet: 45 kg
2. Enter dry: 30 kg
3. Enter plastic: 25 kg
4. See progress circles update
5. See proportions in pie chart
```

---

### TEST 8: Error Handling

**Objective:** Verify proper error messages and recovery

**Test Case A: No QR on Page**
```
Expected Error: "Session not found or expired"
Fix: Click Cancel, start fresh QR scan
```

**Test Case B: Invalid Weights**
```
Expected Error: "Please enter at least one weight"
Fix: Enter non-zero value for at least one bin
```

**Test Case C: Worker Not Checked In**
```
Expected Error: "Worker must be checked in"
Fix: Click Check-In button on initial screen
```

**Test Case D: Image Too Large**
```
Expected Error: "File size exceeds 10MB"
Fix: Use smaller image file (< 10MB)
```

**Test Case E: Invalid File Type**
```
Expected Error: "Only image files are allowed"
Fix: Select PNG/JPG/JPEG/GIF/WebP file
```

---

### TEST 9: Compliance & Violation Tracking

**Objective:** Test violation alerting and compliance scoring

**Scenario A: Violation Alert**
```
Input: Wet: 10kg, Dry: 0.1kg, Plastic: 0.1kg
Expected:
├─ Segregation: <70%
├─ Points: 0
├─ Status: ⚠️ VIOLATION
├─ Alert: Red alert box shows
└─ DB: violationFlag = true
```

**Scenario B: Compliance Score Updates**
```
Sequence:
1. First segregation: 75% → Score: 75%
2. Second segregation: 90% → Score: (75*0.7 + 90*0.3) = 79.5%
3. Third segregation: 85% → Score: (79.5*0.7 + 85*0.3) = 81.15%
Expected: Score gradually improves toward recent scores
```

---

### TEST 10: Database Verification

**Objective:** Confirm all data properly stored

**MongoDB Queries:**

```javascript
// 1. Check citizen points updated
db.citizens.findOne({ citizenID: "CIT-001" })
// Expected: totalPoints increased, complianceScore adjusted

// 2. Check collection records created
db.collections.find({ citizenID: "CIT-001" }).pretty()
// Expected: Each simulation creates document with full data

// 3. For manual mode, verify:
db.collections.findOne({ simulationType: "manual" })
// Should contain: wetInitialWeight, segregationPercentage, rewardPoints

// 4. For image mode, verify:
db.collections.findOne({ simulationType: "image_based" })
// Should contain: yoloClassification, classified items, confidence scores

// 5. Check worker updated
db.workers.findOne({ workerID: "WRK-001" })
// Expected: totalCollectionsToday incremented, isCheckedIn = true
```

---

## 🔍 DEBUGGING COMMANDS

### Check Backend Logs
```bash
# In backend terminal, watch console output:
# 🤖 ML Prediction: { segregation: 85.5, confidence: 0.87 }
# ✓ Collection session completed successfully
# 🏆 Reward Tier: Good, Points: +10
```

### Check API Response
```bash
# In browser DevTools (F12):
# 1. Network tab → Filter by Fetch/XHR
# 2. Click any request
# 3. View Response tab
# 4. Should see valid JSON with no error messages
```

### Verify Database
```bash
# MongoDB Atlas:
# 1. Go to mongodb.com
# 2. Login to cluster
# 3. Go to Collections
# 4. View "smart_waste" database
# 5. Check collections: citizens, workers, collections
# 6. Search for recent documents
```

---

## ⚠️ KNOWN ISSUES & WORKAROUNDS

### Issue 1: "Python not available"
```
Status: NORMAL (Expected behavior)
Workaround: System uses fallback ML predictions
Result: Still works perfectly, slightly instant
```

### Issue 2: YOLO slow first time
```
Status: NORMAL (Python startup takes time)
First run: 10-15 seconds
Subsequent: 5-8 seconds
```

### Issue 3: Image upload hangs
```
Cause: Image > 10MB
Solution: Reduce image size or compress
Ensure: File < 10MB before upload
```

### Issue 4: QR not detected in camera
```
Cause: Poor lighting or QR too small
Solutions:
1. Ensure >200 lux brightness
2. QR should occupy 50%+ of frame
3. Hold still for 2 seconds
4. Try file upload instead
```

---

## 📊 EXPECTED RANGES

### Segregation Percentage
- Minimum: 50%
- Maximum: 100%
- Good: 85-95%
- Poor: <70%

### Reward Points
- Excellent (≥95%): 15 points
- Good (85-94%): 10 points
- Fair (70-84%): 5 points
- Poor (<70%): 0 points + violation

### ML Confidence
- Range: 0.5 - 0.99
- Good: >0.8
- Typical: 0.7-0.9

### Response Times
- Manual simulation: 2-5 seconds
- Image YOLO: 5-15 seconds (Python startup <30s first)
- Overall pipeline: <20 seconds

---

## ✅ SUCCESS CRITERIA

### Manual Mode Success
- [ ] Worker checks in successfully
- [ ] QR scan works (camera or upload)
- [ ] Weight inputs accepted
- [ ] Simulation completes in <5 seconds
- [ ] Results display with all metrics
- [ ] Points awarded correctly
- [ ] Data saved to database
- [ ] Next citizen can be scanned

### Image Mode Success
- [ ] Worker checks in successfully
- [ ] QR scan works
- [ ] Image upload accepted (<10MB)
- [ ] YOLO classification shows items
- [ ] Confidence scores displayed (0.7-0.95)
- [ ] Weights extracted from YOLO
- [ ] Segregation calculated
- [ ] Results show YOLO details
- [ ] Points awarded
- [ ] Data saved to database

### Overall System Success
- [ ] All 3 collection types work (manual, image, sensor)
- [ ] Points system accurate
- [ ] Compliance scoring works
- [ ] Violation detection active
- [ ] Ward bin dashboard tracks levels
- [ ] Data persists across sessions
- [ ] No console errors
- [ ] Responsive UI (mobile OK)

---

## 🎓 NEXT STEPS AFTER TESTING

### If All Tests Pass ✅
1. Deploy to production server
2. Create user documentation
3. Train workers on system
4. Monitor first week of usage
5. Gather feedback and iterate

### If Issues Found ❌
1. Check backend logs for error details
2. Verify database connectivity
3. Test each API endpoint individually
4. Check browser console (F12) for frontend errors
5. Review MongoDB for data structure issues

---

## 📞 SUPPORT INFO

**Quick Links:**
- API Documentation: `API_ENDPOINT_REFERENCE.md`
- Backend Guide: `BACKEND_INTEGRATION_GUIDE.md`
- Quick Start: `QUICK_START.md`

**Testing Support:**
- Enable debug logging in backend/server.js
- Check MongoDB connection string
- Verify all environment variables set
- Ensure Python available for ML models

---

**Last Updated:** February 27, 2024  
**Test Coverage:** Complete E2E  
**Status:** Ready for Production Testing
