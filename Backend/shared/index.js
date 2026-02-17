'use strict';

const db = require('./plugins/db');
const redis = require('./plugins/redis');
const rabbitmq = require('./plugins/rabbitmq');
const auth = require('./plugins/auth');
const correlation = require('./plugins/correlation');
const logger = require('./utils/logger');
const errors = require('./utils/errors');

module.exports = {
    db,
    redis,
    rabbitmq,
    auth,
    correlation,
    logger,
    errors
};
