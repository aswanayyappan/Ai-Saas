'use strict';

const notificationHandler = require('../handlers/notification');

async function notificationRoutes(fastify) {
    // Get all notifications for current user
    fastify.get('/', {
        schema: {
            querystring: {
                type: 'object',
                properties: {
                    unread_only: { type: 'boolean', default: false },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
                    offset: { type: 'integer', minimum: 0, default: 0 }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: notificationHandler.getNotifications
    });

    // Get unread count
    fastify.get('/count', {
        preHandler: [fastify.authenticate],
        handler: notificationHandler.getUnreadCount
    });

    // Mark notification as read
    fastify.put('/:notificationId/read', {
        schema: {
            params: { type: 'object', properties: { notificationId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate],
        handler: notificationHandler.markRead
    });

    // Mark all as read
    fastify.put('/read-all', {
        preHandler: [fastify.authenticate],
        handler: notificationHandler.markAllRead
    });

    // Delete a notification
    fastify.delete('/:notificationId', {
        schema: {
            params: { type: 'object', properties: { notificationId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate],
        handler: notificationHandler.deleteNotification
    });

    // SSE endpoint — real-time notification push
    fastify.get('/stream', {
        preHandler: [fastify.authenticate],
        handler: notificationHandler.streamNotifications
    });
}

module.exports = notificationRoutes;
