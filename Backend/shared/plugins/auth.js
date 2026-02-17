'use strict';

const fp = require('fastify-plugin');

const ROLES = {
    FOUNDER: 'founder',
    INVESTOR: 'investor',
    ADMIN: 'admin'
};

const TIERS = {
    FREE: 'free',
    PREMIUM: 'premium'
};

// RBAC permissions map
const PERMISSIONS = {
    // Startup profile CRUD
    'startup:read': { [ROLES.FOUNDER]: true, [ROLES.INVESTOR]: false, [ROLES.ADMIN]: true },
    'startup:write': { [ROLES.FOUNDER]: true, [ROLES.INVESTOR]: false, [ROLES.ADMIN]: true },

    // Business Plan Analyzer
    'analysis:business_plan': {
        [ROLES.FOUNDER]: { free: { limit: 3, period: 'month' }, premium: true },
        [ROLES.INVESTOR]: false,
        [ROLES.ADMIN]: true
    },

    // Founder Capability Score
    'analysis:founder_score': {
        [ROLES.FOUNDER]: { free: { limit: 1, period: 'month' }, premium: true },
        [ROLES.INVESTOR]: false,
        [ROLES.ADMIN]: true
    },

    // Investor Matching AI
    'investor:matching': {
        [ROLES.FOUNDER]: { free: false, premium: true },
        [ROLES.INVESTOR]: 'view_only',
        [ROLES.ADMIN]: true
    },

    // Why Invest Generator
    'investor:why_invest': {
        [ROLES.FOUNDER]: { free: false, premium: true },
        [ROLES.INVESTOR]: false,
        [ROLES.ADMIN]: true
    },

    // ROI Simulator
    'investor:roi_simulator': {
        [ROLES.FOUNDER]: { free: false, premium: true },
        [ROLES.INVESTOR]: true,
        [ROLES.ADMIN]: true
    },

    // Portfolio Mode
    'portfolio:access': {
        [ROLES.FOUNDER]: false,
        [ROLES.INVESTOR]: true,
        [ROLES.ADMIN]: true
    },

    // Premium features
    'premium:valuation': {
        [ROLES.FOUNDER]: false,
        [ROLES.INVESTOR]: { free: false, premium: true },
        [ROLES.ADMIN]: true
    },
    'premium:mna': {
        [ROLES.FOUNDER]: false,
        [ROLES.INVESTOR]: { free: false, premium: true },
        [ROLES.ADMIN]: true
    }
};

function checkPermission(role, tier, permission) {
    const perm = PERMISSIONS[permission];
    if (!perm) return false;

    const rolePerm = perm[role];
    if (rolePerm === true) return true;
    if (rolePerm === false || rolePerm === undefined) return false;
    if (typeof rolePerm === 'string') return rolePerm; // e.g., 'view_only'

    // Tiered permission
    if (typeof rolePerm === 'object' && rolePerm !== null) {
        const tierPerm = rolePerm[tier];
        if (tierPerm === true) return true;
        if (tierPerm === false || tierPerm === undefined) return false;
        if (typeof tierPerm === 'object' && tierPerm.limit) {
            return tierPerm; // Return limit object for rate checking
        }
    }

    return false;
}

async function authPlugin(fastify, opts) {
    // Register JWT
    fastify.register(require('@fastify/jwt'), {
        secret: opts.secret || process.env.JWT_SECRET,
        sign: {
            expiresIn: opts.expiresIn || process.env.JWT_EXPIRES_IN || '15m'
        }
    });

    // Authentication decorator
    fastify.decorate('authenticate', async function (request, reply) {
        try {
            await request.jwtVerify();
        } catch (err) {
            reply.status(401).send({
                error: 'Unauthorized',
                message: 'Invalid or expired token'
            });
        }
    });

    // Authorization decorator
    fastify.decorate('authorize', function (permission) {
        return async function (request, reply) {
            // First authenticate
            try {
                await request.jwtVerify();
            } catch (err) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                    message: 'Invalid or expired token'
                });
            }

            const { role, tier } = request.user;
            const result = checkPermission(role, tier, permission);

            if (result === false) {
                return reply.status(403).send({
                    error: 'Forbidden',
                    message: `Insufficient permissions: ${permission}`
                });
            }

            // Attach permission result to request for downstream use
            request.permissionResult = result;
        };
    });

    // Role check decorator
    fastify.decorate('requireRole', function (...roles) {
        return async function (request, reply) {
            try {
                await request.jwtVerify();
            } catch (err) {
                return reply.status(401).send({
                    error: 'Unauthorized',
                    message: 'Invalid or expired token'
                });
            }

            if (!roles.includes(request.user.role)) {
                return reply.status(403).send({
                    error: 'Forbidden',
                    message: `Required role: ${roles.join(' or ')}`
                });
            }
        };
    });
    // Premium tier check decorator
    fastify.decorate('requirePremium', async function (request, reply) {
        const { tier, role } = request.user;
        if (tier !== 'premium' && role !== 'admin') {
            return reply.status(403).send({
                error: 'Forbidden',
                message: 'This feature requires a premium subscription'
            });
        }
    });
}

module.exports = fp(authPlugin, {
    name: 'strategux-auth',
    fastify: '4.x'
});

module.exports.ROLES = ROLES;
module.exports.TIERS = TIERS;
module.exports.PERMISSIONS = PERMISSIONS;
module.exports.checkPermission = checkPermission;
