const mongoose = require('mongoose');

const portfolioEntrySchema = new mongoose.Schema({
    investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Investor', required: true },
    startup_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    invested_amount: { type: Number, required: true },
    equity_percentage: Number,
    entry_date: { type: Date, default: Date.now },
    current_valuation: Number,
    roi_percentage: Number,
    status: { type: String, enum: ['active', 'exited', 'written_off'], default: 'active' },
    notes: String,
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

portfolioEntrySchema.index({ investor_id: 1, startup_id: 1 }, { unique: true });

module.exports = mongoose.model('PortfolioEntry', portfolioEntrySchema);
