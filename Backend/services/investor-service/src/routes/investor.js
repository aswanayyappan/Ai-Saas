'use strict';

const investorHandler = require('../handlers/investor');

async function investorRoutes(fastify) {
    // ─── Investor Profile CRUD ──────────────────────────

    // Create investor profile
    fastify.post('/profile', {
        schema: {
            body: {
                type: 'object',
                required: ['risk_profile'],
                properties: {
                    risk_profile: { type: 'string', enum: ['conservative', 'moderate', 'aggressive', 'very_aggressive'] },
                    industries: { type: 'array', items: { type: 'string' } },
                    capital_min: { type: 'number' },
                    capital_max: { type: 'number' },
                    investment_thesis: { type: 'string' },
                    preferred_stages: { type: 'array', items: { type: 'string' } },
                    location: { type: 'string' }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: investorHandler.createProfile
    });

    // Get current investor profile
    fastify.get('/profile', {
        preHandler: [fastify.authenticate],
        handler: investorHandler.getProfile
    });

    // Update investor profile
    fastify.put('/profile', {
        preHandler: [fastify.authenticate],
        handler: investorHandler.updateProfile
    });

    // ─── Feature 8: Investor Matching AI ────────────────

    // Trigger investor matching for a startup
    fastify.post('/match/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate],
        handler: investorHandler.matchInvestors
    });

    // Get matches for a startup
    fastify.get('/matches/:startupId', {
        preHandler: [fastify.authenticate],
        handler: investorHandler.getMatches
    });

    // ─── Feature 9: "Why Invest?" Auto-Generator ────────

    // Trigger Why Invest document generation
    fastify.post('/why-invest/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate],
        handler: investorHandler.generateWhyInvest
    });

    // Get latest Why Invest doc
    fastify.get('/why-invest/:startupId', {
        preHandler: [fastify.authenticate],
        handler: investorHandler.getWhyInvest
    });

    // ─── Feature 10: ROI Scenario Simulator ─────────────

    // Run ROI simulation
    fastify.post('/roi-simulate/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    investment_amount: { type: 'number' },
                    equity_percentage: { type: 'number' },
                    time_horizon_years: { type: 'integer', minimum: 1, maximum: 10 },
                    scenarios: { type: 'integer', minimum: 100, maximum: 10000, default: 1000 }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: investorHandler.simulateROI
    });

    // ─── Premium: Startup Valuation AI ──────────────────

    fastify.post('/valuation/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } }
        },
        preHandler: [fastify.authenticate, fastify.requirePremium],
        handler: investorHandler.estimateValuation
    });

    fastify.get('/valuation/:startupId', {
        preHandler: [fastify.authenticate],
        handler: investorHandler.getValuation
    });
}

module.exports = investorRoutes;
