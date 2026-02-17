'use strict';

const founderHandler = require('../handlers/founder');

async function founderRoutes(fastify) {
    // ─── Feature 7: Founder Capability Analyzer ─────────

    // Trigger capability analysis for a startup's founding team
    fastify.post('/analyze/:startupId', {
        schema: {
            params: { type: 'object', properties: { startupId: { type: 'string', format: 'uuid' } } },
            body: {
                type: 'object',
                properties: {
                    founder_profile: { type: 'object' },
                    team_members: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                name: { type: 'string' },
                                role: { type: 'string' },
                                skills: { type: 'array', items: { type: 'string' } },
                                experience_years: { type: 'integer' }
                            }
                        }
                    }
                }
            }
        },
        preHandler: [fastify.authenticate],
        handler: founderHandler.analyzeCapabilities
    });

    // Get latest founder score for a startup
    fastify.get('/score/:startupId', {
        preHandler: [fastify.authenticate],
        handler: founderHandler.getFounderScore
    });

    // Get all founder scores for a startup (history)
    fastify.get('/scores/:startupId', {
        preHandler: [fastify.authenticate],
        handler: founderHandler.getScoreHistory
    });
}

module.exports = founderRoutes;
