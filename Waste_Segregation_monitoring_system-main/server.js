require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./backend/config/db');
const errorHandler = require('./backend/middleware/errorHandler');

const authRoutes = require('./backend/routes/authRoutes');
const citizenRoutes = require('./backend/routes/citizenRoutes');
const workerRoutes = require('./backend/routes/workerRoutes');
const collectionRoutes = require('./backend/routes/collectionRoutes');
const adminRoutes = require('./backend/routes/adminRoutes');
const redemptionRoutes = require('./backend/routes/redemptionRoutes');
const imageSimulationRoutes = require('./backend/routes/imageSimulationRoutes');

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ── API Routes ──
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/citizens', citizenRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/redemptions', redemptionRoutes);
app.use('/api/image-simulation', imageSimulationRoutes);

// ── Serve Frontend Static Files ──
const frontendDistPath = path.join(__dirname, 'frontend', 'dist');
app.use(express.static(frontendDistPath));

// ── SPA Fallback - Serve index.html for all non-API routes ──
app.use((req, res) => {
    if (!req.path.startsWith('/api')) {
        return res.sendFile(path.join(frontendDistPath, 'index.html'));
    }
    res.status(404).json({ error: 'Not Found' });
});

// ── Error Handler ──
app.use(errorHandler);

// ── Start Server ──
const PORT = process.env.PORT || 3000;

connectDB().catch(error => {
    console.warn('⚠️  MongoDB unavailable - running in offline mode. Database operations will fail.');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Full-Stack Server running on port ${PORT}`);
    console.log(`🌐 Frontend: http://localhost:${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});
