'use strict';

class AppError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'AppError';
    }
}

class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super(404, `${resource} not found`);
        this.name = 'NotFoundError';
    }
}

class ValidationError extends AppError {
    constructor(message, details) {
        super(400, message, details);
        this.name = 'ValidationError';
    }
}

class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized') {
        super(401, message);
        this.name = 'UnauthorizedError';
    }
}

class ForbiddenError extends AppError {
    constructor(message = 'Forbidden') {
        super(403, message);
        this.name = 'ForbiddenError';
    }
}

class ConflictError extends AppError {
    constructor(message = 'Resource already exists') {
        super(409, message);
        this.name = 'ConflictError';
    }
}

class RateLimitError extends AppError {
    constructor(message = 'Too many requests') {
        super(429, message);
        this.name = 'RateLimitError';
    }
}

// Global error handler for Fastify
function errorHandler(error, request, reply) {
    const log = request.log || console;

    if (error instanceof AppError) {
        return reply.status(error.statusCode).send({
            error: error.name,
            message: error.message,
            details: error.details
        });
    }

    // Fastify validation errors
    if (error.validation) {
        return reply.status(400).send({
            error: 'ValidationError',
            message: 'Invalid request',
            details: error.validation
        });
    }

    // Unknown errors
    log.error({ err: error }, 'Unhandled error');
    reply.status(500).send({
        error: 'InternalServerError',
        message: process.env.NODE_ENV === 'production'
            ? 'An unexpected error occurred'
            : error.message
    });
}

module.exports = {
    AppError,
    NotFoundError,
    ValidationError,
    UnauthorizedError,
    ForbiddenError,
    ConflictError,
    RateLimitError,
    errorHandler
};
