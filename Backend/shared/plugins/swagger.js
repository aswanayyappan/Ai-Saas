'use strict';

const fp = require('fastify-plugin');

/**
 * Shared Swagger/OpenAPI documentation plugin.
 * Registers @fastify/swagger and @fastify/swagger-ui so each service
 * auto-generates its API docs.
 */
async function swaggerPlugin(fastify, opts) {
    const serviceName = opts.serviceName || 'strategux-service';
    const serviceVersion = opts.serviceVersion || '1.0.0';
    const serviceDescription = opts.serviceDescription || 'Strategux AI Platform API';

    await fastify.register(require('@fastify/swagger'), {
        openapi: {
            info: {
                title: serviceName,
                description: serviceDescription,
                version: serviceVersion
            },
            servers: [
                { url: 'http://localhost:3000', description: 'Development (via gateway)' }
            ],
            components: {
                securitySchemes: {
                    BearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT'
                    }
                }
            },
            security: [{ BearerAuth: [] }]
        }
    });

    await fastify.register(require('@fastify/swagger-ui'), {
        routePrefix: '/docs',
        uiConfig: {
            deepLinking: true,
            docExpansion: 'list',
            filter: true
        },
        staticCSP: true,
        transformStaticCSP: (header) => header
    });
}

module.exports = fp(swaggerPlugin, {
    name: 'strategux-swagger',
    fastify: '4.x'
});
