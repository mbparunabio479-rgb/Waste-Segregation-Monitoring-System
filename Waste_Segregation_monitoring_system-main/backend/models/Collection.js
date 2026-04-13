const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
    citizen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Citizen',
        required: true,
    },
    citizenID: {
        type: String,
        required: true,
    },
    worker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Worker',
        required: true,
    },
    workerID: {
        type: String,
        required: true,
    },
    wardNumber: {
        type: String,
        required: true,
    },

    // ── Simulation Type ──
    simulationType: {
        type: String,
        enum: ['manual', 'image_based', 'sensor_based'],
        default: 'manual',
    },

    // ── YOLO Classification Data (for image-based) ──
    yoloClassification: {
        classifiedItems: [{
            type: { type: String },
            confidence: { type: Number },
            weight_kg: { type: Number },
            quantity: { type: Number },
            details: { type: String }
        }],
        primaryWasteType: { type: String },
        wasteComposition: {
            organic: { type: Number },
            recyclable: { type: Number },
            hazardous: { type: Number },
            other: { type: Number }
        },
        estimatedTotalWeight: { type: Number },
        qualityAssessment: { type: String },
        yoloAccuracy: { type: Number },
        recommendations: [String],
    },

    // ── Waste Input ──
    wetInitialWeight: {
        type: Number,
        required: true,
        min: 0,
    },
    dryInitialWeight: {
        type: Number,
        required: true,
        min: 0,
    },
    plasticInitialWeight: {
        type: Number,
        required: true,
        min: 0,
    },

    // ── Final Weights (After Segregation) ──
    wetFinalWeight: {
        type: Number,
        default: 0,
    },
    dryFinalWeight: {
        type: Number,
        default: 0,
    },
    plasticFinalWeight: {
        type: Number,
        default: 0,
    },

    // ── Weight Increases ──
    wetIncrease: {
        type: Number,
        default: 0,
    },
    dryIncrease: {
        type: Number,
        default: 0,
    },
    plasticIncrease: {
        type: Number,
        default: 0,
    },

    // ── Simulation Results ──
    yoloDetection: {
        wetDetected: { type: Number, default: 0 },
        dryDetected: { type: Number, default: 0 },
        plasticDetected: { type: Number, default: 0 },
        contaminants: { type: Number, default: 0 },
    },
    sensorFusion: {
        moistureLevel: { type: Number, default: 0 },
        weightIncrease: {
            wet: { type: Number, default: 0 },
            dry: { type: Number, default: 0 },
            plastic: { type: Number, default: 0 },
        },
    },

    // ── ML Model Metrics ──
    mlModelMetrics: {
        confidence: { type: Number, default: 0.8 },
        qualityScore: { type: Number, default: 80 },
        binAccuracy: {
            wet: { type: Number, default: 0 },
            dry: { type: Number, default: 0 },
            plastic: { type: Number, default: 0 },
        },
        violations: [String],
        recommendations: [String],
    },

    totalWeight: {
        type: Number,
        default: 0,
    },
    segregationPercentage: {
        type: Number,
        default: 0,
    },
    correctCategoryWeight: {
        type: Number,
        default: 0,
    },
    rewardPoints: {
        type: Number,
        default: 0,
    },
    violationFlag: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'flagged'],
        default: 'completed',
    },
}, { timestamps: true });

collectionSchema.index({ citizenID: 1 });
collectionSchema.index({ workerID: 1 });
collectionSchema.index({ wardNumber: 1 });
collectionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Collection', collectionSchema);
