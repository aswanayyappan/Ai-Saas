'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

const Fastify = require('fastify');
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const compress = require('@fastify/compress');
const { createLogger } = require('@strategux/shared/utils/logger');
const { errorHandler } = require('@strategux/shared/utils/errors');
const correlation = require('@strategux/shared/plugins/correlation');
const redisPlugin = require('@strategux/shared/plugins/redis');
const authPlugin = require('@strategux/shared/plugins/auth');
const securityPlugin = require('@strategux/shared/plugins/security');
const swaggerPlugin = require('@strategux/shared/plugins/swagger');
const setupRoutes = require('./routes');

const PORT = process.env.GATEWAY_PORT || 3000;
const HOST = '0.0.0.0';

async function build() {
    const app = Fastify({
        logger: createLogger('api-gateway'),
        requestIdHeader: 'x-correlation-id',
        trustProxy: true
    });

    // Global error handler
    app.setErrorHandler(errorHandler);

    // Plugins
    await app.register(cors, {
        origin: (origin, cb) => {
            // Allow requests with no origin (like mobile apps or curl requests)
            if (!origin) return cb(null, true);

            // Allow local file system (null origin) for testing
            if (origin === 'null') return cb(null, true);

            // Allow allowed origins from env
            const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',');
            if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
                return cb(null, true);
            }

            cb(new Error("Not allowed by CORS"));
        },
        credentials: true
    });

    await app.register(helmet, { contentSecurityPolicy: false });
    await app.register(compress);
    await app.register(correlation);
    await app.register(redisPlugin);
    await app.register(authPlugin);
    await app.register(securityPlugin);
    await app.register(swaggerPlugin, {
        serviceName: 'Strategux AI Gateway',
        serviceDescription: 'Strategux AI Platform — API Gateway',
        serviceVersion: '1.0.0'
    });

    // Health check
    app.get('/health', async () => ({
        status: 'ok',
        service: 'api-gateway',
        timestamp: new Date().toISOString()
    }));

    // Setup proxy routes
    await setupRoutes(app);

    return app;
}

async function start() {
    try {
        const app = await build();
        await app.listen({ port: PORT, host: HOST });
        app.log.info(`API Gateway running on port ${PORT}`);
    } catch (err) {
        console.error('Failed to start API Gateway:', err);
        process.exit(1);
    }
}

start();

module.exports = { build };
