const mongoose = require('mongoose');

const investorMatchSchema = new mongoose.Schema({
    startup_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor', required: true },
    match_score: { type: Number, required: true },
    match_reasons: { type: [String], default: [] },
    compatibility: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

investorMatchSchema.index({ startup_id: 1, investor_id: 1 }, { unique: true });

module.exports = mongoose.model('InvestorMatch', investorMatchSchema);
