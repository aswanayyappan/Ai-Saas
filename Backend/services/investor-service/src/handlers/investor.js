'use strict';

const { v4: uuidv4 } = require('uuid');
const { Worker } = require('worker_threads');
const path = require('path');
const { ROUTING_KEYS } = require('@strategux/shared/plugins/rabbitmq');

// Verify startup exists
async function getStartup(fastify, startupId) {
    const { Startup } = fastify.models;
    return await Startup.findById(startupId).lean();
}

// ─── Investor Profile CRUD ──────────────────────────────

async function createProfile(request, reply) {
    const { userId } = request.user;
    const { Investor } = this.models;

    // Check if profile already exists
    const existing = await Investor.findOne({ user_id: userId });
    if (existing) {
        return reply.status(409).send({ error: 'Conflict', message: 'Investor profile already exists' });
    }

    const profileData = {
        user_id: userId,
        risk_profile: request.body.risk_profile,
        industries: request.body.industries || [],
        capital_min: request.body.capital_min,
        capital_max: request.body.capital_max,
        investment_thesis: request.body.investment_thesis,
        preferred_stages: request.body.preferred_stages || [],
        location: request.body.location
    };

    const investor = new Investor(profileData);
    const saved = await investor.save();

    return reply.status(201).send({ investor: saved.toObject() });
}

async function getProfile(request, reply) {
    const { Investor } = this.models;
    const investor = await Investor.findOne({ user_id: request.user.userId }).lean();
    if (!investor) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Investor profile not found' });
    }
    return reply.send({ investor });
}

async function updateProfile(request, reply) {
    const { userId } = request.user;
    const { Investor } = this.models;

    const investor = await Investor.findOneAndUpdate(
        { user_id: userId },
        { $set: request.body },
        { new: true }
    ).lean();

    if (!investor) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Investor profile not found' });
    }

    return reply.send({ investor });
}

// ─── Feature 8: Investor Matching AI ────────────────────

async function matchInvestors(request, reply) {
    const { Startup, Investor, InvestorMatch } = this.models;
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    // Get all investor profiles for rule-based matching
    const investors = await Investor.find({}).lean();

    const matches = [];
    for (const investor of investors) {
        let score = 0;
        const reasons = [];

        // Industry match
        if (investor.industries && investor.industries.includes(startup.industry)) {
            score += 30;
            reasons.push({ factor: 'Industry alignment', weight: 30 });
        }

        // Stage match
        if (investor.preferred_stages && investor.preferred_stages.includes(startup.stage)) {
            score += 25;
            reasons.push({ factor: 'Stage preference match', weight: 25 });
        }

        // Capital range match
        if (startup.valuation && investor.capital_min && investor.capital_max) {
            const ticketSize = parseFloat(startup.valuation) * 0.1; // Assume ~10% equity
            if (ticketSize >= parseFloat(investor.capital_min) && ticketSize <= parseFloat(investor.capital_max)) {
                score += 25;
                reasons.push({ factor: 'Capital range fit', weight: 25 });
            }
        }

        // Risk profile alignment
        const stageRisk = { idea: 'very_aggressive', mvp: 'aggressive', seed: 'aggressive', series_a: 'moderate', series_b: 'moderate', growth: 'conservative', ipo: 'conservative' };
        if (stageRisk[startup.stage] === investor.risk_profile) {
            score += 20;
            reasons.push({ factor: 'Risk profile alignment', weight: 20 });
        }

        if (score >= 25) {
            matches.push({
                investor_id: investor._id,
                score: Math.min(score, 100),
                reasons,
                compatibility: {
                    industry: investor.industries?.includes(startup.industry) || false,
                    stage: investor.preferred_stages?.includes(startup.stage) || false,
                    risk: stageRisk[startup.stage] === investor.risk_profile
                }
            });
        }
    }

    // Sort by score descending
    matches.sort((a, b) => b.score - a.score);

    const topMatches = matches.slice(0, 20);

    // Upsert matches into DB
    for (const match of topMatches) {
        await InvestorMatch.findOneAndUpdate(
            { startup_id: startup._id, investor_id: match.investor_id },
            {
                $set: {
                    match_score: match.score,
                    match_reasons: match.reasons,
                    compatibility: match.compatibility
                }
            },
            { upsert: true, new: true }
        );
    }

    return reply.send({
        matches: topMatches,
        total: matches.length,
        startupId: startup._id
    });
}

