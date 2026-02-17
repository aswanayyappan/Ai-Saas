'use strict';

const fp = require('fastify-plugin');

/**
 * Security hardening plugin — adds additional security headers and protections
 * Complements @fastify/helmet which handles CSP, HSTS, etc.
 */
async function securityPlugin(fastify) {
    // Request sanitization hook — strip dangerous headers
    fastify.addHook('onRequest', async (request) => {
        // Remove any injected internal headers from external requests
        delete request.headers['x-user-id'];
        delete request.headers['x-user-role'];
        delete request.headers['x-user-tier'];
    });

    // Response security headers
    fastify.addHook('onSend', async (request, reply) => {
        reply.header('X-Content-Type-Options', 'nosniff');
        reply.header('X-Frame-Options', 'DENY');
        reply.header('X-XSS-Protection', '1; mode=block');
        reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
        reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    });

    // Request payload size limits
    fastify.addHook('preHandler', async (request, reply) => {
        // Prevent abuse via oversized payloads
        const contentLength = parseInt(request.headers['content-length'] || 0);
        if (contentLength > 10 * 1024 * 1024) { // 10MB max
            return reply.status(413).send({
                error: 'PayloadTooLarge',
                message: 'Request payload exceeds maximum allowed size'
            });
        }
    });
}

module.exports = fp(securityPlugin, {
    name: 'strategux-security',
    fastify: '4.x'
});
