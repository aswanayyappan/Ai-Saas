'use strict';

const fp = require('fastify-plugin');

/**
 * Shared monitoring plugin — exposes /health and /ready endpoints
 * with dependency checks (DB, Redis, RabbitMQ)
 */
async function monitoringPlugin(fastify) {
    // Readiness probe — checks all dependencies
    fastify.get('/ready', async (request, reply) => {
        const checks = {};
        let allHealthy = true;

        // Check PostgreSQL
        try {
            await fastify.query('SELECT 1');
            checks.database = 'healthy';
        } catch {
            checks.database = 'unhealthy';
            allHealthy = false;
        }

        // Check Redis
        try {
            await fastify.redis.ping();
            checks.redis = 'healthy';
        } catch {
            checks.redis = 'unhealthy';
            allHealthy = false;
        }

        // Check RabbitMQ
        try {
            if (fastify.rabbit && fastify.rabbit.connection) {
                checks.rabbitmq = 'healthy';
            } else {
                checks.rabbitmq = 'not_configured';
            }
        } catch {
            checks.rabbitmq = 'unhealthy';
            allHealthy = false;
        }

        const status = allHealthy ? 200 : 503;
        return reply.status(status).send({
            status: allHealthy ? 'ready' : 'not_ready',
            checks,
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            timestamp: new Date().toISOString()
        });
    });

    // Metrics endpoint (basic)
    fastify.get('/metrics', async () => {
        return {
            uptime_seconds: Math.round(process.uptime()),
            memory: process.memoryUsage(),
            cpu: process.cpuUsage(),
            node_version: process.version,
            timestamp: new Date().toISOString()
        };
    });
}

module.exports = fp(monitoringPlugin, {
    name: 'strategux-monitoring',
    fastify: '4.x'
});
