'use strict';

async function create(fastify, startupData) {
    const { Startup } = fastify.models;
    const startup = new Startup(startupData);
    const saved = await startup.save();
    return saved.toObject();
}

async function findById(fastify, id) {
    const { Startup } = fastify.models;
    return await Startup.findById(id).lean();
}

async function listAll(fastify, { offset = 0, limit = 20, industry, stage } = {}) {
    const { Startup } = fastify.models;
    const query = {};
    if (industry) query.industry = industry;
    if (stage) query.stage = stage;

    const [startups, total] = await Promise.all([
        Startup.find(query).sort({ created_at: -1 }).skip(offset).limit(limit).lean(),
        Startup.countDocuments(query)
    ]);

    return { startups, total };
}

async function listByFounder(fastify, founderId, { offset = 0, limit = 20 } = {}) {
    const { Startup } = fastify.models;
    const query = { founder_id: founderId };

    const [startups, total] = await Promise.all([
        Startup.find(query).sort({ created_at: -1 }).skip(offset).limit(limit).lean(),
        Startup.countDocuments(query)
    ]);

    return { startups, total };
}

async function update(fastify, id, updates) {
    const { Startup } = fastify.models;
    return await Startup.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true }
    ).lean();
}

async function remove(fastify, id) {
    const { Startup } = fastify.models;
    await Startup.findByIdAndDelete(id);
}

async function getFeatureUsageCount(fastify, userId, feature) {
    const { UsageTracking } = fastify.models;
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    return await UsageTracking.countDocuments({
        user_id: userId,
        feature,
        created_at: { $gte: startOfMonth }
    });
}

module.exports = {
    create,
    findById,
    listAll,
    listByFounder,
    update,
    remove,
    getFeatureUsageCount
};
