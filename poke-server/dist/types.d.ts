import * as WebSocket from 'ws';
export type RoomId = string;
export type PlayerId = string;
export interface Room {
    id: RoomId;
    members: Set<PlayerId>;
}
export interface GameState {
    isGameActive: boolean;
    currentTurnPlayerId: PlayerId;
    playerOrder: PlayerId[];
}
export interface Game {
    id: string;
    roomId: RoomId;
    gameState: GameState;
}
export interface Player {
    id: PlayerId;
    ws: WebSocket;
    currentRoom?: RoomId;
}
export interface ClientToServerMessage {
    type: 'ping' | 'create_room' | 'get_rooms' | 'join_room' | 'leave_room' | 'start_game';
    roomId?: RoomId;
}
export type ServerToClientMessage = WelcomeMessage | PongMessage | RoomCreatedMessage | RoomJoinedMessage | PlayerJoinedMessage | RoomsUpdateMessage | GameStartedMessage | ErrorMessage;
export interface WelcomeMessage {
    type: 'welcome';
    clientId: PlayerId;
    message: string;
}
export interface PongMessage {
    type: 'pong';
    timestamp: number;
}
export interface RoomCreatedMessage {
    type: 'room_created';
    roomId: RoomId;
}
export interface RoomJoinedMessage {
    type: 'room_joined';
    roomId: RoomId;
}
export interface PlayerJoinedMessage {
    type: 'player_joined';
    myPlayerId: PlayerId;
    joinedPlayerId: PlayerId;
    roomId: RoomId;
    memberCount: number;
}
export interface RoomsUpdateMessage {
    type: 'rooms_update';
    rooms: Array<{
        id: RoomId;
        memberCount: number;
    }>;
}
export interface GameStartedMessage {
    type: 'game_started';
    roomId: RoomId;
    playerIds: PlayerId[];
    gameState: GameState;
}
export interface ErrorMessage {
    type: 'error';
    message: string;
}
//# sourceMappingURL=types.d.ts.map