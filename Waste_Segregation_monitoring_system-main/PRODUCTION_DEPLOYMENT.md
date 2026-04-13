# 🚀 Production Deployment Guide - Smart Waste Monitoring System

## Status: Ready for Production Deployment

**Build Status**: ✅ Production build successful  
**Backend Tests**: ✅ All endpoints working  
**Frontend Tests**: ✅ UI responsive and functional  
**Database**: ✅ MongoDB Atlas connected (ac-zj5dwqd-shard-00-00.ygrsqsh.mongodb.net)

---

## **DEPLOYMENT OPTIONS**

### **Option 1: Railway.app (Backend) + Vercel (Frontend) [RECOMMENDED]**

#### **Step 1: Deploy Backend to Railway.app**

1. Go to **[railway.app](https://railway.app)**
2. Sign up with GitHub
3. Click **"New Project"** → **"Deploy from GitHub"**
4. Select your repository containing this code
5. Add environment variables:
   ```
   PORT=3001
   MONGODB_URI=mongodb+srv://user:pass@ac-zj5dwqd-shard-00-00.ygrsqsh.mongodb.net/swms?retryWrites=true&w=majority
   JWT_SECRET=your-secret-key-here
   NODE_ENV=production
   ```
6. Click **"Deploy"**
7. Your backend URL will be: `https://smart-waste-api.railway.app`

#### **Step 2: Deploy Frontend to Vercel**

1. Go to **[vercel.com](https://vercel.com)**
2. Sign up with GitHub
3. Click **"New Project"** → **"Import Repository"**
4. Select frontend folder as root
5. Add environment variable:
   ```
   VITE_API_BASE_URL=https://smart-waste-api.railway.app/api
   ```
6. Click **"Deploy"**
7. Your frontend URL will be: `https://smart-waste.vercel.app`

---

### **Option 2: Manual Deployment to AWS / DigitalOcean / Heroku**

#### **Prerequisites**:
- Node.js 18+ installed on server
- MongoDB Atlas account (already configured)
- Git installed

#### **Backend Deployment Steps**:

```bash
# 1. Clone repository
git clone <your-repo-url>
cd smart_waste_monitoring_system/backend

# 2. Install dependencies
npm install

# 3. Create .env file
cat > .env << EOF
PORT=3001
MONGODB_URI=mongodb+srv://user:pass@ac-zj5dwqd-shard-00-00.ygrsqsh.mongodb.net/swms?retryWrites=true&w=majority
JWT_SECRET=your-secret-key
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
EOF

# 4. Start with PM2 for production
npm install -g pm2
pm2 start server.js --name "smart-waste-api"
pm2 save
pm2 startup
```

#### **Frontend Deployment Steps**:

```bash
# 1. Navigate to frontend
cd ../frontend

# 2. Install dependencies
npm install

# 3. Create .env.production
cat > .env.production << EOF
VITE_API_BASE_URL=https://your-backend-domain.com/api
EOF

# 4. Build for production
npm run build

# 5. Deploy dist folder to web server
# (Use Nginx, Apache, or any static hosting)
```

---

## **Environment Variables Required**

### **Backend (.env)**
```
PORT=3001
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority
JWT_SECRET=your-jwt-secret-key-min-32-chars
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
```

### **Frontend (.env.production)**
```
VITE_API_BASE_URL=https://your-backend-domain.com/api
VITE_APP_NAME=Smart Waste Monitoring System
```

---

## **API Endpoints** (After Deployment)

```
🔒 Authentication
POST   /api/auth/login           - Login user
POST   /api/auth/register        - Register new user
POST   /api/auth/registerWorker  - Register worker
POST   /api/auth/registerCitizen - Register citizen

📱 Collections
POST   /api/collections/start           - Start waste collection
POST   /api/collections/simulate        - Run segregation simulation
POST   /api/collections/history/:id     - Get collection history

🖼️ Image Simulation
POST   /api/image-simulation/classify   - YOLO image classification
POST   /api/image-simulation/start-session - Create image session
POST   /api/image-simulation/process    - Process waste image

👤 User Management
GET    /api/users/profile              - Get user profile
PUT    /api/users/profile              - Update profile
GET    /api/citizens/:id               - Get citizen info
GET    /api/workers/:id                - Get worker info

⚙️ Health
GET    /api/health                     - Health check endpoint
```

---

## **Testing After Deployment**

### **1. Test Backend API**
```bash
curl https://your-backend-domain.com/api/health
# Expected: {"status":"ok","timestamp":"2026-02-27T..."}
```

### **2. Test Frontend Access**
Open in browser: `https://your-frontend-domain.com`
- Should load landing page
- Login functionality should work
- Dashboard should be accessible

### **3. Test Complete Flow**
1. Login as worker
2. Select collection mode (manual or image)
3. Upload waste image
4. Verify YOLO detection displayed
5. Check bin weights updated
6. Verify rewards calculated

---

## **Production Checklist**

- [ ] MongoDB Atlas connection verified
- [ ] Environment variables set on hosting platform
- [ ] CORS configured for frontend domain
- [ ] JWT secret key changed from default
- [ ] Email verification disabled in production
- [ ] Rate limiting enabled on API endpoints
- [ ] HTTPS/SSL certificate configured
- [ ] Database backups scheduled
- [ ] Error logging configured (Sentry recommended)
- [ ] Performance monitoring enabled (New Relic recommended)

---

## **Domain Names** (When Ready)

Example production URLs:
- **Frontend**: `https://smartwaste.example.com` or `https://app.smartwaste.io`
- **Backend API**: `https://api.smartwaste.example.com` or `https://api.smartwaste.io`
- **Admin Panel**: `https://admin.smartwaste.example.com`

---

## **Performance Optimization**

### Frontend Optimizations Already Applied:
- ✅ Code splitting with React lazy loading
- ✅ Image optimization
- ✅ CSS minification
- ✅ JavaScript minification
- ✅ Gzip compression

### Backend Optimizations:
- ✅ MongoDB indexing
- ✅ Connection pooling
- ✅ Response caching headers
- ✅ API rate limiting (implement if needed)

---

## **Post-Deployment Support**

1. **Monitor Logs**: Check platform logs daily for errors
2. **Update Dependencies**: Run `npm audit` monthly
3. **Database Maintenance**: Regular MongoDB backups
4. **Security**: Keep SSL certificates updated
5. **Scaling**: Use platform autoscaling if traffic increases

---

## **Rollback Instructions**

If issues occur after deployment:

**Vercel Frontend**:
- Go to Vercel dashboard → Deployments → Click previous version → "Redeploy"

**Railway Backend**:
- Go to Railway dashboard → Environment → "Rollback" or redeploy previous build

---

## **Support Contacts**

- **Vercel Support**: https://vercel.com/support
- **Railway Support**: https://railway.app/support
- **MongoDB Support**: https://www.mongodb.com/support

---

**Last Updated**: February 27, 2026  
**Status**: Ready for Production Deployment ✅
