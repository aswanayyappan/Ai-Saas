'use strict';

const fp = require('fastify-plugin');
const amqplib = require('amqplib');

const EXCHANGES = {
    AI_JOBS: 'strategux.ai.jobs',
    EVENTS: 'strategux.events',
    DLX: 'strategux.dlx'
};

const QUEUES = {
    AI_ANALYSIS: 'ai.analysis',
    AI_INVESTOR: 'ai.investor',
    EVENTS_NOTIFY: 'events.notify',
    EVENTS_PORTFOLIO: 'events.portfolio',
    AI_DEADLETTER: 'ai.deadletter'
};

const ROUTING_KEYS = {
    ANALYSIS: 'analysis',
    INVESTOR: 'investor',
    DEADLETTER: 'deadletter'
};

async function rabbitmqPlugin(fastify, opts) {
    const url = opts.url || process.env.RABBITMQ_URL;
    let connection;
    let channel;

    async function connect() {
        connection = await amqplib.connect(url);
        channel = await connection.createConfirmChannel();
        channel.prefetch(opts.prefetch || 5);

        connection.on('error', (err) => {
            fastify.log.error({ err }, 'RabbitMQ connection error');
        });

        connection.on('close', () => {
            fastify.log.warn('RabbitMQ connection closed, reconnecting in 5s...');
            setTimeout(connect, 5000);
        });

        fastify.log.info('RabbitMQ connected');
    }

    await connect();

    // Setup exchanges and queues
    async function setupTopology() {
        // Exchanges
        await channel.assertExchange(EXCHANGES.AI_JOBS, 'direct', { durable: true });
        await channel.assertExchange(EXCHANGES.EVENTS, 'fanout', { durable: true });
        await channel.assertExchange(EXCHANGES.DLX, 'direct', { durable: true });

        // Dead letter queue
        await channel.assertQueue(QUEUES.AI_DEADLETTER, {
            durable: true
        });
        await channel.bindQueue(QUEUES.AI_DEADLETTER, EXCHANGES.DLX, ROUTING_KEYS.DEADLETTER);

        // AI Analysis queue
        await channel.assertQueue(QUEUES.AI_ANALYSIS, {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': EXCHANGES.DLX,
                'x-dead-letter-routing-key': ROUTING_KEYS.DEADLETTER,
                'x-message-ttl': 1800000, // 30 min
                'x-max-priority': 10
            }
        });
        await channel.bindQueue(QUEUES.AI_ANALYSIS, EXCHANGES.AI_JOBS, ROUTING_KEYS.ANALYSIS);

        // AI Investor queue
        await channel.assertQueue(QUEUES.AI_INVESTOR, {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': EXCHANGES.DLX,
                'x-dead-letter-routing-key': ROUTING_KEYS.DEADLETTER,
                'x-message-ttl': 1800000,
                'x-max-priority': 10
            }
        });
        await channel.bindQueue(QUEUES.AI_INVESTOR, EXCHANGES.AI_JOBS, ROUTING_KEYS.INVESTOR);

        // Event queues (fanout — no routing key)
        await channel.assertQueue(QUEUES.EVENTS_NOTIFY, { durable: true });
        await channel.bindQueue(QUEUES.EVENTS_NOTIFY, EXCHANGES.EVENTS, '');

        await channel.assertQueue(QUEUES.EVENTS_PORTFOLIO, { durable: true });
        await channel.bindQueue(QUEUES.EVENTS_PORTFOLIO, EXCHANGES.EVENTS, '');

        fastify.log.info('RabbitMQ topology setup complete');
    }

    await setupTopology();

    // Publish to direct exchange
    function publishToQueue(routingKey, message, options = {}) {
        const msgBuffer = Buffer.from(JSON.stringify(message));
        return new Promise((resolve, reject) => {
            channel.publish(
                EXCHANGES.AI_JOBS,
                routingKey,
                msgBuffer,
                {
                    persistent: true,
                    priority: message.priority || 1,
                    contentType: 'application/json',
                    headers: {
                        'x-correlation-id': options.correlationId || '',
                        'x-retry-count': options.retryCount || 0
                    },
                    ...options
                },
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

    // Publish to fanout exchange (events)
    function publishEvent(event, options = {}) {
        const msgBuffer = Buffer.from(JSON.stringify(event));
        return new Promise((resolve, reject) => {
            channel.publish(
                EXCHANGES.EVENTS,
                '',
                msgBuffer,
                {
                    persistent: true,
                    contentType: 'application/json',
                    headers: {
                        'x-correlation-id': options.correlationId || ''
                    }
                },
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

    // Consume from a queue
    function consume(queueName, handler, options = {}) {
        return channel.consume(queueName, async (msg) => {
            if (!msg) return;
            try {
                const content = JSON.parse(msg.content.toString());
                await handler(content, msg);
                channel.ack(msg);
            } catch (err) {
                fastify.log.error({ err, queue: queueName }, 'Message processing failed');
                const retryCount = (msg.properties.headers['x-retry-count'] || 0);
                if (retryCount < 3) {
                    // Nack and requeue with delay
                    channel.nack(msg, false, false); // goes to DLX
                } else {
                    channel.ack(msg); // give up after 3 retries
                    fastify.log.error({ queue: queueName, retryCount }, 'Message exceeded max retries');
                }
            }
        }, { noAck: false, ...options });
    }

    fastify.decorate('rabbit', {
        channel,
        connection,
        publishToQueue,
        publishEvent,
        consume,
        EXCHANGES,
        QUEUES,
        ROUTING_KEYS
    });

    fastify.addHook('onClose', async () => {
        fastify.log.info('Closing RabbitMQ connection');
        try {
            await channel.close();
            await connection.close();
        } catch (err) {
            // already closed
        }
    });
}

module.exports = fp(rabbitmqPlugin, {
    name: 'strategux-rabbitmq',
    fastify: '4.x'
});

module.exports.EXCHANGES = EXCHANGES;
module.exports.QUEUES = QUEUES;
module.exports.ROUTING_KEYS = ROUTING_KEYS;
