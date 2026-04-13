# System Architecture & Component Diagram

**Version:** 1.0  
**Last Updated:** February 27, 2024

---

## 🏗️ HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE (React)                       │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │ Login Page   │  │Worker        │  │ Admin        │              │
│  │              │  │Dashboard     │  │Dashboard     │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
│         │                  │                  │                      │
└─────────┼──────────────────┼──────────────────┼──────────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                     │
                     ▼
         ┌─────────────────────────────┐
         │   API CLIENT (Axios)        │
         │  - JWT Auth Interceptor     │
         │  - Error Handling           │
         │  - Response Formatting      │
         └─────────────────────────────┘
                     │
                     │ HTTP/HTTPS
                     ▼
        ╔════════════════════════════════════╗
        ║      NODE.JS EXPRESS SERVER        ║
        ║           Port 3001                 ║
        ║                                     ║
        ║  ┌──────────────────────────────┐  ║
        ║  │    Routes Layer              │  ║
        ║  │ ├─ /workers (check-in)       │  ║
        ║  │ ├─ /collections (manual)     │  ║
        ║  │ ├─ /image-simulation (YOLO)  │  ║
        ║  │ ├─ /citizens (profiles)      │  ║
        ║  │ └─ /auth (login)             │  ║
        ║  └──────────────────────────────┘  ║
        ║           │                         ║
        ║           ▼                         ║
        ║  ┌──────────────────────────────┐  ║
        ║  │   Controllers Layer          │  ║
        ║  │ ├─ collectionController      │  ║
        ║  │ ├─ workerController          │  ║
        ║  │ ├─ authController           │  ║
        ║  │ └─ citizenController         │  ║
        ║  └──────────────────────────────┘  ║
        ║           │                         ║
        ║           ▼                         ║
        ║  ┌──────────────────────────────┐  ║
        ║  │   Services Layer (ML)        │  ║
        ║  │ ├─ segregationEngine         │  ║
        ║  │ ├─ mlModelService           │  ║
        ║  │ ├─ yoloClassifierService    │  ║
        ║  │ └─ imageSimulationService   │  ║
        ║  └──────────────────────────────┘  ║
        ║           │                         ║
        ║           ├──────────┬──────────┐   ║
        ║           ▼          ▼          ▼   ║
        ║       Python ML  Python YOLO  Node  ║
        ║       Models      Models      Events ║
        ╚════════════════════════════════════╝
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
    ┌─────────────┐      ┌──────────────────┐
    │ MongoDB     │      │ File System      │
    │ Atlas       │      │ (for images)     │
    │             │      │                  │
    │ ├─ Citizens │      │ ├─ Uploads/      │
    │ ├─ Workers  │      │ └─ Classifications
    │ ├─Collections│     │                  │
    │ └─ CheckIns │      └──────────────────┘
    └─────────────┘
```

---

## 📱 FRONTEND ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                    App.jsx (Root Component)                      │
│                  + AuthContext (Login State)                     │
└─────────────────────────────────────────────────────────────────┘
                             │
                    ┌────────┴────────┐
                    ▼                 ▼
            ┌──────────────────┐  ┌──────────────────┐
            │ LandingPage      │  │ LOGIN PAGE       │
            └──────────────────┘  └──────────────────┘
                                          │
                                          ▼
                            ╔══════════════════════════════╗
                            ║  WORKER DASHBOARD (Main)      ║
                            ║                               ║
                            ║  ┌─────────────────────────┐  ║
                            ║  │ Check-In Screen        │  ║
                            ║  │ (if not checked in)    │  ║
                            ║  └─────────────────────────┘  ║
                            ║           │ (after check-in)  ║
                            ║           ▼                   ║
                            ║  ┌─────────────────────────┐  ║
                            ║  │ Idle State              │  ║
                            ║  │ ├─ Mode Selector        │  ║
                            ║  │ │  ├─ Manual Weights    │  ║
                            ║  │ │  └─ Image YOLO       │  ║
                            ║  │ └─ QR Scan Button      │  ║
                            ║  └─────────────────────────┘  ║
                            ║           │                   ║
                            ║      ┌────┴────┐              ║
                            ║      ▼         ▼              ║
                            ║   MANUAL    IMAGE            ║
                            ║   STATE     STATE             ║
                            ║      │         │              ║
                            ║      ▼         ▼              ║
                            ║  Input    Upload              ║
                            ║  Weights  Image               ║
                            ║      │         │              ║
                            ║      └────┬────┘              ║
                            ║           ▼                   ║
                            ║  ┌─────────────────────────┐  ║
                            ║  │ Results Display         │  ║
                            ║  │ RealTimeSimulation      │  ║
                            ║  │Display Component        │  ║
                            ║  │                         │  ║
                            ║  │ Shows:                  │  ║
                            ║  │ ├─ Segregation %        │  ║
                            ║  │ ├─ Points Earned        │  ║
                            ║  │ ├─ Before/After weights │  ║
                            ║  │ ├─ ML metrics           │  ║
                            ║  │ └─ YOLO details (img)   │  ║
                            ║  └─────────────────────────┘  ║
                            ║           │                   ║
                            ║           └─→ [Scan Next]     ║
                            ║                    │           ║
                            ║                    └─→ (loop)  ║
                            ╚══════════════════════════════╝
                                          │
                                          │ (any state)
                                          ▼
                            ┌──────────────────────────┐
                            │ Ward Bin Dashboard       │
                            │ (Side Drawer)            │
                            │                          │
                            │ ├─ 💧 Wet Bin Gauge      │
                            │ ├─ 📦 Dry Bin Gauge      │
                            │ ├─ 🔴 Plastic Gauge      │
                            │ ├─ Composition Pie       │
                            │ ├─ Trend Line Graph      │
                            │ └─ Historical Bar Graph  │
                            └──────────────────────────┘
```

