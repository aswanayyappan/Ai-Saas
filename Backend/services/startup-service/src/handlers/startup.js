'use strict';

const { v4: uuidv4 } = require('uuid');
const startupService = require('../services/startup');
const { ROUTING_KEYS } = require('@strategux/shared/plugins/rabbitmq');

// ─── Startup Profile CRUD (Feature 1) ──────────────────

async function create(request, reply) {
    const { userId, role } = request.user;

    if (role !== 'founder' && role !== 'admin') {
        return reply.status(403).send({ error: 'Forbidden', message: 'Only founders can create startups' });
    }

    const startup = await startupService.create(this, {
        ...request.body,
        founder_id: userId
    });

    return reply.status(201).send({ startup });
}

async function list(request, reply) {
    const { userId, role } = request.user;
    const { page = 1, limit = 20, industry, stage } = request.query;
    const offset = (page - 1) * limit;

    let result;
    if (role === 'admin') {
        result = await startupService.listAll(this, { offset, limit, industry, stage });
    } else if (role === 'founder') {
        result = await startupService.listByFounder(this, userId, { offset, limit });
    } else {
        // Investors can see all startups (read-only)
        result = await startupService.listAll(this, { offset, limit, industry, stage });
    }

    return reply.send(result);
}

async function getById(request, reply) {
    const startup = await startupService.findById(this, request.params.id);
    if (!startup) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }
    return reply.send({ startup });
}

async function update(request, reply) {
    const { userId, role } = request.user;
    const existing = await startupService.findById(this, request.params.id);

    if (!existing) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }

    if (existing.founder_id.toString() !== userId && role !== 'admin') {
        return reply.status(403).send({ error: 'Forbidden', message: 'Not your startup' });
    }

    const startup = await startupService.update(this, request.params.id, request.body);
    return reply.send({ startup });
}

async function remove(request, reply) {
    const { userId, role } = request.user;
    const existing = await startupService.findById(this, request.params.id);

    if (!existing) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }

    if (existing.founder_id.toString() !== userId && role !== 'admin') {
        return reply.status(403).send({ error: 'Forbidden', message: 'Not your startup' });
    }

    await startupService.remove(this, request.params.id);
    return reply.send({ message: 'Startup deleted successfully' });
}

// ─── Business Plan Analyzer (Feature 2) ────────────────

async function analyzePlan(request, reply) {
    const { AIJob, UsageTracking } = this.models;
    const { userId, tier } = request.user;
    const startupId = request.params.id;

    const startup = await startupService.findById(this, startupId);
    if (!startup) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }

    // Check usage limits for free tier
    if (request.permissionResult && typeof request.permissionResult === 'object' && request.permissionResult.limit) {
        const used = await startupService.getFeatureUsageCount(this, userId, 'business_plan_analysis');
        if (used >= request.permissionResult.limit) {
            return reply.status(429).send({
                error: 'RateLimitError',
                message: `Monthly limit reached (${request.permissionResult.limit}/${request.permissionResult.period})`
            });
        }
    }

    const jobId = uuidv4();

    // Publish AI job to RabbitMQ
    await this.rabbit.publishToQueue(ROUTING_KEYS.ANALYSIS, {
        jobId,
        userId,
        priority: tier === 'premium' ? 8 : 1,
        type: 'business_plan_analysis',
        payload: {
            startupId,
            businessPlan: startup.business_plan,
            industry: startup.industry,
            stage: startup.stage,
            financialData: startup.financial_data,
            additionalContext: request.body.additional_context || ''
        },
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    // Create AI job record
    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type: 'business_plan_analysis',
        status: 'pending',
        payload: { startupId }
    });
    await job.save();

    // Track usage
    const usage = new UsageTracking({
        user_id: userId,
        feature: 'business_plan_analysis'
    });
    await usage.save();

    return reply.status(202).send({
        jobId,
        message: 'Business plan analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

// ─── Market Intelligence Dashboard (Feature 3) ─────────

async function getMarketIntel(request, reply) {
    const startupId = request.params.id;
    const startup = await startupService.findById(this, startupId);

    if (!startup) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }

    // Try cache first (6hr TTL)
    const cacheKey = `cache:market_data:${startup.industry}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
        return reply.send({ market_data: cached, source: 'cache' });
    }

    // Return stored market data
    return reply.send({
        market_data: startup.market_data || {},
        source: 'database'
    });
}

async function refreshMarketIntel(request, reply) {
    const { AIJob } = this.models;
    const { userId, tier } = request.user;
    const startupId = request.params.id;

    const startup = await startupService.findById(this, startupId);
    if (!startup) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Startup not found' });
    }

    const jobId = uuidv4();

    await this.rabbit.publishToQueue(ROUTING_KEYS.ANALYSIS, {
        jobId,
        userId,
        priority: tier === 'premium' ? 8 : 1,
        type: 'market_intelligence',
        payload: {
            startupId,
            industry: startup.industry,
            stage: startup.stage,
            name: startup.name,
            description: startup.description
        },
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type: 'market_intelligence',
        status: 'pending',
        payload: { startupId }
    });
    await job.save();

    return reply.status(202).send({
        jobId,
        message: 'Market intelligence analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

module.exports = {
    create,
    list,
    getById,
    update,
    remove,
    analyzePlan,
    getMarketIntel,
    refreshMarketIntel
};