async function getMatches(request, reply) {
    const { InvestorMatch } = this.models;
    const cacheKey = `cache:investor:matches:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ matches: cached, source: 'cache' });

    const matches = await InvestorMatch.find({ startup_id: request.params.startupId })
        .populate({
            path: 'investor_id',
            populate: { path: 'user_id', select: 'full_name email' }
        })
        .sort({ match_score: -1 })
        .limit(20)
        .lean();

    await this.cache.set(cacheKey, matches, 1800);
    return reply.send({ matches, source: 'database' });
}

// ─── Feature 9: "Why Invest?" Auto-Generator ────────────

async function generateWhyInvest(request, reply) {
    const { AIJob } = this.models;
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const { userId, tier } = request.user;
    const jobId = uuidv4();

    const payload = {
        startupId: startup._id,
        name: startup.name,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage,
        valuation: startup.valuation,
        fundingRaised: startup.funding_raised,
        metrics: startup.financial_data || {}
    };

    await this.rabbit.publishToQueue(ROUTING_KEYS.INVESTOR, {
        jobId,
        userId,
        priority: tier === 'premium' ? 8 : 1,
        type: 'why_invest',
        payload,
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type: 'why_invest',
        status: 'pending',
        payload
    });
    await job.save();

    return reply.status(202).send({
        jobId,
        message: '"Why Invest?" document generation queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getWhyInvest(request, reply) {
    const { WhyInvestDoc } = this.models;
    const document = await WhyInvestDoc.findOne({ startup_id: request.params.startupId })
        .sort({ generated_at: -1 })
        .lean();

    if (!document) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'No "Why Invest?" document found' });
    }

    return reply.send({ document });
}

// ─── Feature 10: ROI Scenario Simulator ─────────────────

async function simulateROI(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const { investment_amount, equity_percentage, time_horizon_years = 5, scenarios = 1000 } = request.body;

    // Run Monte Carlo simulation in a worker thread
    const workerPath = path.resolve(__dirname, '../workers/roi-simulator.js');

    const result = await new Promise((resolve, reject) => {
        const worker = new Worker(workerPath, {
            workerData: {
                investmentAmount: investment_amount || 100000,
                equityPercentage: equity_percentage || 10,
                currentValuation: parseFloat(startup.valuation) || 1000000,
                industry: startup.industry,
                stage: startup.stage,
                timeHorizonYears: time_horizon_years,
                numScenarios: scenarios
            }
        });

        worker.on('message', resolve);
        worker.on('error', reject);
        worker.on('exit', (code) => {
            if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
        });
    });

    return reply.send({
        simulation: result,
        startup: { id: startup._id, name: startup.name, valuation: startup.valuation }
    });
}

// ─── Premium: Startup Valuation AI ──────────────────────

async function estimateValuation(request, reply) {
    const { AIJob } = this.models;
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const { userId, tier } = request.user;
    const jobId = uuidv4();

    const payload = {
        startupId: startup._id,
        name: startup.name,
        industry: startup.industry,
        stage: startup.stage,
        valuation: startup.valuation,
        revenue: startup.revenue_data || {},
        financialData: startup.financial_data || {},
        marketSize: startup.market_size
    };

    await this.rabbit.publishToQueue(ROUTING_KEYS.INVESTOR, {
        jobId,
        userId,
        priority: 8, // always high priority for premium
        type: 'startup_valuation',
        payload,
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type: 'startup_valuation',
        status: 'pending',
        payload
    });
    await job.save();

    return reply.status(202).send({
        jobId,
        message: 'Startup valuation analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getValuation(request, reply) {
    const { AIJob } = this.models;
    const job = await AIJob.findOne({
        'payload.startupId': request.params.startupId,
        type: 'startup_valuation',
        status: 'done'
    })
    .sort({ completed_at: -1 })
    .lean();

    if (!job) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'No valuation found' });
    }

    return reply.send({ valuation: job.result });
}

module.exports = {
    createProfile,
    getProfile,
    updateProfile,
    matchInvestors,
    getMatches,
    generateWhyInvest,
    getWhyInvest,
    simulateROI,
    estimateValuation,
    getValuation
};
