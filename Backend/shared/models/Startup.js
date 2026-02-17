const mongoose = require('mongoose');

const startupSchema = new mongoose.Schema({
    founder_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: String,
    industry: String,
    stage: { type: String, enum: ['idea', 'mvp', 'seed', 'series_a', 'series_b', 'growth', 'ipo'] },
    valuation: Number,
    funding_raised: { type: Number, default: 0 },
    team_size: { type: Number, default: 1 },
    website: String,
    pitch_deck_url: String,
    business_plan: String,
    financial_data: { type: mongoose.Schema.Types.Mixed, default: {} },
    market_data: { type: mongoose.Schema.Types.Mixed, default: {} },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Startup', startupSchema);
