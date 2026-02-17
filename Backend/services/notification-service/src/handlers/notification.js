'use strict';

// ─── Get Notifications ──────────────────────────────────

async function getNotifications(request, reply) {
    const { Notification } = this.models;
    const { userId } = request.user;
    const { unread_only, limit = 20, offset = 0 } = request.query;

    const query = { user_id: userId };

    if (unread_only) {
        query.read = false;
    }

    const [notifications, total] = await Promise.all([
        Notification.find(query)
            .sort({ created_at: -1 })
            .skip(offset)
            .limit(limit)
            .lean(),
        Notification.countDocuments(query)
    ]);

    return reply.send({
        notifications,
        total,
        limit,
        offset
    });
}

// ─── Unread Count ───────────────────────────────────────

async function getUnreadCount(request, reply) {
    const { Notification } = this.models;
    const count = await Notification.countDocuments({
        user_id: request.user.userId,
        read: false
    });
    return reply.send({ unread: count });
}

// ─── Mark Read ──────────────────────────────────────────

async function markRead(request, reply) {
    const { Notification } = this.models;
    const notification = await Notification.findOneAndUpdate(
        { _id: request.params.notificationId, user_id: request.user.userId },
        { $set: { read: true } },
        { new: true }
    ).lean();

    if (!notification) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Notification not found' });
    }
    return reply.send({ message: 'Marked as read' });
}

async function markAllRead(request, reply) {
    const { Notification } = this.models;
    await Notification.updateMany(
        { user_id: request.user.userId, read: false },
        { $set: { read: true } }
    );
    return reply.send({ message: 'All notifications marked as read' });
}

// ─── Delete ─────────────────────────────────────────────

async function deleteNotification(request, reply) {
    const { Notification } = this.models;
    const notification = await Notification.findOneAndDelete({
        _id: request.params.notificationId,
        user_id: request.user.userId
    }).lean();

    if (!notification) {
        return reply.status(404).send({ error: 'NotFoundError', message: 'Notification not found' });
    }
    return reply.send({ message: 'Notification deleted' });
}

// ─── SSE Stream ─────────────────────────────────────────

async function streamNotifications(request, reply) {
    const { userId } = request.user;
    const channelKey = `notifications:${userId}`;

    // SSE headers
    reply.raw.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
    });

    reply.raw.write(`event: connected\ndata: ${JSON.stringify({ userId })}\n\n`);

    // Subscribe to Redis pub/sub for this user's notifications
    const subscriber = this.redisSub.duplicate();
    await subscriber.subscribe(channelKey);

    let isAlive = true;

    const heartbeat = setInterval(() => {
        if (isAlive) reply.raw.write(`:heartbeat\n\n`);
    }, 15000);

    const timeout = setTimeout(() => cleanup('timeout'), 10 * 60 * 1000); // 10 min

    subscriber.on('message', (channel, message) => {
        if (!isAlive) return;
        try {
            reply.raw.write(`event: notification\ndata: ${message}\n\n`);
        } catch {
            // connection closed
        }
    });

    function cleanup(reason) {
        if (!isAlive) return;
        isAlive = false;
        clearInterval(heartbeat);
        clearTimeout(timeout);
        subscriber.unsubscribe(channelKey).catch(() => { });
        subscriber.quit().catch(() => { });
        try { reply.raw.end(); } catch { /* already closed */ }
    }

    request.raw.on('close', () => cleanup('client_disconnect'));
    request.raw.on('error', () => cleanup('client_error'));
}

module.exports = {
    getNotifications,
    getUnreadCount,
    markRead,
    markAllRead,
    deleteNotification,
    streamNotifications
};
