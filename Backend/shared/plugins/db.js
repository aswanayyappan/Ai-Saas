'use strict';

const fp = require('fastify-plugin');
const mongoose = require('mongoose');

// Import all models
const User = require('../models/User');
const Startup = require('../models/Startup');
const Investor = require('../models/Investor');
const AIJob = require('../models/AIJob');
const FounderScore = require('../models/FounderScore');
const InvestorMatch = require('../models/InvestorMatch');
const PortfolioEntry = require('../models/PortfolioEntry');
const WhyInvestDoc = require('../models/WhyInvestDoc');
const Notification = require('../models/Notification');
const UsageTracking = require('../models/UsageTracking');

async function dbPlugin(fastify, opts) {
    const uri = opts.connectionString || process.env.DATABASE_URL;

    try {
        await mongoose.connect(uri, {
            maxPoolSize: opts.max || 20,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        fastify.log.info('MongoDB connected');
    } catch (err) {
        fastify.log.error({ err }, 'MongoDB connection failed');
        throw err;
    }

    // Decorate fastify with mongoose and models
    fastify.decorate('mongoose', mongoose);
    fastify.decorate('models', {
        User,
        Startup,
        Investor,
        AIJob,
        FounderScore,
        InvestorMatch,
        PortfolioEntry,
        WhyInvestDoc,
        Notification,
        UsageTracking
    });

    // Graceful shutdown
    fastify.addHook('onClose', async () => {
        fastify.log.info('Closing MongoDB connection');
        await mongoose.connection.close();
    });
}

module.exports = fp(dbPlugin, {
    name: 'strategux-db',
    fastify: '4.x'
});
