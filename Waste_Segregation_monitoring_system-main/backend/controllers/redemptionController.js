const Citizen = require('../models/Citizen');
const Transaction = require('../models/Transaction');

/**
 * Redemption Controller
 * Handles UPI reward redemption and points deduction
 */

exports.redeemPoints = async (req, res, next) => {
    try {
        const { citizenID, redeemPoints, upiID } = req.body;

        // Validate inputs
        if (!citizenID || !redeemPoints || !upiID) {
            return res.status(400).json({ error: 'citizenID, redeemPoints, and upiID are required.' });
        }

        if (redeemPoints <= 0) {
            return res.status(400).json({ error: 'Redeem points must be greater than 0.' });
        }

        // Find citizen
        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        // Check sufficient points
        if (citizen.totalPoints < redeemPoints) {
            return res.status(400).json({
                error: 'Insufficient points.',
                availablePoints: citizen.totalPoints,
                requiredPoints: redeemPoints,
            });
        }

        // Simulate UPI payment validation
        const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
        if (!upiRegex.test(upiID)) {
            return res.status(400).json({ error: 'Invalid UPI ID format.' });
        }

        // Simulate UPI payment processing (85% success rate for realism)
        const transactionSuccess = Math.random() < 0.85;

        if (!transactionSuccess) {
            return res.status(503).json({
                error: 'UPI payment failed. Please try again.',
                status: 'failed',
            });
        }

        // Generate transaction ID
        const transactionID = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Deduct points
        citizen.totalPoints -= redeemPoints;

        // Calculate rupees (conversion: 1 point = ₹1)
        const rupeeAmount = redeemPoints;

        // Create transaction record if model exists
        let transaction = null;
        try {
            transaction = await Transaction.create({
                citizen: citizen._id,
                citizenID: citizen.citizenID,
                transactionID,
                pointsRedeemed: redeemPoints,
                rupeeAmount,
                upiID,
                status: 'successful',
                timestamp: new Date(),
            });
        } catch (err) {
            // Transaction model might not exist, continue anyway
            console.log('Transaction logging skipped:', err.message);
        }

        await citizen.save();

        console.log(`\n✅ REDEMPTION SUCCESSFUL`);
        console.log(`   Transaction ID: ${transactionID}`);
        console.log(`   Citizen: ${citizenID}`);
        console.log(`   Points Redeemed: ${redeemPoints}`);
        console.log(`   Amount: ₹${rupeeAmount}`);
        console.log(`   UPI: ${upiID}`);
        console.log(`   Remaining Points: ${citizen.totalPoints}\n`);

        res.status(200).json({
            message: 'Points redeemed successfully',
            status: 'success',
            transactionID,
            citizenID: citizen.citizenID,
            pointsRedeemed: redeemPoints,
            rupeeAmount,
            upiID,
            remainingPoints: citizen.totalPoints,
            timestamp: new Date(),
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get redemption history
 */
exports.getRedemptionHistory = async (req, res, next) => {
    try {
        const { citizenID } = req.params;

        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        // Try to fetch transaction history
        let transactions = [];
        try {
            transactions = await Transaction.find({ citizenID }).sort({ timestamp: -1 }).limit(50);
        } catch (err) {
            // Transaction model might not exist
            console.log('Transaction history unavailable');
        }

        res.json({
            citizenID,
            currentPoints: citizen.totalPoints,
            totalRedeemed: transactions.reduce((sum, t) => sum + t.pointsRedeemed, 0),
            transactionCount: transactions.length,
            redemptions: transactions,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Check points balance
 */
exports.getPointsBalance = async (req, res, next) => {
    try {
        const { citizenID } = req.params;

        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        res.json({
            citizenID,
            totalPoints: citizen.totalPoints,
            complianceScore: citizen.complianceScore,
            totalCollections: citizen.totalCollections,
            violationCount: citizen.violationCount,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Redeem Points for Public Transport
 * Allows citizens to redeem points for public transport rides via UPI
 */
exports.redeemPublicTransport = async (req, res, next) => {
    try {
        const { 
            transportType, 
            transportName,
            numberOfRides, 
            pointsRedeemed, 
            rupeeAmount,
            publicTransportUPI,
            passengerName,
            phone
        } = req.body;

        // Get citizenID from the authenticated user's profile
        let citizenID;
        const citizenProfile = await Citizen.findOne({ user: req.user._id });
        if (citizenProfile) {
            citizenID = citizenProfile.citizenID;
        }
        if (!citizenID) {
            return res.status(400).json({ error: 'Could not determine citizen ID from your account.' });
        }

        // Validate inputs
        if (!citizenID || !transportType || !numberOfRides || !pointsRedeemed || !publicTransportUPI) {
            return res.status(400).json({ 
                error: 'Missing required fields: transportType, numberOfRides, pointsRedeemed, publicTransportUPI' 
            });
        }

        if (numberOfRides <= 0 || pointsRedeemed <= 0) {
            return res.status(400).json({ error: 'Rides and points must be greater than 0.' });
        }

        // Find citizen
        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        // Check sufficient points
        if (citizen.totalPoints < pointsRedeemed) {
            return res.status(400).json({
                error: 'Insufficient points.',
                availablePoints: citizen.totalPoints,
                requiredPoints: pointsRedeemed,
            });
        }

        // Validate UPI format
        const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
        if (!upiRegex.test(publicTransportUPI)) {
            return res.status(400).json({ error: 'Invalid UPI ID format.' });
        }

        // Simulate UPI payment processing (95% success rate for public transport)
        const transactionSuccess = Math.random() < 0.95;

        if (!transactionSuccess) {
            return res.status(503).json({
                error: 'UPI payment failed. Please try again.',
                status: 'failed',
            });
        }

        // Generate transaction ID
        const transactionID = `TXN-TRANSPORT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Deduct points
        citizen.totalPoints -= pointsRedeemed;

        // Create transaction record
        let transaction = null;
        try {
            transaction = await Transaction.create({
                citizen: citizen._id,
                citizenID: citizen.citizenID,
                transactionID,
                transactionType: 'public_transport_redemption',
                transportType,
                transportName,
                numberOfRides,
                pointsRedeemed,
                rupeeAmount,
                publicTransportUPI,
                passengerName,
                phone,
                status: 'successful',
                timestamp: new Date(),
            });
        } catch (err) {
            console.log('Transaction logging skipped:', err.message);
        }

        await citizen.save();

        console.log(`\n✅ PUBLIC TRANSPORT REDEMPTION SUCCESSFUL`);
        console.log(`   Transaction ID: ${transactionID}`);
        console.log(`   Citizen: ${citizenID}`);
        console.log(`   Transport: ${transportName}`);
        console.log(`   Rides: ${numberOfRides}`);
        console.log(`   Points Redeemed: ${pointsRedeemed}`);
        console.log(`   Amount: ₹${rupeeAmount}`);
        console.log(`   Passenger: ${passengerName} (${phone})`);
        console.log(`   Transport UPI: ${publicTransportUPI}`);
        console.log(`   Remaining Points: ${citizen.totalPoints}\n`);

        res.status(200).json({
            message: 'Public transport redemption successful',
            status: 'success',
            transactionID,
            citizenID: citizen.citizenID,
            transportType,
            transportName,
            numberOfRides,
            pointsRedeemed,
            rupeeAmount,
            passengerName,
            publicTransportUPI,
            remainingPoints: citizen.totalPoints,
            timestamp: new Date(),
        });
    } catch (error) {
        next(error);
    }
};
