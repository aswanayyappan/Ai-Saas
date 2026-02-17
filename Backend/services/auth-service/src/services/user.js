'use strict';

async function findByEmail(fastify, email) {
    const { User } = fastify.models;
    return await User.findOne({ email }).lean();
}

async function findById(fastify, id) {
    const { User } = fastify.models;
    return await User.findById(id).lean();
}

async function create(fastify, userData) {
    const { User } = fastify.models;
    const user = new User(userData);
    const saved = await user.save();
    return saved.toObject();
}

async function update(fastify, id, updates) {
    const { User } = fastify.models;
    return await User.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true }
    ).lean();
}

async function updateTier(fastify, id, tier) {
    const { User } = fastify.models;
    return await User.findByIdAndUpdate(
        id,
        { $set: { tier } },
        { new: true }
    ).lean();
}

module.exports = {
    findByEmail,
    findById,
    create,
    update,
    updateTier
};
