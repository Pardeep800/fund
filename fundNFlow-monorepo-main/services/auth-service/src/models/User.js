const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    businessName: { type: String },
    email: { type: String, unique: true },
    mobile: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    mobileVerified: { type: Boolean, default: false },
    pan: { type: String },
    gstin: { type: String },
    panVerified: { type: Boolean, default: false },
    gstVerified: { type: Boolean, default: false },
    status: { type: String, default: 'active' },
    lastLoginAt: { type: Date },
    loginCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', schema);


