'use strict';

const analysisHandler = require('../handlers/analysis');

async function analysisRoutes(fastify) {
    // ─── Financial Health Analyzer (Feature 4) ─────────

    // Trigger financial health analysis
    fastify.post('/financial/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: { type: 'object', properties: { additional_data: { type: 'object' } } }
        },
        preHandler: [fastify.authenticate],
        handler: analysisHandler.analyzeFinancialHealth
    });

    // Get last financial health report
    fastify.get('/financial/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getFinancialReport
    });

    // ─── Competitor Analysis AI (Feature 5) ────────────

    // Trigger competitor analysis
    fastify.post('/competitor/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    competitors: { type: 'array', items: { type: 'string' }, maxItems: 10 },
                    focus_areas: { type: 'array', items: { type: 'string' } }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: analysisHandler.analyzeCompetitors
    });

    // Get last competitor analysis
    fastify.get('/competitor/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getCompetitorReport
    });

    // ─── Growth Strategy Recommender (Feature 6) ───────

    // Trigger growth strategy analysis
    fastify.post('/growth/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    current_metrics: { type: 'object' },
                    goals: { type: 'object' },
                    constraints: { type: 'object' }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: analysisHandler.analyzeGrowthStrategy
    });

    // Get last growth strategy
    fastify.get('/growth/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getGrowthReport
    });

    // ─── Get all analyses for a startup ────────────────
    fastify.get('/startup/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getAllAnalyses
    });

    // ─── Premium: M&A Engine ────────────────────────────

    // Trigger M&A compatibility analysis
    fastify.post('/mna/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    target_companies: { type: 'array', items: { type: 'string' }, maxItems: 5 },
                    deal_type: { type: 'string', enum: ['acquisition', 'merger', 'strategic_partnership'] }
                }
            }
        },
        preHandler: [fastify.authenticate, fastify.requirePremium],
        handler: analysisHandler.analyzeMnA
    });

    fastify.get('/mna/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getMnAReport
    });

    // ─── Premium: Industry Trend Early Warning ──────────

    fastify.post('/trends/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate, fastify.requirePremium],
        handler: analysisHandler.analyzeTrends
    });

    fastify.get('/trends/:startupId', {
        preHandler: [fastify.authenticate],
        handler: analysisHandler.getTrendsReport
    });
}

module.exports = analysisRoutes;
