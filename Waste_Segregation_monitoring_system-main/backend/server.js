console.log("=== BACKEND FILE IS EXECUTING ===");
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const citizenRoutes = require('./routes/citizenRoutes');
const workerRoutes = require('./routes/workerRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const redemptionRoutes = require('./routes/redemptionRoutes');
const imageSimulationRoutes = require('./routes/imageSimulationRoutes');

const app = express();

// ────────────────
// Middleware
// ────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ────────────────
// Health Route
// ────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ────────────────
// API Routes
// ────────────────
app.use('/api/auth', authRoutes);
app.use('/api/citizens', citizenRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/redemptions', redemptionRoutes);
app.use('/api/image-simulation', imageSimulationRoutes);

// ────────────────
// Error Handler
// ────────────────
app.use(errorHandler);

// ────────────────
// Start Server AFTER DB Connect
// ────────────────
const PORT = process.env.PORT || 3001;

connectDB()
  .then(() => {
    console.log('✅ MongoDB Connected Successfully');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB Connection Failed');
    console.error(error.message);
    process.exit(1);
  });