---

## 🔄 REQUEST/RESPONSE FLOW DIAGRAMS

### Manual Segregation Flow

```
Frontend                          Backend                    Database
   │                                 │                          │
   │─ 1. Click "Scan QR" ─────────▶ │                          │
   │   (open modal)                  │                          │
   │                                 │                          │
   │─ 2. Scan /upload QR ──────────▶ │ POST /start              │
   │                                 │ {citizenID, workerID}   │
   │                                 │                          │
   │◀─ 3a. Return sessionID ────────│ Query: Find Citizen     │
   │   {sessionID, citizen}          │        Find Worker      │
   │                                 │ Action: Create Session  │
   │                                 │ Return: Citizen Data    │
   │                                 │                          │
   │─ 4. Show citizen info          │                          │
   │   Input weights                 │                          │
   │   (wet, dry, plastic)           │                          │
   │                                 │                          │
   │─ 5. Click "Run Simulation" ───▶ │ POST /simulate           │
   │   {sessionID, weights}          │                          │
   │                                 │                          │
   │   Spinner shows loading         │ Call segregationEngine   │
   │                                 │ └─▶ Python ML Model     │
   │                                 │     Returns accuracy     │
   │                                 │                          │
   │                                 │ Calculate Reward Points  │
   │                                 │ Update Compliance Score  │
   │                                 │                    │     │
   │                                 │ Create Collection Record │
   │◀─ 6. Return results ──────────│ Update Citizen Doc ◀────│
   │   {accuracy%, points,          │ Save to Collection      │
   │    binBreakdown,              │ Return: Full Result      │
   │    mlMetrics}                 │                          │
   │                                 │                          │
   │─ 7. Display results in          │                          │
   │   RealTimeSimulationDisplay    │                          │
   │                                 │                          │
   │ Citizen points: +10 ✓           │                          │
   │ Compliance: 82.5 → 83.2 ✓      │                          │
   │                                 │                          │
```

### Image Segregation Flow

