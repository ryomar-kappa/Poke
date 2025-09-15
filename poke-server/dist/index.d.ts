declare class PokeServer {
    private wss;
    private server;
    private app;
    private roomManager;
    private playerConnections;
    constructor(port: number);
    private setupWebSocketHandlers;
    private handleMessage;
    private broadcast;
    private sendMessage;
    private generateClientId;
    getStats(): {
        connectedClients: number;
        serverUptime: number;
    };
    private handleCreateRoom;
    private handleGetRooms;
    private handleJoinRoom;
    private handleLeaveRoom;
    private broadcastRoomUpdate;
    private broadcastToRoom;
    private broadcastPlayerJoined;
    private handleStartGame;
}
export default PokeServer;
//# sourceMappingURL=index.d.ts.map