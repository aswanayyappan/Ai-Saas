'use strict';

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const userService = require('../services/user');

const SALT_ROUNDS = 12;
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

async function register(request, reply) {
    const { email, password, role, full_name } = request.body;

    // Check if user already exists
    const existing = await userService.findByEmail(this, email);
    if (existing) {
        return reply.status(409).send({
            error: 'ConflictError',
            message: 'Email already registered'
        });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await userService.create(this, {
        email,
        password_hash: passwordHash,
        role: role || 'founder',
        tier: 'free',
        full_name: full_name || null
    });

    // Generate tokens
    const { accessToken, refreshToken } = await generateTokens(this, user);

    // Set refresh token cookie
    setRefreshCookie(reply, refreshToken);

    return reply.status(201).send({
        user: sanitizeUser(user),
        accessToken
    });
}

async function login(request, reply) {
    const { email, password } = request.body;

    // Find user
    const user = await userService.findByEmail(this, email);
    if (!user) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid email or password'
        });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid email or password'
        });
    }

    // Generate tokens
    const { accessToken, refreshToken } = await generateTokens(this, user);

    // Set refresh token cookie
    setRefreshCookie(reply, refreshToken);

    return reply.send({
        user: sanitizeUser(user),
        accessToken
    });
}

async function refresh(request, reply) {
    const refreshToken = request.cookies.refreshToken || request.body.refreshToken;

    if (!refreshToken) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'No refresh token provided'
        });
    }

    // Look up refresh token in Redis
    const userId = await this.redis.get(`session:${refreshToken}`);
    if (!userId) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid or expired refresh token'
        });
    }

    // Invalidate old refresh token (rotation)
    await this.redis.del(`session:${refreshToken}`);

    // Get user
    const user = await userService.findById(this, userId);
    if (!user) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'User not found'
        });
    }

    // Generate new tokens
    const tokens = await generateTokens(this, user);

    // Set new refresh token cookie
    setRefreshCookie(reply, tokens.refreshToken);

    return reply.send({
        user: sanitizeUser(user),
        accessToken: tokens.accessToken
    });
}

async function logout(request, reply) {
    const refreshToken = request.cookies.refreshToken;

    if (refreshToken) {
        // Delete refresh token from Redis
        await this.redis.del(`session:${refreshToken}`);
    }

    // Clear cookie
    reply.clearCookie('refreshToken', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    });

    return reply.send({ message: 'Logged out successfully' });
}

async function getProfile(request, reply) {
    const user = await userService.findById(this, request.user.userId);
    if (!user) {
        return reply.status(404).send({
            error: 'NotFoundError',
            message: 'User not found'
        });
    }
    return reply.send({ user: sanitizeUser(user) });
}

async function updateProfile(request, reply) {
    const { full_name, avatar_url } = request.body;
    const user = await userService.update(this, request.user.userId, {
        full_name,
        avatar_url
    });
    return reply.send({ user: sanitizeUser(user) });
}

// ─── Helpers ──────────────────────────────────────────

async function generateTokens(fastify, user) {
    const accessToken = fastify.jwt.sign({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        tier: user.tier
    });

    const refreshToken = uuidv4();

    // Store refresh token in Redis with user ID
    await fastify.redis.setex(
        `session:${refreshToken}`,
        REFRESH_TOKEN_TTL,
        user._id.toString()
    );

    return { accessToken, refreshToken };
}

function setRefreshCookie(reply, refreshToken) {
    reply.setCookie('refreshToken', refreshToken, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: REFRESH_TOKEN_TTL
    });
}

function sanitizeUser(user) {
    const { password_hash, ...safe } = user;
    return safe;
}

module.exports = {
    register,
    login,
    refresh,
    logout,
    getProfile,
    updateProfile
};
