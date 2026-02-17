'use strict';

const { QUEUES } = require('@strategux/shared/plugins/rabbitmq');
const { broadcastToUser } = require('../routes/ws');

/**
 * RabbitMQ consumer for portfolio-related events (fanout from events exchange)
 * Updates dashboards and broadcasts to connected WebSocket clients
 */
async function startEventConsumer(fastify) {
    await fastify.rabbit.consume(QUEUES.EVENTS_PORTFOLIO, async (event) => {
        fastify.log.info({ eventType: event.type }, 'Portfolio event received');

        switch (event.type) {
            case 'portfolio.entry.added':
            case 'portfolio.entry.updated':
                // Invalidate dashboard cache
                if (event.investorId) {
                    await fastify.cache.del(`cache:portfolio:dashboard:${event.investorId}`);
                }

                // Broadcast to connected WebSocket clients
                if (event.userId) {
                    broadcastToUser(event.userId, {
                        event: 'portfolio_update',
                        data: event
                    });
                }
                break;

            case 'ai.job.completed':
                // Notify investor that an AI analysis is complete
                if (event.userId) {
                    broadcastToUser(event.userId, {
                        event: 'analysis_complete',
                        data: {
                            jobId: event.jobId,
                            type: event.analysisType,
                            timestamp: event.timestamp
                        }
                    });
                }
                break;

            default:
                fastify.log.debug({ eventType: event.type }, 'Unhandled portfolio event');
        }
    });

    fastify.log.info(`Consuming portfolio events from ${QUEUES.EVENTS_PORTFOLIO}`);
}

module.exports = { startEventConsumer };
