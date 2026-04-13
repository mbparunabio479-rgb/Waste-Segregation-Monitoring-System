const Citizen = require('../models/Citizen');
const Worker = require('../models/Worker');
const Collection = require('../models/Collection');
const SegregationEngine = require('../services/segregationEngine');

// ─── Session storage (in-memory for demo; use Redis in production) ───
const collectionSessions = {};

// ── Start Collection Session ──
exports.startCollection = async (req, res, next) => {
    try {
        const { citizenID, workerID } = req.body;

        if (!citizenID || !workerID) {
            return res.status(400).json({ error: 'citizenID and workerID are required.' });
        }

        // Validate citizen exists
        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        // Validate worker exists
        const worker = await Worker.findOne({ workerID });
        if (!worker) {
            return res.status(404).json({ error: 'Worker not found.' });
        }

        // Note: Check-in requirement removed for simplified UI
        // Worker can proceed directly to scanning

        // Create session
        const sessionID = `SESSION-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        collectionSessions[sessionID] = {
            citizenID,
            workerID,
            citizen: citizen._id,
            worker: worker._id,
            startTime: new Date(),
        };

        res.status(200).json({
            message: 'Collection session started',
            sessionID,
            citizen: {
                citizenID: citizen.citizenID,
                name: citizen.name,
                wardNumber: citizen.wardNumber,
                houseNumber: citizen.houseNumber,
                totalPoints: citizen.totalPoints,
                complianceScore: citizen.complianceScore,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ── Simulate Collection (Manual Weights) ──
exports.simulateCollection = async (req, res, next) => {
    try {
        const { sessionID, wetInitialWeight, dryInitialWeight, plasticInitialWeight } = req.body;

        if (!sessionID) {
            return res.status(400).json({ error: 'sessionID is required.' });
        }

        if (wetInitialWeight == null || dryInitialWeight == null || plasticInitialWeight == null) {
            return res.status(400).json({ error: 'All waste weights are required.' });
        }

        // Validate session exists
        const session = collectionSessions[sessionID];
        if (!session) {
            return res.status(404).json({ error: 'Session not found or expired.' });
        }

        // Fetch citizen and worker
        const citizen = await Citizen.findById(session.citizen);
        const worker = await Worker.findById(session.worker);

        if (!citizen || !worker) {
            return res.status(404).json({ error: 'Citizen or Worker not found.' });
        }

        // Prepare data for segregation engine
        const citizenData = {
            name: citizen.name,
            citizenID: citizen.citizenID,
            wardNumber: citizen.wardNumber,
            houseNumber: citizen.houseNumber,
        };

        const workerData = {
            name: worker.name,
            workerID: worker.workerID,
        };

        const wasteInput = {
            wetWeight: parseFloat(wetInitialWeight) || 0,
            dryWeight: parseFloat(dryInitialWeight) || 0,
            plasticWeight: parseFloat(plasticInitialWeight) || 0,
        };

        // Run full segregation simulation with ML model
        const simulationResult = await SegregationEngine.submitCollection(citizenData, workerData, wasteInput);

        // Create collection record in database
        const collection = await Collection.create({
            citizen: citizen._id,
            citizenID: citizen.citizenID,
            worker: worker._id,
            workerID: worker.workerID,
            wardNumber: citizen.wardNumber,
            simulationType: 'manual',
            wetInitialWeight: wasteInput.wetWeight,
            dryInitialWeight: wasteInput.dryWeight,
            plasticInitialWeight: wasteInput.plasticWeight,
            wetFinalWeight: simulationResult.segregationResult.wetFinal,
            dryFinalWeight: simulationResult.segregationResult.dryFinal,
            plasticFinalWeight: simulationResult.segregationResult.plasticFinal,
            wetIncrease: simulationResult.segregationResult.wetFinal - wasteInput.wetWeight,
            dryIncrease: simulationResult.segregationResult.dryFinal - wasteInput.dryWeight,
            plasticIncrease: simulationResult.segregationResult.plasticFinal - wasteInput.plasticWeight,
            mlModelMetrics: simulationResult.mlModelMetrics || {},
            totalWeight: simulationResult.segregationResult.totalProcessed,
            segregationPercentage: simulationResult.segregationResult.segregationPercentage,
            rewardPoints: simulationResult.rewardInfo.points,
            violationFlag: simulationResult.violationFlag,
            status: simulationResult.violationFlag ? 'flagged' : 'completed',
        });

        // Update citizen stats
        citizen.totalPoints += simulationResult.rewardInfo.points;
        citizen.totalCollections += 1;
        
        if (simulationResult.violationFlag) {
            citizen.violationCount += 1;
        }

        // Update compliance score (rolling average)
        const totalColl = citizen.totalCollections;
        const newComplianceScore = SegregationEngine.calculateComplianceScore(
            citizen.complianceScore,
            simulationResult.segregationResult.segregationPercentage,
            totalColl
        );
        citizen.complianceScore = newComplianceScore;

        citizen.collectionHistory.push({
            collectionId: collection._id,
            date: new Date(),
            segregationPct: simulationResult.segregationResult.segregationPercentage,
            pointsEarned: simulationResult.rewardInfo.points,
        });

        await citizen.save();

        // Update worker daily count
        worker.totalCollectionsToday += 1;
        await worker.save();

        // Clean up session
        delete collectionSessions[sessionID];

        res.status(201).json({
            message: 'Simulation completed successfully',
            segregationPercentage: simulationResult.segregationResult.segregationPercentage,
            rewardPoints: simulationResult.rewardInfo.points,
            performanceTier: simulationResult.rewardInfo.tier,
            updatedTotalPoints: citizen.totalPoints,
            violationFlag: simulationResult.violationFlag,
            mlMetrics: {
                confidence: simulationResult.mlModelMetrics?.confidence || 0.8,
                qualityScore: simulationResult.mlModelMetrics?.qualityScore || 80,
                recommendations: simulationResult.mlModelMetrics?.recommendations || [],
            },
            binWeightBreakdown: {
                wetInitial: wasteInput.wetWeight,
                dryInitial: wasteInput.dryWeight,
                plasticInitial: wasteInput.plasticWeight,
                wetFinal: simulationResult.segregationResult.wetFinal,
                dryFinal: simulationResult.segregationResult.dryFinal,
                plasticFinal: simulationResult.segregationResult.plasticFinal,
                wetIncrease: simulationResult.segregationResult.wetFinal - wasteInput.wetWeight,
                dryIncrease: simulationResult.segregationResult.dryFinal - wasteInput.dryWeight,
                plasticIncrease: simulationResult.segregationResult.plasticFinal - wasteInput.plasticWeight,
                totalProcessed: simulationResult.segregationResult.totalProcessed,
                properlySeparatedWeight: simulationResult.segregationResult.properlySeparatedWeight || 0,
                improperlySegregatedWeight: simulationResult.segregationResult.improperlySegregatedWeight || 0,
            },
            updatedComplianceScore: citizen.complianceScore,
            simulationLog: simulationResult.mlModelMetrics?.violations || [],
        });
    } catch (error) {
        next(error);
    }
};

// ── Validate QR / Scan ──
exports.scanQR = async (req, res, next) => {
    try {
        const { citizenID, wardNumber, houseNumber } = req.body;

        if (!citizenID) {
            return res.status(400).json({ error: 'citizenID is required.' });
        }

        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        res.json({
            message: 'Citizen verified',
            citizen: {
                citizenID: citizen.citizenID,
                name: citizen.name,
                wardNumber: citizen.wardNumber,
                houseNumber: citizen.houseNumber,
                complianceScore: citizen.complianceScore,
                totalPoints: citizen.totalPoints,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ── Submit Collection (legacy) ──
exports.submitCollection = async (req, res, next) => {
    try {
        const { citizenID, wardNumber, houseNumber, waste } = req.body;

        if (!citizenID || !waste) {
            return res.status(400).json({ error: 'citizenID and waste data are required.' });
        }

        // Validate citizen
        const citizen = await Citizen.findOne({ citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }

        // Get worker
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker profile not found.' });
        }

        if (!worker.isCheckedIn) {
            return res.status(400).json({ error: 'Worker must check in before collecting.' });
        }

        // Prepare data for segregation engine
        const citizenData = {
            name: citizen.name,
            citizenID: citizen.citizenID,
            wardNumber: citizen.wardNumber,
            houseNumber: citizen.houseNumber,
        };

        const workerData = {
            name: worker.name,
            workerID: worker.workerID,
        };

        const wasteInput = {
            wetWeight: parseFloat(waste.wetWeight) || 0,
            dryWeight: parseFloat(waste.dryWeight) || 0,
            plasticWeight: parseFloat(waste.plasticWeight) || 0,
        };

        // Run full segregation simulation
        const simulationResult = SegregationEngine.submitCollection(citizenData, workerData, wasteInput);

        // Create collection record in database
        const collection = await Collection.create({
            citizen: citizen._id,
            citizenID: citizen.citizenID,
            worker: worker._id,
            workerID: worker.workerID,
            wardNumber: citizen.wardNumber,
            wetInitialWeight: wasteInput.wetWeight,
            dryInitialWeight: wasteInput.dryWeight,
            plasticInitialWeight: wasteInput.plasticWeight,
            wetFinalWeight: simulationResult.segregationResult.wetFinal,
            dryFinalWeight: simulationResult.segregationResult.dryFinal,
            plasticFinalWeight: simulationResult.segregationResult.plasticFinal,
            wetIncrease: simulationResult.segregationResult.wetFinal - wasteInput.wetWeight,
            dryIncrease: simulationResult.segregationResult.dryFinal - wasteInput.dryWeight,
            plasticIncrease: simulationResult.segregationResult.plasticFinal - wasteInput.plasticWeight,
            yoloDetection: simulationResult.yoloDetectionData,
            sensorFusion: simulationResult.sensorFusionData,
            totalWeight: simulationResult.segregationResult.totalProcessed,
            segregationPercentage: simulationResult.segregationResult.segregationPercentage,
            correctCategoryWeight: simulationResult.segregationResult.totalProcessed * (simulationResult.segregationResult.segregationPercentage / 100),
            rewardPoints: simulationResult.rewardInfo.points,
            violationFlag: simulationResult.violationFlag,
            status: simulationResult.violationFlag ? 'flagged' : 'completed',
        });

        // Update citizen stats
        citizen.totalPoints += simulationResult.rewardInfo.points;
        citizen.totalCollections += 1;
        
        if (simulationResult.violationFlag) {
            citizen.violationCount += 1;
        }

        // Update compliance score (rolling average)
        const totalColl = citizen.totalCollections;
        const newComplianceScore = SegregationEngine.calculateComplianceScore(
            citizen.complianceScore,
            simulationResult.segregationResult.segregationPercentage,
            totalColl
        );
        citizen.complianceScore = newComplianceScore;

        citizen.collectionHistory.push({
            collectionId: collection._id,
            date: new Date(),
            segregationPct: simulationResult.segregationResult.segregationPercentage,
            pointsEarned: simulationResult.rewardInfo.points,
        });

        await citizen.save();

        // Update worker daily count
        worker.totalCollectionsToday += 1;
        await worker.save();

        res.status(201).json({
            message: 'Collection submitted successfully',
            sessionID: simulationResult.sessionID,
            segregationPercentage: simulationResult.segregationResult.segregationPercentage,
            rewardPoints: simulationResult.rewardInfo.points,
            performanceTier: simulationResult.rewardInfo.tier,
            updatedTotalPoints: citizen.totalPoints,
            violationFlag: simulationResult.violationFlag,
            binWeightBreakdown: {
                wetFinal: simulationResult.segregationResult.wetFinal,
                dryFinal: simulationResult.segregationResult.dryFinal,
                plasticFinal: simulationResult.segregationResult.plasticFinal,
                totalProcessed: simulationResult.segregationResult.totalProcessed,
            },
            updatedComplianceScore: citizen.complianceScore,
        });
    } catch (error) {
        next(error);
    }
};

// ── Get Collection by ID ──
exports.getCollection = async (req, res, next) => {
    try {
        const collection = await Collection.findById(req.params.id)
            .populate('citizen', 'citizenID name wardNumber')
            .populate('worker', 'workerID name');
        if (!collection) {
            return res.status(404).json({ error: 'Collection not found.' });
        }
        res.json(collection);
    } catch (error) {
        next(error);
    }
};
