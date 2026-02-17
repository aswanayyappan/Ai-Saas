'use strict';

const proxy = require('@fastify/http-proxy');

// Service registry — maps URL prefixes to downstream services
const SERVICES = [
    {
        prefix: '/api/auth',
        upstream: `http://localhost:${process.env.AUTH_PORT || 3001}`,
        rateLimit: { max: 5, timeWindow: '1 minute' },
        public: true
    },
    {
        prefix: '/api/startup',
        upstream: `http://localhost:${process.env.STARTUP_PORT || 3002}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/analysis',
        upstream: `http://localhost:${process.env.ANALYSIS_PORT || 3003}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/founder',
        upstream: `http://localhost:${process.env.FOUNDER_PORT || 3004}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/investor',
        upstream: `http://localhost:${process.env.INVESTOR_PORT || 3005}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/portfolio',
        upstream: `http://localhost:${process.env.PORTFOLIO_PORT || 3006}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/ai',
        upstream: `http://localhost:${process.env.AI_ENGINE_PORT || 3007}`,
        rateLimit: { max: 10, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/stream',
        upstream: `http://localhost:${process.env.AI_ENGINE_PORT || 3007}`,
        rateLimit: { max: 50, timeWindow: '1 minute' }
    },
    {
        prefix: '/api/notification',
        upstream: `http://localhost:${process.env.NOTIFICATION_PORT || 3008}`,
        rateLimit: { max: 100, timeWindow: '1 minute' }
    },
    {
        prefix: '/ws/dashboard',
        upstream: `http://localhost:${process.env.PORTFOLIO_PORT || 3006}`,
        rateLimit: { max: 20, timeWindow: '1 minute' },
        websocket: true
    }
];

async function setupRoutes(app) {
    for (const service of SERVICES) {
        const proxyOpts = {
            upstream: service.upstream,
            prefix: service.prefix,
            rewritePrefix: service.prefix,
            http2: false,
            websocket: service.websocket || false,
            httpMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            replyOptions: {
                rewriteRequestHeaders: (originalReq, headers) => {
                    // Forward correlation ID and auth info
                    headers['x-correlation-id'] = originalReq.correlationId || '';
                    if (originalReq.user) {
                        headers['x-user-id'] = originalReq.user.userId;
                        headers['x-user-role'] = originalReq.user.role;
                        headers['x-user-tier'] = originalReq.user.tier;
                    }
                    return headers;
                }
            }
        };

        if (!service.public) {
            // Add JWT authentication for non-public routes
            proxyOpts.preHandler = async (request, reply) => {
                try {
                    await request.jwtVerify();
                } catch (err) {
                    reply.status(401).send({
                        error: 'Unauthorized',
                        message: 'Invalid or expired token'
                    });
                }
            };
        }

        await app.register(proxy, proxyOpts);

        app.log.info(`Proxy: ${service.prefix} → ${service.upstream}`);
    }
}

module.exports = setupRoutes;
