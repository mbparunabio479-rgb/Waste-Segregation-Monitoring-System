const express = require('express');
const router = express.Router();
const redemptionController = require('../controllers/redemptionController');
const auth = require('../middleware/auth');

/**
 * Redemption Routes
 */

// POST /api/redemptions/redeem - Redeem points for UPI transfer
router.post('/redeem', auth, (req, res, next) => {
    redemptionController.redeemPoints(req, res, next);
});

// GET /api/redemptions/history/:citizenID - Get redemption history
router.get('/history/:citizenID', auth, (req, res, next) => {
    redemptionController.getRedemptionHistory(req, res, next);
});

// GET /api/redemptions/balance/:citizenID - Check points balance
router.get('/balance/:citizenID', auth, (req, res, next) => {
    redemptionController.getPointsBalance(req, res, next);
});

// POST /api/redemptions/redeem-transport - Redeem points for public transport via UPI
router.post('/redeem-transport', auth, (req, res, next) => {
    redemptionController.redeemPublicTransport(req, res, next);
});

module.exports = router;
