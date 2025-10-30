const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    userId: { type: String, index: true },
    action: { type: String, required: true },
    resource: { type: String },
    timestamp: { type: Date, default: Date.now },
    metadata: { type: Object, default: {} }
}, { timestamps: true, collection: 'audit_logs' });

module.exports = mongoose.model('AuditLog', schema);


