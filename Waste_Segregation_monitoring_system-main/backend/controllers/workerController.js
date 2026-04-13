const Worker = require('../models/Worker');
const CheckIn = require('../models/CheckIn');

// ── Check In ──
exports.checkIn = async (req, res, next) => {
    try {
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker profile not found.' });
        }

        if (worker.isCheckedIn) {
            return res.status(400).json({ error: 'Already checked in today.' });
        }

        const today = new Date().toISOString().split('T')[0];

        // Check for existing check-in today
        const existingCheckIn = await CheckIn.findOne({ workerID: worker.workerID, date: today });
        if (existingCheckIn) {
            return res.status(400).json({ error: 'Already checked in today.' });
        }

        const { wardAssigned } = req.body;
        if (!wardAssigned) {
            return res.status(400).json({ error: 'wardAssigned is required.' });
        }

        const checkIn = await CheckIn.create({
            worker: worker._id,
            workerID: worker.workerID,
            checkInTime: new Date(),
            wardAssigned,
            date: today,
        });

        worker.isCheckedIn = true;
        worker.dailyCheckInTime = new Date().toISOString();
        worker.totalCollectionsToday = 0;
        await worker.save();

        res.status(201).json({ message: 'Checked in successfully', checkIn });
    } catch (error) {
        next(error);
    }
};

// ── Check Out ──
exports.checkOut = async (req, res, next) => {
    try {
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker profile not found.' });
        }

        if (!worker.isCheckedIn) {
            return res.status(400).json({ error: 'Not checked in.' });
        }

        const today = new Date().toISOString().split('T')[0];
        const checkIn = await CheckIn.findOne({ workerID: worker.workerID, date: today });

        if (checkIn) {
            checkIn.checkOutTime = new Date();
            checkIn.totalCollections = worker.totalCollectionsToday;
            await checkIn.save();
        }

        worker.isCheckedIn = false;
        worker.dailyCheckOutTime = new Date().toISOString();
        await worker.save();

        res.json({ message: 'Checked out successfully', totalCollections: worker.totalCollectionsToday });
    } catch (error) {
        next(error);
    }
};

// ── Get Worker Profile ──
exports.getMyProfile = async (req, res, next) => {
    try {
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker profile not found.' });
        }
        res.json(worker);
    } catch (error) {
        next(error);
    }
};

// ── Get Check-in History ──
exports.getCheckInHistory = async (req, res, next) => {
    try {
        const worker = await Worker.findOne({ user: req.user._id });
        if (!worker) {
            return res.status(404).json({ error: 'Worker not found.' });
        }
        const history = await CheckIn.find({ workerID: worker.workerID }).sort({ createdAt: -1 }).limit(30);
        res.json(history);
    } catch (error) {
        next(error);
    }
};
