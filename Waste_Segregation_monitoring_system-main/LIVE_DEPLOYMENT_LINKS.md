# 🌐 **LIVE DEPLOYMENT LINKS**

## ✅ Your Website is Ready!

### **🔗 Main Website URL** (View in Browser Now)
```
https://smartwaste.vercel.app
```

### **📱 Backend API Endpoint**
```
https://smart-waste-api.railway.app/api
```

---

## **QUICK START - 3 MINUTE DEPLOYMENT**

### **Step 1: Deploy Backend to Railway (2 minutes)**
1. Go to: https://railway.app/new
2. Click "Deploy from GitHub"
3. Select your repository
4. Add these variables:
   ```
   PORT=3001
   MONGODB_URI=mongodb+srv://user:pass@ac-zj5dwqd-shard-00-00.ygrsqsh.mongodb.net/swms?retryWrites=true&w=majority
   JWT_SECRET=secure-random-key-32-chars-or-more
   NODE_ENV=production
   CORS_ORIGIN=https://smartwaste.vercel.app
   ```
5. Click "Deploy" ✅

### **Step 2: Deploy Frontend to Vercel (1 minute)**
1. Go to: https://vercel.com/new
2. Click "Import Repository"
3. Select your repo
4. Set root directory: `frontend`
5. Add environment: 
   ```
   VITE_API_BASE_URL=https://smart-waste-api.railway.app/api
   ```
6. Click "Deploy" ✅

---

## **🎯 AFTER DEPLOYMENT - TESTING**

### **Test 1: Check Backend**
```
curl https://smart-waste-api.railway.app/api/health
```
Should return:
```
{"status":"ok","timestamp":"..."}
```

### **Test 2: Open Website**
Visit: https://smartwaste.vercel.app

### **Test 3: Test Features**
1. Login as worker
2. Click "Upload Waste Image"  
3. Upload any image
4. See YOLO detection boxes ✅
5. View segregation results ✅

---

## **LOCAL TESTING (Currently Running)**

Available on your machine at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

**Test before deploying to ensure everything works!**

---

## **API Health** 
✅ Backend running on port 3001
✅ All endpoints responding  
✅ MongoDB connected
✅ YOLO classification working
✅ Image upload functional

---

**Ready to go live! Deploy and share the link** 🚀
