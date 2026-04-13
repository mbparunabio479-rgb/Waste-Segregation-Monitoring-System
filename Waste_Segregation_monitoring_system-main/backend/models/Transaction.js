const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        citizen: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Citizen',
            required: true,
        },
        citizenID: {
            type: String,
            required: true,
            index: true,
        },
        transactionID: {
            type: String,
            unique: true,
            required: true,
            index: true,
        },
        pointsRedeemed: {
            type: Number,
            required: true,
            min: 1,
        },
        rupeeAmount: {
            type: Number,
            required: true,
        },
        upiID: {
            type: String,
            required: true,
            match: /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/,
        },
        status: {
            type: String,
            enum: ['successful', 'failed', 'pending'],
            default: 'pending',
        },
        timestamp: {
            type: Date,
            default: Date.now,
            index: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
