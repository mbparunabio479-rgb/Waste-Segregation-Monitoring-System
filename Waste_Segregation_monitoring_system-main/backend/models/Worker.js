const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    workerID: {
        type: String,
        unique: true,
        required: true,
        index: true,
    },
    wardNumber: {
        type: String,
        default: '1',
        trim: true,
    },
    assignedWards: [{
        type: String,
        trim: true,
    }],
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active',
    },
    dailyCheckInTime: {
        type: String,
        default: null,
    },
    dailyCheckOutTime: {
        type: String,
        default: null,
    },
    totalCollectionsToday: {
        type: Number,
        default: 0,
    },
    isCheckedIn: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

module.exports = mongoose.model('Worker', workerSchema);
