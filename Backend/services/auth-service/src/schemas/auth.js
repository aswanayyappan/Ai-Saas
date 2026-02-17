'use strict';

const registerSchema = {
    body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8, maxLength: 128 },
            role: { type: 'string', enum: ['founder', 'investor'] },
            full_name: { type: 'string', maxLength: 255 }
        }
    },
    response: {
        201: {
            type: 'object',
            properties: {
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        tier: { type: 'string' },
                        full_name: { type: 'string' },
                        created_at: { type: 'string' }
                    }
                },
                accessToken: { type: 'string' }
            }
        }
    }
};

const loginSchema = {
    body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' }
        }
    },
    response: {
        200: {
            type: 'object',
            properties: {
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        tier: { type: 'string' },
                        full_name: { type: 'string' }
                    }
                },
                accessToken: { type: 'string' }
            }
        }
    }
};

const refreshSchema = {
    body: {
        type: 'object',
        properties: {
            refreshToken: { type: 'string' }
        }
    }
};

const profileSchema = {
    response: {
        200: {
            type: 'object',
            properties: {
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        tier: { type: 'string' },
                        full_name: { type: 'string' },
                        avatar_url: { type: 'string' },
                        created_at: { type: 'string' },
                        updated_at: { type: 'string' }
                    }
                }
            }
        }
    }
};

const updateProfileSchema = {
    body: {
        type: 'object',
        properties: {
            full_name: { type: 'string', maxLength: 255 },
            avatar_url: { type: 'string', maxLength: 500 }
        }
    }
};

module.exports = {
    registerSchema,
    loginSchema,
    refreshSchema,
    profileSchema,
    updateProfileSchema
};
