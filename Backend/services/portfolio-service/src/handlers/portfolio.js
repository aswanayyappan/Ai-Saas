'use strict';

// Verify investor profile exists
async function getInvestor(fastify, userId) {
    const { Investor } = fastify.models;
    return await Investor.findOne({ user_id: userId }).lean();
}

// ─── Portfolio CRUD ─────────────────────────────────────

async function addEntry(request, reply) {
    const { PortfolioEntry } = this.models;
    const investor = await getInvestor(this, request.user.userId);
    if (!investor) return reply.status(404).send({ error: 'NotFoundError', message: 'Create an investor profile first' });

    const { startup_id, invested_amount, equity_percentage, notes } = request.body;

    const entry = new PortfolioEntry({
        investor_id: investor._id,
        startup_id,
        invested_amount,
        equity_percentage,
        current_valuation: invested_amount,
        roi_percentage: 0,
        notes
    });

    const saved = await entry.save();

    // Publish event for real-time dashboard
    await this.rabbit.publishEvent({
        type: 'portfolio.entry.added',
        investorId: investor._id,
        userId: request.user.userId,
        data: saved,
        timestamp: new Date().toISOString()
    });

    return reply.status(201).send({ entry: saved.toObject() });
}

async function getEntries(request, reply) {
    const { PortfolioEntry } = this.models;
    const investor = await getInvestor(this, request.user.userId);
    if (!investor) return reply.status(404).send({ error: 'NotFoundError', message: 'No investor profile found' });

    const query = { investor_id: investor._id };
    if (request.query.status) {
        query.status = request.query.status;
    }

    const entries = await PortfolioEntry.find(query)
        .populate('startup_id')
        .sort({ created_at: -1 })
        .lean();

    return reply.send({ entries });
}

async function updateEntry(request, reply) {
    const { PortfolioEntry } = this.models;
    const investor = await getInvestor(this, request.user.userId);
    if (!investor) return reply.status(404).send({ error: 'NotFoundError', message: 'No investor profile found' });

    const updates = request.body;
    
    // Auto-calculate ROI if current_valuation is updated
    if (updates.current_valuation && updates.invested_amount) {
        updates.roi_percentage = (((updates.current_valuation - updates.invested_amount) / updates.invested_amount) * 100).toFixed(2);
    }

    const entry = await PortfolioEntry.findOneAndUpdate(
        { _id: request.params.entryId, investor_id: investor._id },
        { $set: updates },
        { new: true }
    ).lean();

    if (!entry) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Portfolio entry not found' });
    }

    // Broadcast update
    await this.rabbit.publishEvent({
        type: 'portfolio.entry.updated',
        investorId: investor._id,
        userId: request.user.userId,
        data: entry,
        timestamp: new Date().toISOString()
    });

    return reply.send({ entry });
}

async function deleteEntry(request, reply) {
    const { PortfolioEntry } = this.models;
    const investor = await getInvestor(this, request.user.userId);
    if (!investor) return reply.status(404).send({ error: 'NotFoundError', message: 'No investor profile found' });

    const entry = await PortfolioEntry.findOneAndDelete({ _id: request.params.entryId, investor_id: investor._id }).lean();

    if (!entry) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Portfolio entry not found' });
    }

    return reply.send({ message: 'Entry removed', id: entry._id });
}

// ─── Dashboard ──────────────────────────────────────────

async function getDashboard(request, reply) {
    const { PortfolioEntry, Startup } = this.models;
    const investor = await getInvestor(this, request.user.userId);
    if (!investor) return reply.status(404).send({ error: 'NotFoundError', message: 'No investor profile found' });

    const cacheKey = `cache:portfolio:dashboard:${investor._id}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ dashboard: cached, source: 'cache' });

    // Aggregate portfolio stats
    const stats = await PortfolioEntry.aggregate([
        { $match: { investor_id: investor._id } },
        {
            $group: {
                _id: null,
                total_investments: { $sum: 1 },
                active_investments: {
                    $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] }
                },
                total_invested: { $sum: "$invested_amount" },
                total_current_value: { $sum: "$current_valuation" },
                avg_roi: { $avg: "$roi_percentage" },
                best_roi: { $max: "$roi_percentage" },
                worst_roi: { $min: "$roi_percentage" }
            }
        }
    ]);

    // Top performers
    const topPerformers = await PortfolioEntry.find({ investor_id: investor._id, status: 'active' })
        .populate('startup_id')
        .sort({ roi_percentage: -1 })
        .limit(5)
        .lean();

    // By industry breakdown
    const byIndustry = await PortfolioEntry.aggregate([
        { $match: { investor_id: investor._id } },
        {
            $lookup: {
                from: 'startups',
                localField: 'startup_id',
                foreignField: '_id',
                as: 'startup'
            }
        },
        { $unwind: '$startup' },
        {
            $group: {
                _id: '$startup.industry',
                count: { $sum: 1 },
                total_invested: { $sum: '$invested_amount' }
            }
        },
        { $project: { industry: '$_id', count: 1, total_invested: 1, _id: 0 } }
    ]);

    const dashboard = {
        summary: stats[0] || {
            total_investments: 0,
            active_investments: 0,
            total_invested: 0,
            total_current_value: 0,
            avg_roi: 0,
            best_roi: 0,
            worst_roi: 0
        },
        topPerformers,
        byIndustry
    };

    await this.cache.set(cacheKey, dashboard, 300); // 5 min cache
    return reply.send({ dashboard, source: 'database' });
}

// ─── Compare Startups ───────────────────────────────────

async function compareStartups(request, reply) {
    const { Startup, AIJob, InvestorMatch } = this.models;
    const { startup_ids } = request.body;

    const startups = await Startup.find({ _id: { $in: startup_ids } }).lean();

    const comparison = await Promise.all(startups.map(async (s) => {
        const [completed_analyses, top_match] = await Promise.all([
            AIJob.countDocuments({ 'payload.startupId': s._id.toString(), status: 'done' }),
            InvestorMatch.findOne({ startup_id: s._id }).sort({ match_score: -1 }).lean()
        ]);

        return {
            ...s,
            completed_analyses,
            top_match_score: top_match ? top_match.match_score : null
        };
    }));

    return reply.send({ comparison });
}

module.exports = {
    addEntry,
    getEntries,
    updateEntry,
    deleteEntry,
    getDashboard,
    compareStartups
};
