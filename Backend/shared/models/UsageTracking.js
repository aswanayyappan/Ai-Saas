const mongoose = require('mongoose');

const usageTrackingSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    feature: { type: String, required: true },
    used_at: { type: Date, default: Date.now }
});

usageTrackingSchema.index({ user_id: 1, feature: 1, used_at: -1 });

module.exports = mongoose.model('UsageTracking', usageTrackingSchema);
