const mongoose = require('mongoose');

const whyInvestDocSchema = new mongoose.Schema({
    startup_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    points: { type: [mongoose.Schema.Types.Mixed], default: [] },
    summary: String,
    risk_factors: { type: [mongoose.Schema.Types.Mixed], default: [] },
    version: { type: Number, default: 1 }
}, { timestamps: { createdAt: 'generated_at', updatedAt: false } });

module.exports = mongoose.model('WhyInvestDoc', whyInvestDocSchema);
