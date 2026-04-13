const mongoose = require('mongoose');

const citizenSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    citizenID: {
        type: String,
        unique: true,
        required: true,
        index: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    address: {
        type: String,
        required: true,
        trim: true,
    },
    city: {
        type: String,
        required: true,
        trim: true,
    },
    wardNumber: {
        type: String,
        required: true,
        trim: true,
    },
    houseNumber: {
        type: String,
        required: true,
        trim: true,
    },
    complianceScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    totalPoints: {
        type: Number,
        default: 0,
    },
    totalCollections: {
        type: Number,
        default: 0,
    },
    violationCount: {
        type: Number,
        default: 0,
    },
    qrData: {
        type: String,
    },
    collectionHistory: [{
        collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection' },
        date: Date,
        segregationPct: Number,
        pointsEarned: Number,
    }],
}, { timestamps: true });

// Compound unique: one account per house per ward
citizenSchema.index({ wardNumber: 1, houseNumber: 1 }, { unique: true });

module.exports = mongoose.model('Citizen', citizenSchema);
