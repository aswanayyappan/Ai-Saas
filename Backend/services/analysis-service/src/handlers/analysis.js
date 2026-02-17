'use strict';

const { v4: uuidv4 } = require('uuid');
const { ROUTING_KEYS } = require('@strategux/shared/plugins/rabbitmq');

// Helper to verify startup exists and get its data
async function getStartup(fastify, startupId) {
    const { Startup } = fastify.models;
    return await Startup.findById(startupId).lean();
}

// Helper to get latest AI job result
async function getLatestJob(fastify, startupId, type) {
    const { AIJob } = fastify.models;
    return await AIJob.findOne({ 
        'payload.startupId': startupId, 
        type, 
        status: 'done' 
    })
    .sort({ completed_at: -1 })
    .lean();
}

// Helper to publish analysis job
async function publishAnalysisJob(fastify, request, type, payload) {
    const { userId, tier } = request.user;
    const { AIJob } = fastify.models;
    const jobId = uuidv4();

    await fastify.rabbit.publishToQueue(ROUTING_KEYS.ANALYSIS, {
        jobId,
        userId,
        priority: tier === 'premium' ? 8 : 1,
        type,
        payload,
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type,
        status: 'pending',
        payload
    });
    await job.save();

    return jobId;
}

// ─── Financial Health Analyzer (Feature 4) ──────────────

async function analyzeFinancialHealth(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const jobId = await publishAnalysisJob(this, request, 'financial_health', {
        startupId: startup._id,
        financialData: startup.financial_data,
        industry: startup.industry,
        stage: startup.stage,
        valuation: startup.valuation,
        fundingRaised: startup.funding_raised,
        additionalData: request.body.additional_data || {}
    });

    return reply.status(202).send({
        jobId,
        message: 'Financial health analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getFinancialReport(request, reply) {
    const cacheKey = `cache:analysis:financial:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ report: cached, source: 'cache' });

    const job = await getLatestJob(this, request.params.startupId, 'financial_health');
    if (!job) return reply.status(404).send({ error: 'NotFoundError', message: 'No financial analysis found' });

    // Cache for 30 min
    await this.cache.set(cacheKey, job.result, 1800);
    return reply.send({ report: job.result, source: 'database' });
}

// ─── Competitor Analysis AI (Feature 5) ─────────────────

async function analyzeCompetitors(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const jobId = await publishAnalysisJob(this, request, 'competitor_analysis', {
        startupId: startup._id,
        name: startup.name,
        description: startup.description,
        industry: startup.industry,
        competitors: request.body.competitors || [],
        focusAreas: request.body.focus_areas || []
    });

    return reply.status(202).send({
        jobId,
        message: 'Competitor analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getCompetitorReport(request, reply) {
    const cacheKey = `cache:analysis:competitor:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ report: cached, source: 'cache' });

    const job = await getLatestJob(this, request.params.startupId, 'competitor_analysis');
    if (!job) return reply.status(404).send({ error: 'NotFoundError', message: 'No competitor analysis found' });

    await this.cache.set(cacheKey, job.result, 3600);
    return reply.send({ report: job.result, source: 'database' });
}

// ─── Growth Strategy Recommender (Feature 6) ────────────

async function analyzeGrowthStrategy(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const jobId = await publishAnalysisJob(this, request, 'growth_strategy', {
        startupId: startup._id,
        name: startup.name,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage,
        teamSize: startup.team_size,
        currentMetrics: request.body.current_metrics || {},
        goals: request.body.goals || {},
        constraints: request.body.constraints || {}
    });

    return reply.status(202).send({
        jobId,
        message: 'Growth strategy analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getGrowthReport(request, reply) {
    const cacheKey = `cache:analysis:growth:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ report: cached, source: 'cache' });

    const job = await getLatestJob(this, request.params.startupId, 'growth_strategy');
    if (!job) return reply.status(404).send({ error: 'NotFoundError', message: 'No growth strategy report found' });

    await this.cache.set(cacheKey, job.result, 3600);
    return reply.send({ report: job.result, source: 'database' });
}

// ─── Premium: M&A Engine ────────────────────────────────

async function analyzeMnA(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const jobId = await publishAnalysisJob(this, request, 'mna_analysis', {
        startupId: startup._id,
        name: startup.name,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage,
        valuation: startup.valuation,
        targetCompanies: request.body.target_companies || [],
        dealType: request.body.deal_type || 'acquisition'
    });

    return reply.status(202).send({
        jobId,
        message: 'M&A analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getMnAReport(request, reply) {
    const cacheKey = `cache:analysis:mna:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ report: cached, source: 'cache' });

    const job = await getLatestJob(this, request.params.startupId, 'mna_analysis');
    if (!job) return reply.status(404).send({ error: 'NotFoundError', message: 'No M&A analysis found' });

    await this.cache.set(cacheKey, job.result, 3600);
    return reply.send({ report: job.result, source: 'database' });
}

// ─── Premium: Industry Trend Early Warning ──────────────

async function analyzeTrends(request, reply) {
    const startup = await getStartup(this, request.params.startupId);
    if (!startup) return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });

    const jobId = await publishAnalysisJob(this, request, 'industry_trends', {
        startupId: startup._id,
        name: startup.name,
        industry: startup.industry,
        stage: startup.stage,
        marketData: startup.market_data || {}
    });

    return reply.status(202).send({
        jobId,
        message: 'Industry trends analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getTrendsReport(request, reply) {
    const cacheKey = `cache:analysis:trends:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ report: cached, source: 'cache' });

    const job = await getLatestJob(this, request.params.startupId, 'industry_trends');
    if (!job) return reply.status(404).send({ error: 'NotFoundError', message: 'No trends analysis found' });

    await this.cache.set(cacheKey, job.result, 3600);
    return reply.send({ report: job.result, source: 'database' });
}

async function getAllAnalyses(request, reply) {
    const { AIJob } = this.models;
    const startupId = request.params.startupId;
    return await AIJob.find({ 'payload.startupId': startupId })
        .sort({ created_at: -1 })
        .lean();
}

module.exports = {
    analyzeFinancialHealth,
    getFinancialReport,
    analyzeCompetitors,
    getCompetitorReport,
    analyzeGrowthStrategy,
    getGrowthReport,
    getAllAnalyses,
    analyzeMnA,
    getMnAReport,
    analyzeTrends,
    getTrendsReport
};
