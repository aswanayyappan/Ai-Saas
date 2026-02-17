'use strict';

/**
 * WebSocket routes for live portfolio dashboard
 * Clients connect and receive real-time updates when portfolio data changes
 */

// In-memory map of connected clients by userId
const clients = new Map(); // userId -> Set<socket>

async function wsRoutes(fastify) {
    fastify.get('/dashboard', { websocket: true }, (socket, req) => {
        // Extract user from query param token (WS can't use auth headers easily)
        const token = req.query.token;
        if (!token) {
            socket.close(4001, 'Missing token');
            return;
        }

        let user;
        try {
            user = fastify.jwt.verify(token);
        } catch (err) {
            socket.close(4001, 'Invalid token');
            return;
        }

        const userId = user.userId;
        fastify.log.info({ userId }, 'WebSocket client connected');

        // Register client
        if (!clients.has(userId)) {
            clients.set(userId, new Set());
        }
        clients.get(userId).add(socket);

        // Send welcome message
        socket.send(JSON.stringify({
            event: 'connected',
            data: { message: 'Connected to portfolio dashboard', userId }
        }));

        // Handle incoming messages (ping/pong, etc.)
        socket.on('message', (rawMsg) => {
            try {
                const msg = JSON.parse(rawMsg.toString());
                if (msg.type === 'ping') {
                    socket.send(JSON.stringify({ event: 'pong', timestamp: Date.now() }));
                }
            } catch {
                // ignore invalid messages
            }
        });

        // Cleanup on disconnect
        socket.on('close', () => {
            const userClients = clients.get(userId);
            if (userClients) {
                userClients.delete(socket);
                if (userClients.size === 0) clients.delete(userId);
            }
            fastify.log.info({ userId }, 'WebSocket client disconnected');
        });

        socket.on('error', (err) => {
            fastify.log.error({ err, userId }, 'WebSocket error');
        });
    });
}

/**
 * Broadcast event to all connected clients for a user
 */
function broadcastToUser(userId, event) {
    const userClients = clients.get(userId);
    if (!userClients) return;

    const message = JSON.stringify(event);
    for (const socket of userClients) {
        try {
            socket.send(message);
        } catch {
            // socket might be closing
        }
    }
}

/**
 * Broadcast event to all connected clients
 */
function broadcastAll(event) {
    const message = JSON.stringify(event);
    for (const [, userClients] of clients) {
        for (const socket of userClients) {
            try {
                socket.send(message);
            } catch {
                // socket might be closing
            }
        }
    }
}

module.exports = wsRoutes;
module.exports.broadcastToUser = broadcastToUser;
module.exports.broadcastAll = broadcastAll;
module.exports.clients = clients;
