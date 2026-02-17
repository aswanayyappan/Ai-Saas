const mongoose = require('mongoose');

const aiJobSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    status: { type: String, enum: ['pending', 'processing', 'done', 'failed'], default: 'pending' },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    result: mongoose.Schema.Types.Mixed,
    error: String,
    started_at: Date,
    completed_at: Date
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

module.exports = mongoose.model('AIJob', aiJobSchema);
