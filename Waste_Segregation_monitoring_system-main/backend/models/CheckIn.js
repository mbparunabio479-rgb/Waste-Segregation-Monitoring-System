const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema({
    worker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Worker',
        required: true,
    },
    workerID: {
        type: String,
        required: true,
    },
    checkInTime: {
        type: Date,
        required: true,
        default: Date.now,
    },
    checkOutTime: {
        type: Date,
        default: null,
    },
    wardAssigned: {
        type: String,
        required: true,
    },
    totalCollections: {
        type: Number,
        default: 0,
    },
    date: {
        type: String,
        required: true,
    },
}, { timestamps: true });

checkInSchema.index({ workerID: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('CheckIn', checkInSchema);
