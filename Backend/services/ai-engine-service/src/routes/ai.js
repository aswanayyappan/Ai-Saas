'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * Direct AI API routes — job management endpoints
 */
async function aiRoutes(fastify) {

    // GET /api/ai/jobs — List current user's AI jobs
    fastify.get('/jobs', {
        schema: {
            querystring: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['pending', 'processing', 'done', 'failed'] },
                    type: { type: 'string' },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
                    offset: { type: 'integer', minimum: 0, default: 0 }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: async (request, reply) => {
            const { status, type, limit = 20, offset = 0 } = request.query;
            const { userId, role } = request.user;
            const { AIJob } = fastify.models;

            const query = {};

            // Admin can see all, users see only their own
            if (role !== 'admin') {
                query.user_id = userId;
            }

            if (status) {
                query.status = status;
            }

            if (type) {
                query.type = type;
            }

            const [jobs, total] = await Promise.all([
                AIJob.find(query, { payload: 0, result: 0 })
                    .sort({ created_at: -1 })
                    .skip(offset)
                    .limit(limit)
                    .lean(),
                AIJob.countDocuments(query)
            ]);

            return reply.send({
                jobs,
                total,
                limit,
                offset
            });
        }
    });

    // GET /api/ai/jobs/:jobId — Get specific job with result
    fastify.get('/jobs/:jobId', {
        schema: {
            params: {
                type: 'object',
                properties: { jobId: { type: 'string' } },
                required: ['jobId']
            }
        },
        preHandler: [fastify.authenticate],
        handler: async (request, reply) => {
            const { AIJob } = fastify.models;
            const job = await AIJob.findById(request.params.jobId).lean();

            if (!job) {
                return reply.status(404).send({ error: 'NotFoundError', message: 'Job not found' });
            }

            if (job.user_id.toString() !== request.user.userId && request.user.role !== 'admin') {
                return reply.status(403).send({ error: 'Forbidden', message: 'Not your job' });
            }

            return reply.send({ job });
        }
    });

    // POST /api/ai/retry/:jobId — Retry a failed job
    fastify.post('/retry/:jobId', {
        schema: {
            params: {
                type: 'object',
                properties: { jobId: { type: 'string' } },
                required: ['jobId']
            }
        },
        preHandler: [fastify.authenticate],
        handler: async (request, reply) => {
            const { AIJob } = fastify.models;
            const job = await AIJob.findById(request.params.jobId).lean();

            if (!job) {
                return reply.status(404).send({ error: 'NotFoundError', message: 'Job not found' });
            }

            if (job.user_id.toString() !== request.user.userId && request.user.role !== 'admin') {
                return reply.status(403).send({ error: 'Forbidden', message: 'Not your job' });
            }

            if (job.status !== 'failed') {
                return reply.status(400).send({ error: 'BadRequest', message: 'Only failed jobs can be retried' });
            }

            // Reset job status
            await AIJob.findByIdAndUpdate(job.id, {
                status: 'pending',
                error: null,
                result: null,
                started_at: null,
                completed_at: null
            });

            // Determine the correct queue
            const { ROUTING_KEYS } = require('@strategux/shared/plugins/rabbitmq');
            const isInvestorType = ['investor_match', 'why_invest', 'startup_valuation'].includes(job.type);
            const routingKey = isInvestorType ? ROUTING_KEYS.INVESTOR : ROUTING_KEYS.ANALYSIS;

            const streamKey = `sse:stream:${job._id}`;

            // Re-publish to queue
            await fastify.rabbit.publishToQueue(routingKey, {
                jobId: job._id,
                userId: job.user_id,
                priority: request.user.tier === 'premium' ? 8 : 1,
                type: job.type,
                payload: job.payload,
                streamKey,
                createdAt: new Date().toISOString()
            }, { correlationId: request.correlationId });

            return reply.send({
                jobId: job._id,
                message: 'Job requeued for retry',
                streamUrl: `/api/stream/${job._id}`
            });
        }
    });
}

module.exports = aiRoutes;
