const Collection = require('../models/Collection');
const Citizen = require('../models/Citizen');
const Worker = require('../models/Worker');
const CheckIn = require('../models/CheckIn');

// ── Ward-wise Segregation Average ──
exports.wardSegregation = async (req, res, next) => {
    try {
        const result = await Collection.aggregate([
            {
                $group: {
                    _id: '$wardNumber',
                    avgSegregation: { $avg: '$segregationPercentage' },
                    totalCollections: { $sum: 1 },
                    avgWet: { $avg: '$wetInitialWeight' },
                    avgDry: { $avg: '$dryInitialWeight' },
                    avgPlastic: { $avg: '$plasticInitialWeight' },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        const wards = result.map((r) => ({
            ward: r._id,
            avgSegregation: +r.avgSegregation.toFixed(1),
            totalCollections: r.totalCollections,
            avgWet: +r.avgWet.toFixed(2),
            avgDry: +r.avgDry.toFixed(2),
            avgPlastic: +r.avgPlastic.toFixed(2),
        }));

        res.json(wards);
    } catch (error) {
        next(error);
    }
};

// ── Weekly Trend ──
exports.weeklyTrend = async (req, res, next) => {
    try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const result = await Collection.aggregate([
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    collections: { $sum: 1 },
                    avgSegregation: { $avg: '$segregationPercentage' },
                    totalRewards: { $sum: '$rewardPoints' },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        const trend = result.map((r) => ({
            date: r._id,
            collections: r.collections,
            avgSegregation: +r.avgSegregation.toFixed(1),
            totalRewards: r.totalRewards,
        }));

        res.json(trend);
    } catch (error) {
        next(error);
    }
};

// ── Top 10 Citizens ──
exports.topCitizens = async (req, res, next) => {
    try {
        const citizens = await Citizen.find()
            .sort({ totalPoints: -1, complianceScore: -1 })
            .limit(10)
            .select('citizenID name wardNumber complianceScore totalPoints totalCollections');

        res.json(citizens);
    } catch (error) {
        next(error);
    }
};

// ── Violation Reports ──
exports.violationReports = async (req, res, next) => {
    try {
        const violations = await Collection.find({ violationFlag: true })
            .sort({ createdAt: -1 })
            .limit(50)
            .select('citizenID workerID wardNumber segregationPercentage totalWeight createdAt')
            .populate('citizen', 'name')
            .populate('worker', 'name');

        res.json(violations);
    } catch (error) {
        next(error);
    }
};

// ── Dashboard Summary ──
exports.dashboardSummary = async (req, res, next) => {
    try {
        const [totalCitizens, totalWorkers, totalCollections, totalViolations] = await Promise.all([
            Citizen.countDocuments(),
            Worker.countDocuments(),
            Collection.countDocuments(),
            Collection.countDocuments({ violationFlag: true }),
        ]);

        const avgResult = await Collection.aggregate([
            { $group: { _id: null, avgSegregation: { $avg: '$segregationPercentage' } } },
        ]);

        const activeWorkers = await Worker.countDocuments({ isCheckedIn: true });

        res.json({
            totalCitizens,
            totalWorkers,
            activeWorkers,
            totalCollections,
            totalViolations,
            avgSegregation: avgResult.length ? +avgResult[0].avgSegregation.toFixed(1) : 0,
        });
    } catch (error) {
        next(error);
    }
};
