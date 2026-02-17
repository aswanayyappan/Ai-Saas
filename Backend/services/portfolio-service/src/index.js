'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

const Fastify = require('fastify');
const cors = require('@fastify/cors');
const websocket = require('@fastify/websocket');
const { createLogger } = require('@strategux/shared/utils/logger');
const { errorHandler } = require('@strategux/shared/utils/errors');
const correlation = require('@strategux/shared/plugins/correlation');
const dbPlugin = require('@strategux/shared/plugins/db');
const redisPlugin = require('@strategux/shared/plugins/redis');
const rabbitmqPlugin = require('@strategux/shared/plugins/rabbitmq');
const authPlugin = require('@strategux/shared/plugins/auth');
const portfolioRoutes = require('./routes/portfolio');
const wsRoutes = require('./routes/ws');
const { startEventConsumer } = require('./consumers/portfolio-events');

const PORT = process.env.PORTFOLIO_PORT || 3006;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('portfolio-service'),
        trustProxy: true
    });

    app.setErrorHandler(errorHandler);
    await app.register(cors, { origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true });
    await app.register(websocket);
    await app.register(correlation);
    await app.register(dbPlugin);
    await app.register(redisPlugin);
    await app.register(rabbitmqPlugin);
    await app.register(require('@strategux/shared/plugins/response-normalizer'));
    await app.register(authPlugin);

    app.get('/health', async () => ({ status: 'ok', service: 'portfolio-service', timestamp: new Date().toISOString() }));

    // REST endpoints
    await app.register(portfolioRoutes, { prefix: '/api/portfolio' });

    // WebSocket live dashboard
    await app.register(wsRoutes, { prefix: '/ws' });

    // Start event consumer after server is ready
    app.addHook('onReady', async () => {
        await startEventConsumer(app);
        app.log.info('Portfolio event consumer started');
    });

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`Portfolio service running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start Portfolio service:', err);
        process.exit(1);
    }
}

start();
module.exports = { build };
