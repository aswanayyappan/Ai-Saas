'use strict';

const fp = require('fastify-plugin');
const { v4: uuidv4 } = require('uuid');

async function correlationPlugin(fastify) {
    fastify.addHook('onRequest', async (request) => {
        request.correlationId = request.headers['x-correlation-id'] || uuidv4();
        request.headers['x-correlation-id'] = request.correlationId;
    });

    fastify.addHook('onSend', async (request, reply) => {
        reply.header('x-correlation-id', request.correlationId);
    });
}

module.exports = fp(correlationPlugin, {
    name: 'strategux-correlation',
    fastify: '4.x'
});