```
Frontend                          Backend                    Database
   │                                 │                          │
   │─ 1. Upload Image ─────────────▶ │ POST /process            │
   │   {sessionID, base64image}      │                          │
   │                                 │                          │
   │   Spinner: "Classifying..."     │ Invoke YOLO Model       │
   │                                 │ └─▶ Python YOLO Proc.   │
   │                                 │     └─▶ Returns Items   │
   │                                 │     {banana: 0.94,       │
   │                                 │      paper: 0.87,        │
   │                                 │      plastic: 0.82}     │
   │                                 │                          │
   │   Spinner: "Processing..."      │ Extract Weights from    │
   │                                 │ YOLO Results            │
   │                                 │                          │
   │                                 │ Invoke segregationEngine │
   │                                 │ └─▶ ML Model            │
   │                                 │     Returns accuracy    │
   │                                 │                          │
   │                                 │ Calculate Rewards       │
   │   (5-20 seconds)               │ Update Compliance       │
   │                                 │                    │     │
   │                                 │ Store YOLO Results      │
   │◀─ 2. Return full results: ────│ Store Classification ───│
   │   {accuracy%,                  │ Update Citizen Doc      │
   │    points,                     │ Save Collection Record  │
   │    yoloClassification: {        │ Return: Full Result     │
   │      items: [...],             │                          │
   │      confidence: [...],        │                          │
   │      estimatedWeight: [...]    │                          │
   │    },                          │                          │
   │    binBreakdown: {...}         │                          │
   │   }                            │                          │
   │                                 │                          │
   │─ 3. Display results with       │                          │
   │   YOLO details                 │                          │
   │                                 │                          │
   │ Classified Items:               │                          │
   │ ├─ banana_peel: 94% (0.3kg)   │                          │
   │ ├─ paper: 87% (0.5kg)          │                          │
   │ ├─ plastic: 82% (0.15kg)       │                          │
   │                                 │                          │
   │ Segregation: 88.2% ✓            │                          │
   │ Points: +10 ✓                  │                          │
   │                                 │                          │
```

---

## 🗄️ DATABASE SCHEMA

```
MONGODB COLLECTIONS
═══════════════════════════════════════════════════════════════

┌─ Citizens Collection ────────────────────────────────────┐
│ {                                                         │
│   _id: ObjectId,                                         │
│   citizenID: "CIT-001" (unique),                         │
│   name: "Rajesh Kumar",                                  │
│   email: "rajesh@example.com",                           │
│   wardNumber: "1",                                       │
│   houseNumber: "42",                                     │
│   qrCode: "CIT-001",                                     │
│   totalPoints: 155,           ◀─── Updated on each       │
│   complianceScore: 85.1,      ◀─── collection          │
│   totalCollections: 16,                                  │
│   violationCount: 1,                                     │
│   collectionHistory: [                                   │
│     {collectionId, date, segregationPct, pointsEarned}  │
│   ],                                                     │
│   createdAt: Date,                                       │
│   updatedAt: Date                                        │
│ }                                                         │
└────────────────────────────────────────────────────────┘

┌─ Workers Collection ────────────────────────────────────┐
│ {                                                        │
│   _id: ObjectId,                                        │
│   user: ObjectId (ref: User),                           │
│   workerID: "WRK-001" (unique),                         │
│   name: "John Worker",                                  │
│   wardNumber: "1",                                      │
│   isCheckedIn: true,          ◀─── Updated on checkin  │
│   lastCheckIn: Date,                                    │
│   totalCollectionsToday: 15,  ◀─── Updated each        │
│   totalCollectionsLifetime: 247,    collection         │
│   rating: 4.5,                                          │
│   createdAt: Date,                                      │
│   updatedAt: Date                                       │
│ }                                                        │
└────────────────────────────────────────────────────────┘

┌─ Collections Collection ────────────────────────────────┐
│ {                                                        │
│   _id: ObjectId,                                        │
│   citizen: ObjectId (ref: Citizen),                     │
│   worker: ObjectId (ref: Worker),                       │
│   citizenID: "CIT-001",                                 │
│   workerID: "WRK-001",                                  │
│   wardNumber: "1",                                      │
│   simulationType: "manual|image_based",                 │
│                                                         │
│   MANUAL DATA:                                          │
│   wetInitialWeight: 2.5,                                │
│   dryInitialWeight: 1.8,                                │
│   plasticInitialWeight: 0.7,                            │
│                                                         │
│   FINAL WEIGHTS (after segregation):                    │
│   wetFinalWeight: 2.3,                                  │
│   dryFinalWeight: 1.65,                                 │
│   plasticFinalWeight: 0.65,                             │
│                                                         │
│   SEGREGATION RESULTS:                                  │
│   segregationPercentage: 85.5,                          │
│   rewardPoints: 10,                                     │
│   violationFlag: false,                                 │
│   status: "completed|flagged",                          │
│                                                         │
│   IMAGE DATA (if image_based):                          │
│   yoloClassification: {                                 │
│     classifiedItems: [                                  │
│       {type, confidence, weight_kg, quantity, details}  │
│     ],                                                  │
│     primaryWasteType: "Organic",                        │
│     estimatedTotalWeight: 0.95,                         │
│     yoloAccuracy: 0.91                                  │
│   },                                                    │
│                                                         │
│   ML METRICS:                                           │
│   mlModelMetrics: {                                     │
│     confidence: 0.87,                                   │
│     qualityScore: 84.2,                                 │
│     recommendations: [...]                             │
│   },                                                    │
│                                                         │
│   createdAt: Date,                                      │
│   updatedAt: Date                                       │
│ }                                                        │
└────────────────────────────────────────────────────────┘

┌─ Users Collection ──────────────────────────────────────┐
│ {                                                        │
│   _id: ObjectId,                                        │
│   email: "worker@test.com" (unique),                    │
│   password: "hashed_password" (bcrypt),                 │
│   role: "worker|admin|citizen",                         │
│   profile: ObjectId (ref: Worker/Citizen/Admin),        │
│   createdAt: Date                                       │
│ }                                                        │
└────────────────────────────────────────────────────────┘

RELATIONSHIPS (Indexed):
─────────────────────────
Citizens ◀─── Collections ──▶ Workers
     │            │
     │            └──▶ Users
     │
     └──▶ Users
```

