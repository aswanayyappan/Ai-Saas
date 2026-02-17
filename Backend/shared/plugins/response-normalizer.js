'use strict';

const fp = require('fastify-plugin');

function mapId(obj) {
    if (Array.isArray(obj)) {
        return obj.map(mapId);
    } else if (obj !== null && typeof obj === 'object') {
        // Handle Mongoose _id
        if (obj._id) {
            obj.id = obj._id.toString();
            delete obj._id;
        }
        // Recursively handle children
        for (const key of Object.keys(obj)) {
            obj[key] = mapId(obj[key]);
        }
    }
    return obj;
}

async function responseNormalizer(fastify, opts) {
    fastify.addHook('onSend', async (request, reply, payload) => {
        if (!payload) return payload;

        try {
            // Only process JSON responses
            const contentType = reply.getHeader('content-type');
            if (contentType && contentType.includes('application/json')) {
                const json = JSON.parse(payload);
                const normalized = mapId(json);
                return JSON.stringify(normalized);
            }
        } catch (err) {
            // If parsing fails, return original payload
            return payload;
        }
        
        return payload;
    });
}

module.exports = fp(responseNormalizer, {
    name: 'strategux-response-normalizer',
    fastify: '4.x'
});
