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
const streamRoutes = require('./routes/stream');
const aiRoutes = require('./routes/ai');
const { startConsumers } = require('./consumers/ai-consumer');

const PORT = process.env.AI_ENGINE_PORT || 3007;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('ai-engine-service'),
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

    app.get('/health', async () => ({ status: 'ok', service: 'ai-engine-service', timestamp: new Date().toISOString() }));

    // SSE streaming endpoint
    await app.register(streamRoutes, { prefix: '/api/stream' });

    // Direct AI endpoints
    await app.register(aiRoutes, { prefix: '/api/ai' });

    // Start RabbitMQ consumers after server is ready
    app.addHook('onReady', async () => {
        await startConsumers(app);
        app.log.info('AI job consumers started');
    });

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`AI Engine service running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start AI Engine service:', err);
        process.exit(1);
    }
}

start();
module.exports = { build };
