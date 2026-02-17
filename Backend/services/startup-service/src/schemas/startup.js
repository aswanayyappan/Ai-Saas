'use strict';

const createSchema = {
    body: {
        type: 'object',
        required: ['name', 'industry'],
        properties: {
            name: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', maxLength: 5000 },
            industry: { type: 'string', maxLength: 100 },
            stage: { type: 'string', enum: ['idea', 'mvp', 'seed', 'series_a', 'series_b', 'growth', 'ipo'] },
            valuation: { type: 'number', minimum: 0 },
            team_size: { type: 'integer', minimum: 1 },
            website: { type: 'string', maxLength: 500 },
            pitch_deck_url: { type: 'string' },
            business_plan: { type: 'string' },
            financial_data: { type: 'object' },
            market_data: { type: 'object' }
        }
    }
};

const updateSchema = {
    params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
    },
    body: {
        type: 'object',
        properties: {
            name: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', maxLength: 5000 },
            industry: { type: 'string', maxLength: 100 },
            stage: { type: 'string', enum: ['idea', 'mvp', 'seed', 'series_a', 'series_b', 'growth', 'ipo'] },
            valuation: { type: 'number', minimum: 0 },
            team_size: { type: 'integer', minimum: 1 },
            website: { type: 'string', maxLength: 500 },
            pitch_deck_url: { type: 'string' },
            business_plan: { type: 'string' },
            financial_data: { type: 'object' },
            market_data: { type: 'object' }
        }
    }
};

const listSchema = {
    querystring: {
        type: 'object',
        properties: {
            page: { type: 'integer', minimum: 1, default: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            industry: { type: 'string' },
            stage: { type: 'string' }
        }
    }
};

const getSchema = {
    params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
    }
};

const analyzeSchema = {
    params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
    },
    body: {
        type: 'object',
        properties: {
            additional_context: { type: 'string', maxLength: 2000 }
        }
    }
};

const marketSchema = {
    params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
    }
};

module.exports = {
    createSchema,
    updateSchema,
    listSchema,
    getSchema,
    analyzeSchema,
    marketSchema
};
