"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomManager = void 0;
/**
 * ルーム管理クラス
 * ルームの作成・削除・参加・退出を管理する
 */
class RoomManager {
    constructor() {
        this.rooms = new Map();
        this.playerRooms = new Map();
        this.games = new Map();
        this.roomIdCounter = 1;
        this.gameIdCounter = 1;
    }
    /**
     * ルーム作成（サーバー側でID採番）
     * @returns 作成されたRoom
     */
    createRoom() {
        const roomId = `room_${this.roomIdCounter++}`;
        const room = { id: roomId, members: new Set() };
        this.rooms.set(roomId, room);
        return room;
    }
    /**
     * ルーム参加
     * @param playerId プレイヤーID
     * @param roomId ルームID
     * @returns 参加成功時true
     */
    joinRoom(playerId, roomId) {
        const room = this.rooms.get(roomId);
        if (!room)
            return false;
        // 現在のルームから退出（1つのルームのみ参加可能）
        this.leaveCurrentRoom(playerId);
        // 新しいルームに参加
        room.members.add(playerId);
        this.playerRooms.set(playerId, roomId);
        return true;
    }
    /**
     * ルーム退出
     * @param playerId プレイヤーID
     * @returns 退出成功時true
     */
    leaveRoom(playerId) {
        const roomId = this.playerRooms.get(playerId);
        if (!roomId)
            return false;
        const room = this.rooms.get(roomId);
        if (!room)
            return false;
        room.members.delete(playerId);
        this.playerRooms.delete(playerId);
        // 空のルームを削除
        if (room.members.size === 0) {
            this.rooms.delete(roomId);
            // ゲームもクリーンアップ
            this.cleanupGame(roomId);
        }
        return true;
    }
    /**
     * ルーム一覧取得
     * @returns ルーム一覧（IDとメンバー数）
     */
    getRoomList() {
        return Array.from(this.rooms.values()).map((room) => ({
            id: room.id,
            memberCount: room.members.size,
        }));
    }
    /**
     * プレイヤー切断時のクリーンアップ
     * @param playerId プレイヤーID
     */
    handlePlayerDisconnect(playerId) {
        this.leaveRoom(playerId);
    }
    /**
     * ルーム内のプレイヤー一覧を取得
     * @param roomId ルームID
     * @returns プレイヤーID一覧
     */
    getRoomMembers(roomId) {
        const room = this.rooms.get(roomId);
        return room ? Array.from(room.members) : [];
    }
    /**
     * プレイヤーが参加中のルームIDを取得
     * @param playerId プレイヤーID
     * @returns ルームID（参加していない場合はundefined）
     */
    getPlayerRoom(playerId) {
        return this.playerRooms.get(playerId);
    }
    /**
     * ルーム詳細情報を取得
     * @param roomId ルームID
     * @returns Room情報（存在しない場合はundefined）
     */
    getRoom(roomId) {
        return this.rooms.get(roomId);
    }
    /**
     * 現在のルームから退出（内部使用）
     * @param playerId プレイヤーID
     */
    leaveCurrentRoom(playerId) {
        const currentRoomId = this.playerRooms.get(playerId);
        if (currentRoomId) {
            this.leaveRoom(playerId);
        }
    }
    /**
     * デバッグ用：現在の状態を取得
     * @returns デバッグ情報
     */
    getDebugInfo() {
        return {
            roomCount: this.rooms.size,
            playerCount: this.playerRooms.size,
            rooms: Array.from(this.rooms.keys()),
            players: Array.from(this.playerRooms.keys()),
        };
    }
    /**
     * ゲーム開始
     * @param roomId ルームID
     * @returns ゲーム開始成功時true
     */
    startGame(roomId) {
        const room = this.rooms.get(roomId);
        if (!room || room.members.size < 2) {
            return false; // ルームが存在しないか、参加者が2人未満
        }
        // 既にゲームが存在する場合は開始しない
        if (this.games.has(roomId)) {
            return false;
        }
        // プレイヤー順序をランダムに決定
        const playerOrder = Array.from(room.members).sort(() => Math.random() - 0.5);
        // ゲームを作成
        const gameId = `game_${this.gameIdCounter++}`;
        const game = {
            id: gameId,
            roomId: roomId,
            gameState: {
                isGameActive: true,
                currentTurnPlayerId: playerOrder[0], // 最初のプレイヤーから開始
                playerOrder: playerOrder
            }
        };
        this.games.set(roomId, game);
        return true;
    }
    /**
     * ゲーム状態を取得
     * @param roomId ルームID
     * @returns ゲーム状態（存在しない場合undefined）
     */
    getGameState(roomId) {
        const game = this.games.get(roomId);
        return game?.gameState;
    }
    /**
     * ターン終了（次のプレイヤーにターンを回す）
     * @param roomId ルームID
     * @returns ターン変更成功時true
     */
    nextTurn(roomId) {
        const game = this.games.get(roomId);
        if (!game || !game.gameState.isGameActive) {
            return false;
        }
        const { playerOrder, currentTurnPlayerId } = game.gameState;
        const currentIndex = playerOrder.indexOf(currentTurnPlayerId);
        const nextIndex = (currentIndex + 1) % playerOrder.length;
        game.gameState.currentTurnPlayerId = playerOrder[nextIndex];
        return true;
    }
    /**
     * ゲーム終了
     * @param roomId ルームID
     * @returns ゲーム終了成功時true
     */
    endGame(roomId) {
        const game = this.games.get(roomId);
        if (!game) {
            return false;
        }
        game.gameState.isGameActive = false;
        // ゲームを削除
        this.games.delete(roomId);
        return true;
    }
    /**
     * ゲーム情報を取得
     * @param roomId ルームID
     * @returns ゲーム情報（存在しない場合undefined）
     */
    getGame(roomId) {
        return this.games.get(roomId);
    }
    /**
     * ルーム削除時のゲームクリーンアップ
     * @param roomId ルームID
     */
    cleanupGame(roomId) {
        this.games.delete(roomId);
    }
}
exports.RoomManager = RoomManager;
//# sourceMappingURL=RoomManager.js.map