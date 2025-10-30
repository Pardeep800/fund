const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    mobile: { type: String },
    email: { type: String },
    otp: { type: String, required: true },
    purpose: { type: String, required: true },
    verified: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true }
}, { timestamps: true, index: { expiresAt: 1 } });

module.exports = mongoose.model('Otp', schema);


