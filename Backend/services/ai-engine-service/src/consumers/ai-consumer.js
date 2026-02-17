'use strict';

const { QUEUES } = require('@strategux/shared/plugins/rabbitmq');
const GroqService = require('../services/groq');
const { getPrompt } = require('../services/prompts');

/**
 * Start all RabbitMQ consumers for AI job processing
 */
async function startConsumers(fastify) {
    const groq = new GroqService(fastify.log);

    // ─── AI Analysis Queue Consumer ─────────────────────
    await fastify.rabbit.consume(QUEUES.AI_ANALYSIS, async (job, msg) => {
        await processJob(fastify, groq, job);
    });

    fastify.log.info(`Consuming from queue: ${QUEUES.AI_ANALYSIS}`);

    // ─── AI Investor Queue Consumer ─────────────────────
    await fastify.rabbit.consume(QUEUES.AI_INVESTOR, async (job, msg) => {
        await processJob(fastify, groq, job);
    });

    fastify.log.info(`Consuming from queue: ${QUEUES.AI_INVESTOR}`);
}

/**
 * Process a single AI job:
 * 1. Update job status to 'processing'
 * 2. Get prompt for the job type
 * 3. Stream tokens via Redis pub/sub for SSE
 * 4. Parse final result
 * 5. Update job status to 'done' or 'failed'
 */
async function processJob(fastify, groq, job) {
    const { jobId, type, payload, streamKey, userId } = job;
    const { AIJob } = fastify.models;
    const log = fastify.log.child({ jobId, type });

    log.info('Processing AI job');

    try {
        // Mark as processing
        await AIJob.findByIdAndUpdate(jobId, {
            status: 'processing',
            started_at: new Date()
        });

        // Publish status update to SSE stream
        await fastify.redis.publish(streamKey, JSON.stringify({
            event: 'status',
            data: { status: 'processing', jobId }
        }));

        // Get prompt messages
        const messages = getPrompt(type, payload);

        // Stream completion and collect full response
        let fullContent = '';
        let tokenCount = 0;

        for await (const chunk of groq.streamCompletion(messages, {
            temperature: 0.7,
            max_tokens: 4096
        })) {
            fullContent += chunk.token;
            tokenCount++;

            // Publish each token to Redis for SSE
            await fastify.redis.publish(streamKey, JSON.stringify({
                event: 'token',
                data: { token: chunk.token, index: tokenCount }
            }));
        }

        // Parse the result
        const result = groq.parseJsonResponse(fullContent);

        // Store result in DB
        await AIJob.findByIdAndUpdate(jobId, {
            status: 'done',
            result,
            completed_at: new Date()
        });

        // Publish completion event
        await fastify.redis.publish(streamKey, JSON.stringify({
            event: 'done',
            data: { jobId, tokenCount, result }
        }));

        // Publish platform event for notifications
        await fastify.rabbit.publishEvent({
            type: 'ai.job.completed',
            userId,
            jobId,
            analysisType: type,
            timestamp: new Date().toISOString()
        });

        log.info({ tokenCount }, 'AI job completed successfully');

    } catch (err) {
        log.error({ err }, 'AI job failed');

        // Update job as failed
        await AIJob.findByIdAndUpdate(jobId, {
            status: 'failed',
            error: err.message,
            completed_at: new Date()
        });

        // Publish error event to SSE stream
        await fastify.redis.publish(streamKey, JSON.stringify({
            event: 'error',
            data: { jobId, error: err.message }
        }));
    }
}

module.exports = { startConsumers, processJob };
