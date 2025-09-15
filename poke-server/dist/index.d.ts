declare class PokeServer {
    private wss;
    private server;
    private app;
    constructor(port: number);
    private setupWebSocketHandlers;
    private handleMessage;
    private handlePoke;
    private broadcast;
    private sendMessage;
    private generateClientId;
    getStats(): {
        connectedClients: number;
        serverUptime: number;
    };
}
export default PokeServer;
//# sourceMappingURL=index.d.ts.map