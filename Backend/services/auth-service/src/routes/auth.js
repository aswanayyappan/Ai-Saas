'use strict';

const authHandler = require('../handlers/auth');
const { registerSchema, loginSchema, refreshSchema, profileSchema, updateProfileSchema } = require('../schemas/auth');

async function authRoutes(fastify) {
    // Register new user
    fastify.post('/register', {
        schema: registerSchema,
        handler: authHandler.register
    });

    // Login
    fastify.post('/login', {
        schema: loginSchema,
        handler: authHandler.login
    });

    // Refresh token
    fastify.post('/refresh', {
        schema: refreshSchema,
        handler: authHandler.refresh
    });

    // Logout
    fastify.post('/logout', {
        preHandler: [fastify.authenticate],
        handler: authHandler.logout
    });

    // Get current user profile
    fastify.get('/me', {
        schema: profileSchema,
        preHandler: [fastify.authenticate],
        handler: authHandler.getProfile
    });

    // Update profile
    fastify.put('/me', {
        schema: updateProfileSchema,
        preHandler: [fastify.authenticate],
        handler: authHandler.updateProfile
    });
}

module.exports = authRoutes;
