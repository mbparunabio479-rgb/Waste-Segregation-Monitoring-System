const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Citizen = require('../models/Citizen');
const Worker = require('../models/Worker');
const { generateCitizenID, generateWorkerID } = require('../utils/idGenerator');

const signToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

// ── Register Citizen ──
exports.registerCitizen = async (req, res, next) => {
    try {
        const { name, email, password, phone, address, city, wardNumber, houseNumber } = req.body;

        // Check unique house per ward
        const existing = await Citizen.findOne({ wardNumber, houseNumber });
        if (existing) {
            return res.status(409).json({ error: 'An account already exists for this house in this ward.' });
        }

        // Create user
        const user = await User.create({ name, email, password, role: 'citizen', phone });

        // Generate citizen ID
        const cityCode = process.env.CITY_CODE || 'CBE';
        const citizenID = generateCitizenID(cityCode, wardNumber, houseNumber);

        // QR data
        const qrData = JSON.stringify({ citizenID, wardNumber, houseNumber });

        // Create citizen profile
        const citizen = await Citizen.create({
            user: user._id,
            citizenID,
            name,
            phone,
            address,
            city,
            wardNumber,
            houseNumber,
            qrData,
        });

        const token = signToken(user._id, 'citizen');

        res.status(201).json({
            message: 'Citizen registered successfully',
            token,
            user: { id: user._id, name, email, role: 'citizen' },
            citizen: { citizenID, wardNumber, houseNumber, qrData },
        });
    } catch (error) {
        next(error);
    }
};

// ── Register Worker ──
exports.registerWorker = async (req, res, next) => {
    try {
        const { name, email, password, phone, assignedWards, wardNumber } = req.body;

        const user = await User.create({ name, email, password, role: 'worker', phone });
        const workerID = generateWorkerID();

        const worker = await Worker.create({
            user: user._id,
            name,
            workerID,
            wardNumber: wardNumber || '1',
            assignedWards: assignedWards || ['1'],
        });

        const token = signToken(user._id, 'worker');

        res.status(201).json({
            message: 'Worker registered successfully',
            token,
            user: { id: user._id, name, email, role: 'worker' },
            worker: { workerID, assignedWards: worker.assignedWards },
        });
    } catch (error) {
        next(error);
    }
};

// ── Register Admin ──
exports.registerAdmin = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const user = await User.create({ name, email, password, role: 'admin' });
        const token = signToken(user._id, 'admin');

        res.status(201).json({
            message: 'Admin registered successfully',
            token,
            user: { id: user._id, name, email, role: 'admin' },
        });
    } catch (error) {
        next(error);
    }
};

// ── Login ──
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const token = signToken(user._id, user.role);

        // Attach profile data
        let profile = null;
        if (user.role === 'citizen') {
            profile = await Citizen.findOne({ user: user._id });
        } else if (user.role === 'worker') {
            profile = await Worker.findOne({ user: user._id });
        }

        res.json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            profile,
        });
    } catch (error) {
        next(error);
    }
};

// ── Get Current User ──
exports.getMe = async (req, res, next) => {
    try {
        let profile = null;
        if (req.user.role === 'citizen') {
            profile = await Citizen.findOne({ user: req.user._id });
        } else if (req.user.role === 'worker') {
            profile = await Worker.findOne({ user: req.user._id });
        }

        res.json({
            user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
            profile,
        });
    } catch (error) {
        next(error);
    }
};
