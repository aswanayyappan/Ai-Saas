const mongoose = require('mongoose');

const founderScoreSchema = new mongoose.Schema({
    startup_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    overall_score: Number,
    skill_gaps: { type: [mongoose.Schema.Types.Mixed], default: [] },
    team_score: Number,
    hiring_recs: { type: [mongoose.Schema.Types.Mixed], default: [] },
    strengths: { type: [mongoose.Schema.Types.Mixed], default: [] },
    weaknesses: { type: [mongoose.Schema.Types.Mixed], default: [] },
    analysis_text: String
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

module.exports = mongoose.model('FounderScore', founderScoreSchema);