---

## 🔌 API FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                       CLIENT (React)                             │
│                     api.js (Axios)                               │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP Requests
                           ▼
    ╔══════════════════════════════════════════════════════════╗
    ║            EXPRESS.JS SERVER (Port 3001)                 ║
    ║                                                           ║
    ║  ┌────────────────────────────────────────────────┐     ║
    ║  │           ROUTES (Request Handler)             │     ║
    ║  │                                                │     ║
    ║  │  POST /workers/checkin                         │     ║
    ║  │  ├─▶ checkin middleware                        │     ║
    ║  │  └─▶ workerController.checkIn()                │     ║
    ║  │                                                │     ║
    ║  │  POST /collections/start                       │     ║
    ║  │  ├─▶ auth middleware                           │     ║
    ║  │  ├─▶ roleGuard middleware                      │     ║
    ║  │  └─▶ collectionController.startCollection()    │     ║
    ║  │                                                │     ║
    ║  │  POST /collections/simulate                    │     ║
    ║  │  ├─▶ auth middleware                           │     ║
    ║  │  ├─▶ roleGuard middleware                      │     ║
    ║  │  └─▶ collectionController.simulateCollection() │     ║
    ║  │                                                │     ║
    ║  │  POST /image-simulation/start-session          │     ║
    ║  │  ├─▶ auth middleware                           │     ║
    ║  │  ├─▶ roleGuard middleware                      │     ║
    ║  │  └─▶ imageSimulationRoutes handler             │     ║
    ║  │                                                │     ║
    ║  │  POST /image-simulation/process                │     ║
    ║  │  ├─▶ auth middleware                           │     ║
    ║  │  ├─▶ roleGuard middleware                      │     ║
    ║  │  └─▶ imageSimulationRoutes handler             │     ║
    ║  └────────────────────────────────────────────────┘     ║
    ║           │                                              ║
    ║           ▼                                              ║
    ║  ┌────────────────────────────────────────────────┐     ║
    ║  │         CONTROLLERS (Business Logic)           │     ║
    ║  │                                                │     ║
    ║  │  ├─ collectionController                      │     ║
    ║  │  │  ├─ startCollection()                       │     ║
    ║  │  │  │  └─▶ Create session, find citizen       │     ║
    ║  │  │  └─ simulateCollection()                    │     ║
    ║  │  │     ├─▶ Validate session                    │     ║
    ║  │  │     └─▶ Call segregationEngine              │     ║
    ║  │  │                                             │     ║
    ║  │  └─ imageSimulationHandler()                  │     ║
    ║  │     ├─▶ Store session                         │     ║
    ║  │     └─▶ Call imageSimulationService           │     ║
    ║  └────────────────────────────────────────────────┘     ║
    ║           │                                              ║
    ║           ▼                                              ║
    ║  ┌────────────────────────────────────────────────┐     ║
    ║  │          SERVICES (ML & Processing)            │     ║
    ║  │                                                │     ║
    ║  │  ├─ segregationEngine.submitCollection()       │     ║
    ║  │  │  └─▶ Call mlModelService.predictSegregation│     ║
    ║  │  │     └─▶ Spawn Python (or use fallback)     │     ║
    ║  │  │     └─▶ Parse ML output                    │     ║
    ║  │  │     └─▶ Calculate rewards                  │     ║
    ║  │  │                                             │     ║
    ║  │  ├─ imageSimulationService.runImageSimulation │     ║
    ║  │  │  ├─▶ Call yoloClassifier.classifyWaste     │     ║
    ║  │  │  │  └─▶ Spawn Python YOLO                 │     ║
    ║  │  │  │  └─▶ Parse YOLO output                 │     ║
    ║  │  │  ├─▶ Extract weights from YOLO            │     ║
    ║  │  │  └─▶ Call segregationEngine                │     ║
    ║  │  │     └─▶ ML prediction                      │     ║
    ║  │  │                                             │     ║
    ║  │  └─ mlModelService                            │     ║
    ║  │  └─ yoloClassifierService                     │     ║
    ║  └────────────────────────────────────────────────┘     ║
    ║           │                                              ║
    ║           ▼                                              ║
    ║  ┌────────────────────────────────────────────────┐     ║
    ║  │        MODELS (Database Operations)            │     ║
    ║  │                                                │     ║
    ║  │  ├─ Citizen.findOne({citizenID})              │     ║
    ║  │  ├─ Citizen.save() - Update points            │     ║
    ║  │  ├─ Worker.findOne({workerID})                │     ║
    ║  │  ├─ Collection.create() - Save results        │     ║
    ║  │  └─ User operations                           │     ║
    ║  └────────────────────────────────────────────────┘     ║
    ║           │                                              ║
    ╚───────────┼──────────────────────────────────────────────╝
                │
                ▼
        ┌──────────────────┐
        │   MongoDB Atlas  │
        │                  │
        │ ├─ citizens      │  (updated)
        │ ├─ workers       │  (daily count++)
        │ ├─ collections   │  (new record)
        │ └─ users         │
        └──────────────────┘
                │
                ▼
        Response sent back to client
        ┌────────────────────┐
        │ {                  │
        │   segregation%,    │
        │   points,          │
        │   metrics,         │
        │   yoloData         │
        │ }                  │
        └────────────────────┘
