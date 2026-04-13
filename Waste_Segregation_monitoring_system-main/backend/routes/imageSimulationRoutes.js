/**
 * Image-Based Simulation Routes
 * Handles image upload, YOLO classification, and complete waste simulation
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ImageSimulationService = require('../services/imageSimulationService');
const yoloClassifier = require('../services/yoloClassifierService');
const Collection = require('../models/Collection');
const Citizen = require('../models/Citizen');
const Worker = require('../models/Worker');

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

/**
 * POST /api/image-simulation/classify
 * Classify waste from image (YOLO only)
 */
router.post('/classify', auth, upload.single('image'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Convert image buffer to base64
        const imageBase64 = req.file.buffer.toString('base64');

        // Run YOLO classification
        const classification = await yoloClassifier.classifyWaste(imageBase64);

        res.status(200).json({
            message: 'Image classified successfully',
            classification: classification,
            imageSize: req.file.size,
            mimeType: req.file.mimetype
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/image-simulation/start-session
 * Start image-based simulation session
 * Body: { citizenQRData: { citizenID }, description?: string }
 * Allows guest sessions (GUEST_*) for direct image upload without citizen
 */
router.post('/start-session', auth, roleGuard('worker'), async (req, res, next) => {
    try {
        const { citizenQRData, description } = req.body;

        if (!citizenQRData || !citizenQRData.citizenID) {
            return res.status(400).json({ error: 'Citizen ID is required' });
        }

        let citizen = null;
        const citizenID = citizenQRData.citizenID;

        // Check if guest session (GUEST_*)
        if (citizenID.startsWith('GUEST_')) {
            // Create mock citizen for guest session
            citizen = {
                _id: 'GUEST_' + Date.now(),
                name: 'Guest User',
                citizenID: citizenID,
                wardNumber: '1',
                houseNumber: '—',
                totalPoints: 0,
                complianceScore: 50
            };
        } else {
            // Find real citizen from database
            citizen = await Citizen.findOne({ citizenID: citizenID });
            if (!citizen) {
                return res.status(404).json({ error: 'Citizen not found' });
            }
        }

        // Find worker
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker not found' });
        }

        // Generate session
        const sessionID = `IMG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Store session (in-memory for now, can be extended to Redis)
        if (!global.imageSessions) {
            global.imageSessions = {};
        }
        
        global.imageSessions[sessionID] = {
            citizenID: citizen._id,
            citizenIDStr: citizen.citizenID,
            workerID: worker._id,
            isGuest: citizenID.startsWith('GUEST_'),
            createdAt: new Date(),
            description: description
        };

        res.status(200).json({
            message: 'Image simulation session created',
            sessionID: sessionID,
            citizen: {
                name: citizen.name,
                citizenID: citizen.citizenID,
                wardNumber: citizen.wardNumber,
                houseNumber: citizen.houseNumber,
                totalPoints: citizen.totalPoints,
                complianceScore: citizen.complianceScore,
            }
        });

    } catch (error) {
        console.error('Start session error:', error);
        next(error);
    }
});

/**
 * POST /api/image-simulation/process
 * Process waste image through YOLO + Segregation + Rewards
 * Body: { sessionID, image: base64, description?: string }
 */
router.post('/process', auth, roleGuard('worker'), async (req, res, next) => {
    try {
        const { sessionID, image, description } = req.body;

        if (!sessionID) {
            return res.status(400).json({ error: 'Session ID is required' });
        }

        if (!image) {
            return res.status(400).json({ error: 'Image data is required' });
        }

        // Validate session
        if (!global.imageSessions || !global.imageSessions[sessionID]) {
            return res.status(404).json({ error: 'Session not found or expired' });
        }

        const session = global.imageSessions[sessionID];

        // Fetch citizen and worker data
        // For guest sessions (GUEST_*), create minimal citizen data
        let citizen = null;
        if (session.isGuest) {
            // Create guest citizen object
            citizen = {
                _id: 'GUEST_' + Date.now(),
                name: 'Guest User',
                citizenID: session.citizenID,
                wardNumber: '1',
                houseNumber: '—',
                totalPoints: 0,
                totalCollections: 0,
                violationCount: 0,
                complianceScore: 50,
                collectionHistory: [],
                save: async function() {} // Mock save for guest
            };
        } else {
            // Real citizen lookup using the string citizenID
            citizen = await Citizen.findOne({ citizenID: session.citizenIDStr });
            if (!citizen) {
                return res.status(404).json({ error: 'Citizen not found' });
            }
        }

        const worker = await Worker.findOne({ user: req.user._id });

        if (!worker) {
            return res.status(404).json({ error: 'Worker not found' });
        }

        // Prepare data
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

        // Run complete image simulation
        const simulationResult = await ImageSimulationService.runImageSimulation(
            citizenData,
            workerData,
            image,
            description
        );

        // Store in database (only if real citizen)
        let collection = null;
        if (!session.isGuest) {
            collection = await Collection.create({
                citizen: citizen._id,
                citizenID: citizen.citizenID,
                worker: worker._id,
                workerID: worker.workerID,
                wardNumber: citizen.wardNumber,
                simulationType: 'image_based',
                
                // YOLO Data
                yoloClassification: simulationResult.yoloClassification,
                
                // Waste Input
                wetInitialWeight: simulationResult.wasteInput.wetInitial,
                dryInitialWeight: simulationResult.wasteInput.dryInitial,
                plasticInitialWeight: simulationResult.wasteInput.plasticInitial,
                
                // Final Weights
                wetFinalWeight: simulationResult.segregationResult.wetFinal,
                dryFinalWeight: simulationResult.segregationResult.dryFinal,
                plasticFinalWeight: simulationResult.segregationResult.plasticFinal,
                
                // Weight Increases
                wetIncrease: simulationResult.segregationResult.wetFinal - simulationResult.wasteInput.wetInitial,
                dryIncrease: simulationResult.segregationResult.dryFinal - simulationResult.wasteInput.dryInitial,
                plasticIncrease: simulationResult.segregationResult.plasticFinal - simulationResult.wasteInput.plasticInitial,
                
                // ML Metrics
                mlModelMetrics: simulationResult.mlModelMetrics,
                
                // Segregation Data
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

            // Update compliance score
            const totalColl = citizen.totalCollections;
            const SegregationEngine = require('../services/segregationEngine');
            const newComplianceScore = SegregationEngine.calculateComplianceScore(
                citizen.complianceScore,
                simulationResult.segregationResult.segregationPercentage,
                totalColl
            );
            citizen.complianceScore = newComplianceScore;

            citizen.collectionHistory.push({
                collectionId: collection._id,
                type: 'image_based',
                date: new Date(),
                segregationPct: simulationResult.segregationResult.segregationPercentage,
                pointsEarned: simulationResult.rewardInfo.points,
                wasteType: simulationResult.yoloClassification.primaryWasteType,
            });

            await citizen.save();
        }

        // Update worker daily count
        worker.totalCollectionsToday += 1;
        await worker.save();

        // Clean up session
        delete global.imageSessions[sessionID];

        res.status(201).json({
            message: 'Image simulation completed successfully',
            sessionID: simulationResult.sessionID,
            
            // YOLO Classification Results
            yoloClassification: {
                classifiedItems: simulationResult.yoloClassification.classifiedItems,
                primaryWasteType: simulationResult.yoloClassification.primaryWasteType,
                estimatedWeight: simulationResult.yoloClassification.estimatedTotalWeight,
                accuracy: simulationResult.yoloClassification.yoloAccuracy,
                quality: simulationResult.yoloClassification.qualityAssessment,
            },

            // Segregation Results
            segregationPercentage: simulationResult.segregationResult.segregationPercentage,
            rewardPoints: simulationResult.rewardInfo.points,
            performanceTier: simulationResult.rewardInfo.tier,
            updatedTotalPoints: citizen.totalPoints,
            violationFlag: simulationResult.violationFlag,

            // Bin Breakdown
            binWeightBreakdown: {
                wetInitial: simulationResult.wasteInput.wetInitial,
                dryInitial: simulationResult.wasteInput.dryInitial,
                plasticInitial: simulationResult.wasteInput.plasticInitial,
                wetFinal: simulationResult.segregationResult.wetFinal,
                dryFinal: simulationResult.segregationResult.dryFinal,
                plasticFinal: simulationResult.segregationResult.plasticFinal,
                wetIncrease: simulationResult.segregationResult.wetFinal - simulationResult.wasteInput.wetInitial,
                dryIncrease: simulationResult.segregationResult.dryFinal - simulationResult.wasteInput.dryInitial,
                plasticIncrease: simulationResult.segregationResult.plasticFinal - simulationResult.wasteInput.plasticInitial,
                totalProcessed: simulationResult.segregationResult.totalProcessed,
                properlySeparatedWeight: simulationResult.segregationResult.properlySeparatedWeight || 0,
                improperlySegregatedWeight: simulationResult.segregationResult.improperlySegregatedWeight || 0,
            },

            // ML Metrics
            mlMetrics: {
                confidence: simulationResult.mlModelMetrics?.confidence || 0.8,
                qualityScore: simulationResult.mlModelMetrics?.qualityScore || 80,
                recommendations: simulationResult.mlModelMetrics?.recommendations || [],
            },

            // Compliance
            updatedComplianceScore: citizen.complianceScore,
            recommendations: simulationResult.yoloClassification.recommendations,
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/image-simulation/history/:citizenID
 * Get simulation history for a citizen
 */
router.get('/history/:citizenID', auth, async (req, res, next) => {
    try {
        const { citizenID } = req.params;

        const collections = await Collection.find({
            citizenID: citizenID,
            simulationType: 'image_based'
        })
        .sort({ createdAt: -1 })
        .limit(50);

        res.status(200).json({
            message: 'Simulation history retrieved',
            total: collections.length,
            simulations: collections.map(col => ({
                id: col._id,
                date: col.createdAt,
                wasteType: col.yoloClassification?.primaryWasteType || 'unknown',
                weight: col.yoloClassification?.estimatedTotalWeight || 0,
                segregationAccuracy: col.segregationPercentage,
                pointsEarned: col.rewardPoints,
                tier: _getTierFromPoints(col.rewardPoints),
                violationFlag: col.violationFlag,
            }))
        });

    } catch (error) {
        next(error);
    }
});

/**
 * Helper function to get tier from points
 */
function _getTierFromPoints(points) {
    if (points >= 15) return 'Excellent';
    if (points >= 10) return 'Good';
    if (points >= 5) return 'Fair';
    return 'Poor';
}

module.exports = router;
