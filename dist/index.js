"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const WebSocket = __importStar(require("ws"));
const http_1 = require("http");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const swagger_1 = require("./swagger");
const PORT = process.env.PORT || 8080;
class PokeServer {
    constructor(port) {
        // Express アプリケーション設定
        this.app = (0, express_1.default)();
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        // Swagger UI設定
        this.app.use('/api-docs', swagger_1.swaggerUi.serve, swagger_1.swaggerUi.setup(swagger_1.swaggerSpec, swagger_1.swaggerOptions));
        // ルートエンドポイント
        this.app.get('/', (req, res) => {
            res.json({
                message: 'Poke Server API',
                documentation: `http://localhost:${port}/api-docs`,
                websocket: `ws://localhost:${port}`
            });
        });
        // HTTPサーバー作成
        this.server = (0, http_1.createServer)(this.app);
        // WebSocketサーバー設定
        this.wss = new WebSocket.Server({ server: this.server });
        this.setupWebSocketHandlers();
        this.server.listen(port, () => {
            console.log(`🚀 Poke Server running on port ${port}`);
            console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
            console.log(`🔌 WebSocket: ws://localhost:${port}`);
        });
    }
    setupWebSocketHandlers() {
        this.wss.on('connection', (ws, req) => {
            const clientId = this.generateClientId();
            console.log(`🔌 Client connected: ${clientId}`);
            ws.on('message', (data) => {
                this.handleMessage(ws, clientId, data);
            });
            ws.on('close', (code, reason) => {
                console.log(`🔌 Client disconnected: ${clientId} (${code})`);
            });
            ws.on('error', (error) => {
                console.error(`❌ WebSocket error for ${clientId}:`, error);
            });
            // Send welcome message
            this.sendMessage(ws, {
                type: 'welcome',
                clientId: clientId,
                message: 'Connected to Poke Server'
            });
        });
    }
    handleMessage(ws, clientId, data) {
        try {
            const message = JSON.parse(data.toString());
            console.log(`📨 Message from ${clientId}:`, message);
            switch (message.type) {
                case 'poke':
                    this.handlePoke(ws, clientId, message);
                    break;
                case 'ping':
                    this.sendMessage(ws, { type: 'pong', timestamp: Date.now() });
                    break;
                case 'broadcast':
                    this.broadcast(message.payload, clientId);
                    break;
                default:
                    this.sendMessage(ws, {
                        type: 'error',
                        message: `Unknown message type: ${message.type}`
                    });
            }
        }
        catch (error) {
            console.error(`❌ Failed to parse message from ${clientId}:`, error);
            this.sendMessage(ws, {
                type: 'error',
                message: 'Invalid JSON format'
            });
        }
    }
    handlePoke(ws, clientId, message) {
        const response = {
            type: 'poke_response',
            from: clientId,
            target: message.target || 'server',
            message: message.message || 'poke!',
            timestamp: Date.now()
        };
        if (message.target === 'all') {
            this.broadcast(response, clientId);
        }
        else {
            this.sendMessage(ws, response);
        }
    }
    broadcast(message, excludeClientId) {
        this.wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                this.sendMessage(client, {
                    ...message,
                    type: 'broadcast',
                    from: excludeClientId,
                    timestamp: Date.now()
                });
            }
        });
    }
    sendMessage(ws, message) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }
    generateClientId() {
        return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getStats() {
        return {
            connectedClients: this.wss.clients.size,
            serverUptime: process.uptime()
        };
    }
}
// Start the server
const pokeServer = new PokeServer(Number(PORT));
// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('🛑 SIGINT received, shutting down gracefully...');
    process.exit(0);
});
exports.default = PokeServer;
//# sourceMappingURL=index.js.map