```

---

## 🔐 AUTHENTICATION & SECURITY FLOW

```
┌──────────────────────────────────────┐
│  User Login                          │
│  (email + password)                  │
└────────────┬─────────────────────────┘
             │
             ▼
    ┌─────────────────────┐
    │ POST /auth/login    │
    │ {email, password}   │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────────────┐
    │ authController.login()      │
    │                             │
    │ 1. Find User by email       │
    │ 2. Hash password + compare  │
    │ 3. Generate JWT token       │
    │ 4. Load profile (Worker)    │
    │ 5. Return token + user      │
    └─────────┬───────────────────┘
              │
              ▼
    ┌───────────────────────────────┐
    │ Client stores token in:       │
    │ localStorage.setItem('token') │
    └─────────┬─────────────────────┘
              │
              ▼
    ┌─────────────────────────────────────┐
    │ For every API request:              │
    │ ├─ Authorization interceptor reads  │
    │ │  token from localStorage          │
    │ ├─ Adds header:                      │
    │ │  Authorization: Bearer {token}    │
    │ └─ Sends request                    │
    └────────┬────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────┐
    │ Backend receives request:        │
    │ ├─ auth middleware extracts JWT  │
    │ ├─ Verifies signature (JWT_KEY)  │
    │ ├─ Extracts user._id             │
    │ ├─ roleGuard checks user.role    │
    │ │  (worker, admin, citizen)      │
    │ └─ Route handler executes        │
    └──────────────────────────────────┘
    
    If token invalid/expired:
    ├─ Return 401 Unauthorized
    ├─ Frontend clears localStorage
    └─ Redirect to login
```

---

## 📈 DATA FLOW SUMMARY

### Manual Segregation: 5 Steps
```
1. User inputs:    wet: 2.5, dry: 1.8, plastic: 0.7
               ↓
2. Backend runs:   ML model predicts accuracy
               ↓
3. Calculates:     Points (0-15), Rewards tier
               ↓
4. Updates DB:     Citizen points, Compliance score
               ↓
5. Returns:        Accuracy %, Points, Metrics
```

### Image Segregation: 7 Steps
```
1. User uploads:   PNG/JPG image
               ↓
2. Backend runs:   YOLO classification (Python)
               ↓
3. Parses:         Item list + confidence scores
               ↓
4. Extracts:       Weights from each item
               ↓
5. Runs ML model:  Segregation prediction
               ↓
6. Updates DB:     Collection record + YOLO data
               ↓
7. Returns:        Full results + classifications
```

---

**Architecture Version:** 1.0  
**Status:** ✅ Production Ready
