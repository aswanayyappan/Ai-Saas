'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

const Fastify = require('fastify');
const cors = require('@fastify/cors');
const { createLogger } = require('@strategux/shared/utils/logger');
const { errorHandler } = require('@strategux/shared/utils/errors');
const correlation = require('@strategux/shared/plugins/correlation');
const dbPlugin = require('@strategux/shared/plugins/db');
const redisPlugin = require('@strategux/shared/plugins/redis');
const rabbitmqPlugin = require('@strategux/shared/plugins/rabbitmq');
const authPlugin = require('@strategux/shared/plugins/auth');
const notificationRoutes = require('./routes/notification');
const { startNotificationConsumer } = require('./consumers/notification-consumer');

const PORT = process.env.NOTIFICATION_PORT || 3008;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('notification-service'),
        trustProxy: true
    });

    app.setErrorHandler(errorHandler);
    await app.register(cors, { origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true });
    await app.register(correlation);
    await app.register(dbPlugin);
    await app.register(redisPlugin);
    await app.register(rabbitmqPlugin);
    await app.register(require('@strategux/shared/plugins/response-normalizer'));
    await app.register(authPlugin);

    app.get('/health', async () => ({ status: 'ok', service: 'notification-service', timestamp: new Date().toISOString() }));

    await app.register(notificationRoutes, { prefix: '/api/notification' });

    // Start event consumer after ready
    app.addHook('onReady', async () => {
        await startNotificationConsumer(app);
        app.log.info('Notification event consumer started');
    });

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`Notification service running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start Notification service:', err);
        process.exit(1);
    }
}

start();
module.exports = { build };
