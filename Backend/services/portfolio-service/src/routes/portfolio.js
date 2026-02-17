'use strict';

const portfolioHandler = require('../handlers/portfolio');

async function portfolioRoutes(fastify) {
    // ─── Portfolio CRUD ─────────────────────────────────

    // Add startup to portfolio
    fastify.post('/entries', {
        schema: {
            body: {
                type: 'object',
                required: ['startup_id', 'invested_amount'],
                properties: {
                    startup_id: { type: 'string', format: 'uuid' },
                    invested_amount: { type: 'number' },
                    equity_percentage: { type: 'number' },
                    notes: { type: 'string' }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.addEntry
    });

    // Get all portfolio entries for current investor
    fastify.get('/entries', {
        schema: {
            querystring: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['active', 'exited', 'written_off'] }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.getEntries
    });

    // Update portfolio entry
    fastify.put('/entries/:entryId', {
        schema: {
            params: { type: 'object', properties: { entryId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    current_valuation: { type: 'number' },
                    equity_percentage: { type: 'number' },
                    status: { type: 'string', enum: ['active', 'exited', 'written_off'] },
                    notes: { type: 'string' }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.updateEntry
    });

    // Remove from portfolio
    fastify.delete('/entries/:entryId', {
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.deleteEntry
    });

    // ─── Portfolio Dashboard ────────────────────────────

    // Get portfolio summary/stats
    fastify.get('/dashboard', {
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.getDashboard
    });

    // Compare multiple startups
    fastify.post('/compare', {
        schema: {
            body: {
                type: 'object',
                required: ['startup_ids'],
                properties: {
                    startup_ids: { type: 'array', items: { type: 'string', format: 'uuid' }, maxItems: 5 }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: portfolioHandler.compareStartups
    });
}

module.exports = portfolioRoutes;
