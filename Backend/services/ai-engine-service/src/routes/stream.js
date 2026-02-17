'use strict';

/**
 * SSE Streaming routes — clients connect here to receive live AI token streams
 */
async function streamRoutes(fastify) {

    // GET /api/stream/:jobId — Subscribe to live AI token stream
    fastify.get('/:jobId', {
        schema: {
            params: {
                type: 'object',
                properties: { jobId: { type: 'string' } },
                required: ['jobId']
            }
        },
        preHandler: [fastify.authenticate],
        handler: async (request, reply) => {
            const { jobId } = request.params;
            const { AIJob } = fastify.models;
            const streamKey = `sse:stream:${jobId}`;

            // Verify the job exists and belongs to this user
            const job = await AIJob.findById(jobId).lean();

            if (!job) {
                return reply.status(404).send({ error: 'NotFoundError', message: 'Job not found' });
            }

            if (job.user_id.toString() !== request.user.userId && request.user.role !== 'admin') {
                return reply.status(403).send({ error: 'Forbidden', message: 'Not your job' });
            }

            // If job is already done, send result immediately
            if (job.status === 'done') {
                reply.raw.writeHead(200, {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive',
                    'X-Accel-Buffering': 'no'
                });
                reply.raw.write(`event: done\ndata: ${JSON.stringify({ jobId, result: job.result })}\n\n`);
                reply.raw.end();
                return;
            }

            if (job.status === 'failed') {
                reply.raw.writeHead(200, {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    'Connection': 'keep-alive',
                    'X-Accel-Buffering': 'no'
                });
                reply.raw.write(`event: error\ndata: ${JSON.stringify({ jobId, error: job.error })}\n\n`);
                reply.raw.end();
                return;
            }

            // SSE headers
            reply.raw.writeHead(200, {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no'
            });

            // Send initial connection event
            reply.raw.write(`event: connected\ndata: ${JSON.stringify({ jobId, status: job.status })}\n\n`);

            // Subscribe to Redis pub/sub for this job
            const subscriber = fastify.redisSub.duplicate();
            await subscriber.subscribe(streamKey);

            let isAlive = true;

            // Heartbeat to keep connection alive (every 15s)
            const heartbeat = setInterval(() => {
                if (isAlive) {
                    reply.raw.write(`:heartbeat\n\n`);
                }
            }, 15000);

            // Timeout after 5 minutes
            const timeout = setTimeout(() => {
                cleanup('timeout');
            }, 5 * 60 * 1000);

            subscriber.on('message', (channel, message) => {
                if (!isAlive) return;

                try {
                    const parsed = JSON.parse(message);
                    reply.raw.write(`event: ${parsed.event}\ndata: ${JSON.stringify(parsed.data)}\n\n`);

                    // Close connection on done or error
                    if (parsed.event === 'done' || parsed.event === 'error') {
                        cleanup('complete');
                    }
                } catch (err) {
                    fastify.log.error({ err }, 'SSE message parse error');
                }
            });

            function cleanup(reason) {
                if (!isAlive) return;
                isAlive = false;
                clearInterval(heartbeat);
                clearTimeout(timeout);
                subscriber.unsubscribe(streamKey).catch(() => { });
                subscriber.quit().catch(() => { });
                try { reply.raw.end(); } catch { /* already closed */ }
                fastify.log.info({ jobId, reason }, 'SSE connection closed');
            }

            // Handle client disconnect
            request.raw.on('close', () => cleanup('client_disconnect'));
            request.raw.on('error', () => cleanup('client_error'));
        }
    });
}

module.exports = streamRoutes;
