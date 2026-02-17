'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

const Fastify = require('fastify');
const cors = require('@fastify/cors');
const cookie = require('@fastify/cookie');
const { createLogger } = require('@strategux/shared/utils/logger');
const { errorHandler } = require('@strategux/shared/utils/errors');
const correlation = require('@strategux/shared/plugins/correlation');
const dbPlugin = require('@strategux/shared/plugins/db');
const redisPlugin = require('@strategux/shared/plugins/redis');
const authPlugin = require('@strategux/shared/plugins/auth');
const authRoutes = require('./routes/auth');

const PORT = process.env.AUTH_PORT || 3001;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('auth-service'),
        trustProxy: true
    });

    app.setErrorHandler(errorHandler);

    await app.register(cors, {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        credentials: true
    });

    await app.register(cookie, {
        secret: process.env.JWT_SECRET,
        parseOptions: {}
    });

    await app.register(correlation);
    await app.register(dbPlugin);
    await app.register(redisPlugin);
    await app.register(require('@strategux/shared/plugins/response-normalizer'));
    await app.register(authPlugin);

    // Health check
    app.get('/health', async () => ({
        status: 'ok',
        service: 'auth-service',
        timestamp: new Date().toISOString()
    }));

    // Auth routes
    await app.register(authRoutes, { prefix: '/api/auth' });

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`Auth service running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start Auth service:', err);
        process.exit(1);
    }
}

start();

module.exports = { build };
