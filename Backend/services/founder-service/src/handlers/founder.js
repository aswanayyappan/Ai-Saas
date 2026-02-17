'use strict';

const { v4: uuidv4 } = require('uuid');
const { ROUTING_KEYS } = require('@strategux/shared/plugins/rabbitmq');

// Verify startup exists
async function getStartup(fastify, startupId) {
    const { Startup } = fastify.models;
    return await Startup.findById(startupId).lean();
}

// ─── Feature 7: Founder Capability Analyzer ─────────────

async function analyzeCapabilities(request, reply) {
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
        teamSize: startup.team_size,
        founderProfile: request.body.founder_profile || {},
        teamMembers: request.body.team_members || []
    };

    await this.rabbit.publishToQueue(ROUTING_KEYS.ANALYSIS, {
        jobId,
        userId,
        priority: tier === 'premium' ? 8 : 1,
        type: 'founder_capability',
        payload,
        streamKey: `sse:stream:${jobId}`,
        createdAt: new Date().toISOString()
    }, { correlationId: request.correlationId });

    const job = new AIJob({
        _id: jobId,
        user_id: userId,
        type: 'founder_capability',
        status: 'pending',
        payload
    });
    await job.save();

    return reply.status(202).send({
        jobId,
        message: 'Founder capability analysis queued',
        streamUrl: `/api/stream/${jobId}`
    });
}

async function getFounderScore(request, reply) {
    const { FounderScore } = this.models;
    const cacheKey = `cache:founder:score:${request.params.startupId}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return reply.send({ score: cached, source: 'cache' });

    const score = await FounderScore.findOne({ startup_id: request.params.startupId })
        .sort({ created_at: -1 })
        .lean();

    if (!score) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'No founder score found' });
    }

    await this.cache.set(cacheKey, score, 1800);
    return reply.send({ score, source: 'database' });
}

async function getScoreHistory(request, reply) {
    const { FounderScore } = this.models;
    const scores = await FounderScore.find({ startup_id: request.params.startupId })
        .sort({ created_at: -1 })
        .limit(10)
        .lean();

    return reply.send({ scores });
}

module.exports = {
    analyzeCapabilities,
    getFounderScore,
    getScoreHistory
};
