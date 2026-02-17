'use strict';

const startupHandler = require('../handlers/startup');
const { createSchema, updateSchema, listSchema, getSchema, analyzeSchema, marketSchema } = require('../schemas/startup');

async function startupRoutes(fastify) {
    // ─── Startup Profile CRUD (Feature 1) ──────────────

    // Create startup profile
    fastify.post('/', {
        schema: createSchema,
        preHandler: [fastify.authorize('startup:write')],
        handler: startupHandler.create
    });

    // List startups (own for founders, all for admin)
    fastify.get('/', {
        schema: listSchema,
        preHandler: [fastify.authenticate],
        handler: startupHandler.list
    });

    // Get startup by ID
    fastify.get('/:id', {
        schema: getSchema,
        preHandler: [fastify.authenticate],
        handler: startupHandler.getById
    });

    // Update startup
    fastify.put('/:id', {
        schema: updateSchema,
        preHandler: [fastify.authorize('startup:write')],
        handler: startupHandler.update
    });

    // Delete startup
    fastify.delete('/:id', {
        preHandler: [fastify.authorize('startup:write')],
        handler: startupHandler.remove
    });

    // ─── Business Plan Analyzer (Feature 2) ────────────

    // Submit business plan for AI analysis
    fastify.post('/:id/analyze', {
        schema: analyzeSchema,
        preHandler: [fastify.authorize('analysis:business_plan')],
        handler: startupHandler.analyzePlan
    });

    // ─── Market Intelligence Dashboard (Feature 3) ─────

    // Get market intelligence data
    fastify.get('/:id/market', {
        schema: marketSchema,
        preHandler: [fastify.authenticate],
        handler: startupHandler.getMarketIntel
    });

    // Request fresh market intelligence (triggers AI)
    fastify.post('/:id/market/refresh', {
        preHandler: [fastify.authenticate],
        handler: startupHandler.refreshMarketIntel
    });
}

module.exports = startupRoutes;
