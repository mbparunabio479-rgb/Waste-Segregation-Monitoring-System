const Citizen = require('../models/Citizen');

// ── Get citizen profile by citizenID ──
exports.getCitizenByID = async (req, res, next) => {
    try {
        const citizen = await Citizen.findOne({ citizenID: req.params.citizenID });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen not found.' });
        }
        res.json(citizen);
    } catch (error) {
        next(error);
    }
};

// ── Get own profile (for logged-in citizen) ──
exports.getMyProfile = async (req, res, next) => {
    try {
        const citizen = await Citizen.findOne({ user: req.user._id });
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen profile not found.' });
        }
        res.json(citizen);
    } catch (error) {
        next(error);
    }
};

// ── Get collection history ──
exports.getCollectionHistory = async (req, res, next) => {
    try {
        const citizen = await Citizen.findOne({ user: req.user._id })
            .select('collectionHistory totalPoints complianceScore totalCollections');
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen profile not found.' });
        }
        res.json(citizen);
    } catch (error) {
        next(error);
    }
};

// ── Get QR data ──
exports.getQRData = async (req, res, next) => {
    try {
        const citizen = await Citizen.findOne({ user: req.user._id }).select('citizenID wardNumber houseNumber qrData');
        if (!citizen) {
            return res.status(404).json({ error: 'Citizen profile not found.' });
        }
        res.json({ citizenID: citizen.citizenID, wardNumber: citizen.wardNumber, houseNumber: citizen.houseNumber, qrData: citizen.qrData });
    } catch (error) {
        next(error);
    }
};
