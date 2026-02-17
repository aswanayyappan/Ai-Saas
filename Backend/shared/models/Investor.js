const mongoose = require('mongoose');

const investorSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    risk_profile: { type: String, enum: ['conservative', 'moderate', 'aggressive', 'very_aggressive'] },
    industries: [String],
    capital_min: Number,
    capital_max: Number,
    investment_thesis: String,
    portfolio_size: { type: Number, default: 0 },
    preferred_stages: [String],
    location: String,
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Investor', investorSchema);
