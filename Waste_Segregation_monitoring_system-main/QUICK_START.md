# QUICK START GUIDE - Smart Waste Monitoring System

## ✅ System Status

- ✅ Frontend: Built and ready (port 5175)
- ✅ Backend: Running on port 3001
- ✅ MongoDB: Connected to Atlas  
- ✅ QR Scanner: Dual-mode (camera + file upload)
- ✅ YOLO Classification: Available with fallback
- ✅ Segregation Engine: ML-powered with fallback
- ✅ Database Storage: All collections saved

---

## 🚀 HOW TO START USING THE SYSTEM

### Step 1: Login
```
Email: worker@test.com
Password: password123
(or use existing worker credentials)
```

### Step 2: Check-In (CRITICAL!)
- You'll see a "Check-In Required" screen
- Click **"✓ Check In Now"** button
- This registers you with your assigned ward
- System confirms: "Checked in successfully!"

### Step 3: Choose Collection Mode
After check-in, you'll see:
- **⚖️ Manual Weights** - Enter waste amounts directly
- **🖼️ Image YOLO** - Upload waste image for ML classification

Select your preferred mode by clicking the button.

### Step 4: Scan Citizen QR Code
Click **"Scan Citizen QR"** button:
- **Camera Mode** (default)
  - Point camera at QR code on citizen's waste bin
  - System auto-detects and reads ID
  - Green checkmark = QR detected
- **File Upload Mode** (if camera fails)
  - Click "Upload PNG File" button
  - Select PNG file containing QR code
  - System reads QR from image

### Step 5: Process Waste

#### For MANUAL MODE:
```
1. Enter weights (kg):
   - 💧 Wet Waste: e.g., 2.5
   - 📦 Dry Waste: e.g., 1.8
   - 🔴 Plastic: e.g., 0.7
2. Click "Run Simulation"
3. Wait for backend ML model to process
4. View results in real-time display
```

#### For IMAGE MODE:
```
1. Upload waste image (PNG/JPG):
   - Clear image of waste from above
   - Good lighting recommended
   - File size < 10MB
2. System classifies items using YOLO
3. Shows classified items with confidence:
   - Banana peel: 94% confidence, 0.3kg
   - Paper: 87% confidence, 0.5kg
   - (etc.)
4. Click "Process Simulation"
5. Backend runs segregation on extracted weights
6. View results with YOLO details
```

---

## 📊 RESULTS INTERPRETATION

### Segregation Percentage
- **≥95%** - Excellent ⭐⭐⭐⭐⭐ (+15 points)
- **≥85%** - Good ⭐⭐⭐⭐ (+10 points)
- **≥70%** - Fair ⭐⭐⭐ (+5 points)
- **<70%** - Poor ⭐ ⚠️ Violation

### Example Results Display

```
┌─────────────────────────────────────┐
│ SEGREGATION ACCURACY: 85.5%         │
│ TIER: Good → +10 Points Earned      │
│ CITIZEN TOTAL: 155 Points           │
├─────────────────────────────────────┤
│ BIN WEIGHTS                         │
│ 💧 Wet:    2.5kg → 2.3kg  (-0.2)   │
│ 📦 Dry:    1.8kg → 1.65kg (-0.15)  │
│ 🔴 Plastic: 0.7kg → 0.65kg (-0.05) │
│ TOTAL: 5.0kg → 4.6kg               │
├─────────────────────────────────────┤
│ ML CONFIDENCE: 87%                  │
│ QUALITY SCORE: 84.2/100             │
└─────────────────────────────────────┘
```

---

## 🎯 IMPORTANT FEATURES

### 1. Ward Bin Dashboard
- Click **"View Bin Dashboard"** button
- See real-time bin levels for your ward:
  - 💧 Wet Bin: Current weight & capacity
  - 📦 Dry Bin: Current weight & capacity  
  - 🔴 Plastic Bin: Current weight & capacity
- Track segregation trends over time
- View historical collections

### 2. Real-Time Metrics
Every simulation shows:
- Segregation accuracy %
- Reward points earned
- Compliance score change
- ML confidence level
- Quality assessment
- Recommendations for improvement

### 3. Citizen Profile
After QR scan, you see:
- Citizen name & ID
- Ward & house number
- Current total points
- Compliance score history

### 4. Batch Processing
You can:
- Scan multiple citizens in one session
- Process different waste types
- Track cumulative points
- Click "Scan Next Citizen" to repeat

---

## ⚠️ COMMON ISSUES & QUICK FIXES

### Issue: "Worker must be checked in"
**Fix:** You're on the Check-In screen. Click blue button → **"✓ Check In Now"**

### Issue: QR Scanner not working
**Try:** 
1. Check camera permissions (browser may ask)
2. Switch to "Upload PNG File" mode
3. Ensure QR code is clearly visible
4. Move closer to QR code (5-10cm)

### Issue: "Session not found"
**Fix:** QR scan and weight input must be in same session. If expired:
- Click "Cancel" 
- Start fresh with "Scan Citizen QR"

### Issue: Upload shows "Only image files allowed"
**Fix:** Your file must be:
- Image format: PNG, JPG, JPEG, GIF, WebP
- Size: Less than 10MB
- Check file extension is correct

### Issue: YOLO shows "Using fallback classification"
**Status:** Normal! Python YOLO unavailable. System uses smart predictions:
- Still calculates segregation
- Still awards points
- Still updates compliance
- Real YOLO available if Python installed

### Issue: "Citizen not found"
**Fix:** Ensure QR code contains valid citizenID in format:
- `CIT-001` or similar
- Citizen must be registered in database
- Try scanning different citizen QR

