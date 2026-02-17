'use strict';

const pino = require('pino');

function createLogger(serviceName) {
    return pino({
        name: serviceName,
        level: process.env.LOG_LEVEL || 'info',
        transport: process.env.NODE_ENV === 'development'
            ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
            : undefined,
        serializers: {
            req(request) {
                return {
                    method: request.method,
                    url: request.url,
                    correlationId: request.correlationId
                };
            },
            res(reply) {
                return {
                    statusCode: reply.statusCode
                };
            }
        }
    });
}

module.exports = { createLogger };
