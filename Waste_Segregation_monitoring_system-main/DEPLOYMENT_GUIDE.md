# 🚀 Deployment Guide - Smart Waste Monitoring System

## Production Deployment

### Frontend Deployment (Vercel/Netlify)

**Option 1: Vercel (Recommended)**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel --prod
```

**Environment Variables Required:**
```
VITE_API_BASE_URL=https://your-backend-api.com
```

**Option 2: Netlify**

```bash
# Build the frontend
cd frontend && npm run build

# Deploy dist folder to Netlify
```

---

### Backend Deployment

**Option 1: Railway.app (Easiest)**

1. Push code to GitHub
2. Connect repository to Railway.app
3. Set environment variables:
   ```
   PORT=3001
   MONGODB_URI=<your-mongodb-atlas-uri>
   JWT_SECRET=<secure-random-secret>
   JWT_EXPIRES_IN=7d
   CITY_CODE=CBE
   NODE_ENV=production
   ```
4. Deploy automatically

**Option 2: Heroku**

```bash
heroku login
heroku create smart-waste-api
git push heroku main
```

Add environment variables:
```bash
heroku config:set MONGODB_URI=<your-uri>
heroku config:set JWT_SECRET=<secret>
```

**Option 3: DigitalOcean App Platform**

1. Connect GitHub repo
2. Set runtime to Node.js
3. Configure environment variables
4. Deploy

---

## Database Setup

MongoDB Atlas is already configured:
- **Cluster:** cluster0.ygrsqsh.mongodb.net
- **URI:** Stored in `.env`

### Backup & Restore

```bash
# Backup
mongodump --uri="<MONGODB_URI>" --out=./backup

# Restore
mongorestore --uri="<MONGODB_URI>" ./backup
```

---

## Testing in Production

### API Health Check
```bash
curl https://your-backend-api.com/api/health
```

### Health Response
```json
{
  "status": "ok",
  "timestamp": "2026-02-27T04:19:34.204Z"
}
```

### Critical Endpoints to Test

1. **Authentication**
   ```
   POST /api/auth/login
   POST /api/auth/register
   ```

2. **Worker API**
   ```
   POST /api/workers/checkin
   POST /api/workers/checkout
   GET /api/workers/me
   ```

3. **Collection API**
   ```
   POST /api/collections/start
   POST /api/collections/simulate
   ```

4. **QR Scanner**
   - Camera scanning ✓
   - File upload scanning ✓

5. **Image Classification**
   ```
   POST /api/image-simulation/start-session
   ```

---

## Post-Deployment Checklist

- [ ] Frontend loads on production URL
- [ ] Backend API responding at /api/health
- [ ] Database connection verified
- [ ] QR scanner working
- [ ] Manual weight input functional
- [ ] Image upload & YOLO classification working
- [ ] Worker check-in/check-out working
- [ ] SSL/TLS enabled (HTTPS)
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Monitoring & logging set up

---

## Monitoring & Logs

### Backend Logs
```bash
heroku logs -a smart-waste-api --tail
# or Railway.app dashboard
```

### Database Monitoring
- Login to MongoDB Atlas dashboard
- Check connection count, data size, operations

### Frontend Performance
- Vercel Analytics
- Google PageSpeed Insights
- Lighthouse

---

## Rollback Procedure

**If issues occur:**

```bash
# Vercel
vercel rollback

# Railway
Select previous deployment

# Heroku
heroku releases
heroku rollback v<num>
```

---

## Production URLs

After deployment:

- **Frontend:** https://your-frontend-domain.com
- **Backend API:** https://your-backend-api.com
- **API Health:** https://your-backend-api.com/api/health

---

## Emergency Contacts & Support

- Database: MongoDB Atlas Support
- Frontend: Vercel Support
- Backend: Railway/Heroku Support