---

## 📱 WORKFLOW SUMMARY

```
┌─────────────────────────────────────────┐
│  1. LOGIN                               │
└────────────────┬────────────────────────┘
                 │
         ┌───────▼──────────┐
         │ CHECK-IN & SELECT │
         │  COLLECTION MODE │
         └───────┬──────────┘
                 │
        ┌────────┴────────┐
        │                 │
  ┌─────▼──────┐    ┌─────▼──────┐
  │ MANUAL MODE │    │ IMAGE MODE │
  └─────┬──────┘    └─────┬──────┘
        │                 │
 ┌──────▼────────┐  ┌─────▼──────────┐
 │ SCAN QR CODE  │  │ SCAN QR CODE   │
 │ (citizen ID)  │  │ (citizen ID)   │
 └──────┬────────┘  └─────┬──────────┘
        │                 │
 ┌──────▼────────────┐ ┌──▼──────────┐
 │ INPUT WEIGHTS    │ │UPLOAD IMAGE │
 │ Wet/Dry/Plastic  │ │ (waste photo)│
 └──────┬────────────┘ └──┬──────────┘
        │                 │
 ┌──────▼────────────┐ ┌──▼──────────┐
 │ RUN SIMULATION   │ │YOLO CLASSIFY │
 │ (ML backend)     │ │ (identify) │
 └──────┬────────────┘ └──┬──────────┘
        │                 │
 ┌──────▼────────────┐ ┌──▼──────────┐
 │SHOW RESULTS      │ │RUN SEGREG.  │
 │ + POINTS + SCORE │ │ (ML model)  │
 └──────┬────────────┘ └──┬──────────┘
        │                 │
        │         ┌───────▼────────┐
        │         │ SHOW RESULTS   │
        │         │+ YOLO DETAILS │
        │         └───────┬────────┘
        │                 │
        └─────────┬───────┘
                  │
          ┌───────▼──────────┐
          │CITIZEN POINTS UP │
          │COMPLIANCE UPDATED│
          │COLLECTION SAVED  │
          │                  │
          │ REPEAT or LOGOUT │
          └──────────────────┘
```

---

## 🔄 USEFUL BUTTONS

| Button | Action | Location |
|--------|--------|----------|
| Check In Now | Register for shift | Initial screen |
| Scan Citizen QR | Open QR scanner | Before each collection |
| Manual Weights | Enter weight data | Manual mode |
| Image YOLO | Upload waste image | Image mode |
| Run Simulation | Process data | After input |
| View Bin Dashboard | See ward bin levels | Anytime |
| Scan Next Citizen | Start new collection | After results |
| Logout | End session | Top right |

---

## 📈 PERFORMANCE TIER REWARDS

When you segregate waste properly:

```
Segregation ≥ 95% → Excellent ⭐⭐⭐⭐⭐
├─ Rewards: +15 points
├─ Compliance: +5% boost
└─ Special: "Expert segregator" badge

Segregation 85-94% → Good ⭐⭐⭐⭐
├─ Rewards: +10 points
├─ Compliance: +3% boost
└─ Next tier: Segregate to ≥95%

Segregation 70-84% → Fair ⭐⭐⭐
├─ Rewards: +5 points
├─ Compliance: +1% boost
└─ Warning: Improve to avoid penalties

Segregation < 70% → Poor ⭐ ⚠️
├─ Rewards: +0 points
├─ Violation: Recorded
├─ Compliance: -3%
└─ Action: Review segregation technique
```

---

## 💡 TIPS FOR BEST RESULTS

### Manual Mode Tips:
1. **Estimate accurately** - Weigh waste if possible
2. **Separate carefully** - Don't overestimate contamination
3. **Balanced input** - Mix of all three types = better accuracy
4. **Realistic amounts** - Typical household = 3-5kg total

### Image Mode Tips:
1. **Good lighting** - Natural light or bright room
2. **Clear angle** - Top-down view of waste bin
3. **Clean image** - No blur or obstruction
4. **Diverse items** - Mix helps YOLO identify better
5. **Files:** PNG/JPG work best

### General Tips:
1. Check in at start of shift (only once)
2. Process one citizen at a time
3. View ward dashboard to track trends
4. Aim for >85% segregation consistently
5. Review "Recommendations" for improvements

---

## 🛠️ TECHNICAL INFO (For Debugging)

### Backend API Endpoints
```
POST /api/workers/checkin              ← Check-in
POST /api/collections/start            ← Start session
POST /api/collections/simulate         ← Manual simulation
POST /api/image-simulation/start-session ← Image session
POST /api/image-simulation/process     ← Image simulation
```

### Database Records
- Each collection saved to MongoDB
- Citizen stats updated:
  - `totalPoints` + reward
  - `complianceScore` adjusted
  - `collectionHistory` added
- Worker `totalCollectionsToday` incremented

### Response Times
- Check-in: <1 second
- QR scan: <2 seconds
- Manual simulation: <3 seconds
- YOLO classification: 5-15 seconds
- Full image simulation: 10-20 seconds

---

## 📞 SUPPORT

**Issue?** Check the detailed troubleshooting in **BACKEND_INTEGRATION_GUIDE.md**

**Questions?** Review message alerts in the app - they explain what's happening:
- ✓ Green = Success
- ⚠️ Yellow = Warning
- ✗ Red = Error (with fix suggestion)

---

**Version:** 1.0  
**Last Updated:** February 27, 2024  
**Status:** Production Ready ✅
