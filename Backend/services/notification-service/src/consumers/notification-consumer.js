'use strict';

const { QUEUES } = require('@strategux/shared/plugins/rabbitmq');

// Maps event types to notification templates
const NOTIFICATION_TEMPLATES = {
    'ai.job.completed': (event) => ({
        type: 'analysis_complete',
        title: 'Analysis Complete',
        message: `Your ${event.analysisType?.replace(/_/g, ' ')} analysis is ready to view.`,
        data: { jobId: event.jobId, analysisType: event.analysisType }
    }),
    'portfolio.entry.added': (event) => ({
        type: 'portfolio_update',
        title: 'Portfolio Updated',
        message: 'A new investment has been added to your portfolio.',
        data: event.data
    }),
    'portfolio.entry.updated': (event) => ({
        type: 'portfolio_update',
        title: 'Portfolio Entry Updated',
        message: 'A portfolio entry has been updated.',
        data: event.data
    }),
    'investor.match.found': (event) => ({
        type: 'investor_match',
        title: 'New Investor Match',
        message: `A new investor match was found with a ${event.matchScore}% compatibility score.`,
        data: { matchScore: event.matchScore, investorId: event.investorId }
    })
};

/**
 * RabbitMQ consumer for notification events
 * Listens on the events.notify fanout queue and creates in-app notifications
 */
async function startNotificationConsumer(fastify) {
    await fastify.rabbit.consume(QUEUES.EVENTS_NOTIFY, async (event) => {
        const { Notification } = fastify.models;
        fastify.log.info({ eventType: event.type }, 'Notification event received');

        const template = NOTIFICATION_TEMPLATES[event.type];
        if (!template || !event.userId) {
            fastify.log.debug({ eventType: event.type }, 'No template or userId for event, skipping');
            return;
        }

        const notificationData = template(event);

        // Store in database
        const notification = new Notification({
            user_id: event.userId,
            ...notificationData
        });
        const saved = await notification.save();
        const notificationObj = saved.toObject();

        // Publish to Redis pub/sub for SSE push
        const channelKey = `notifications:${event.userId}`;
        await fastify.redis.publish(channelKey, JSON.stringify(notificationObj));

        fastify.log.info({ userId: event.userId, type: notificationData.type }, 'Notification created and pushed');
    });

    fastify.log.info(`Consuming notification events from ${QUEUES.EVENTS_NOTIFY}`);
}

module.exports = { startNotificationConsumer, NOTIFICATION_TEMPLATES };
