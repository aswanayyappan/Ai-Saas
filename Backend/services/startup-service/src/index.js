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
const startupRoutes = require('./routes/startup');

const PORT = process.env.STARTUP_PORT || 3002;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('startup-service'),
        trustProxy: true
    });

    app.setErrorHandler(errorHandler);

    await app.register(cors, {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        credentials: true
    });

    await app.register(correlation);
    await app.register(dbPlugin);
    await app.register(redisPlugin);
    await app.register(rabbitmqPlugin);
    await app.register(require('@strategux/shared/plugins/response-normalizer'));
    await app.register(authPlugin);

    app.get('/health', async () => ({
        status: 'ok',
        service: 'startup-service',
        timestamp: new Date().toISOString()
    }));

    await app.register(startupRoutes, { prefix: '/api/startup' });

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`Startup service running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start Startup service:', err);
        process.exit(1);
    }
}

start();
module.exports = { build };
