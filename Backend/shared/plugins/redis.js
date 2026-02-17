'use strict';

const fp = require('fastify-plugin');
const Redis = require('ioredis');

async function redisPlugin(fastify, opts) {
    const redis = new Redis(opts.url || process.env.REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryDelayOnFailover: 100,
        lazyConnect: false,
        enableReadyCheck: true
    });

    redis.on('connect', () => {
        fastify.log.info('Redis connected');
    });

    redis.on('error', (err) => {
        fastify.log.error({ err }, 'Redis error');
    });

    // Create a separate subscriber instance for pub/sub
    const subscriber = new Redis(opts.url || process.env.REDIS_URL);

    fastify.decorate('redis', redis);
    fastify.decorate('redisSub', subscriber);

    // Cache helpers
    fastify.decorate('cache', {
        async get(key) {
            const data = await redis.get(key);
            return data ? JSON.parse(data) : null;
        },
        async set(key, value, ttlSeconds) {
            const serialized = JSON.stringify(value);
            if (ttlSeconds) {
                await redis.setex(key, ttlSeconds, serialized);
            } else {
                await redis.set(key, serialized);
            }
        },
        async del(key) {
            await redis.del(key);
        },
        async exists(key) {
            return await redis.exists(key);
        }
    });

    // Rate limit helper (sliding window)
    fastify.decorate('rateLimit', {
        async check(userId, windowSeconds, maxRequests, prefix = 'rate_limit') {
            const now = Math.floor(Date.now() / 1000);
            const windowStart = now - windowSeconds;
            const key = `${prefix}:${userId}`;

            const pipeline = redis.pipeline();
            pipeline.zremrangebyscore(key, 0, windowStart);
            pipeline.zadd(key, now, `${now}:${Math.random()}`);
            pipeline.zcard(key);
            pipeline.expire(key, windowSeconds);
            const results = await pipeline.exec();

            const currentCount = results[2][1];
            return {
                allowed: currentCount <= maxRequests,
                remaining: Math.max(0, maxRequests - currentCount),
                resetAt: now + windowSeconds
            };
        }
    });

    fastify.addHook('onClose', async () => {
        fastify.log.info('Closing Redis connections');
        await subscriber.quit();
        await redis.quit();
    });
}

module.exports = fp(redisPlugin, {
    name: 'strategux-redis',
    fastify: '4.x'
});
