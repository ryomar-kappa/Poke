import { RoomId, PlayerId, Room, GameState, Game } from './types';
/**
 * ルーム管理クラス
 * ルームの作成・削除・参加・退出を管理する
 */
export declare class RoomManager {
    private rooms;
    private playerRooms;
    private games;
    private roomIdCounter;
    private gameIdCounter;
    /**
     * ルーム作成（サーバー側でID採番）
     * @returns 作成されたRoom
     */
    createRoom(): Room;
    /**
     * ルーム参加
     * @param playerId プレイヤーID
     * @param roomId ルームID
     * @returns 参加成功時true
     */
    joinRoom(playerId: PlayerId, roomId: RoomId): boolean;
    /**
     * ルーム退出
     * @param playerId プレイヤーID
     * @returns 退出成功時true
     */
    leaveRoom(playerId: PlayerId): boolean;
    /**
     * ルーム一覧取得
     * @returns ルーム一覧（IDとメンバー数）
     */
    getRoomList(): Array<{
        id: RoomId;
        memberCount: number;
    }>;
    /**
     * プレイヤー切断時のクリーンアップ
     * @param playerId プレイヤーID
     */
    handlePlayerDisconnect(playerId: PlayerId): void;
    /**
     * ルーム内のプレイヤー一覧を取得
     * @param roomId ルームID
     * @returns プレイヤーID一覧
     */
    getRoomMembers(roomId: RoomId): PlayerId[];
    /**
     * プレイヤーが参加中のルームIDを取得
     * @param playerId プレイヤーID
     * @returns ルームID（参加していない場合はundefined）
     */
    getPlayerRoom(playerId: PlayerId): RoomId | undefined;
    /**
     * ルーム詳細情報を取得
     * @param roomId ルームID
     * @returns Room情報（存在しない場合はundefined）
     */
    getRoom(roomId: RoomId): Room | undefined;
    /**
     * 現在のルームから退出（内部使用）
     * @param playerId プレイヤーID
     */
    private leaveCurrentRoom;
    /**
     * デバッグ用：現在の状態を取得
     * @returns デバッグ情報
     */
    getDebugInfo(): {
        roomCount: number;
        playerCount: number;
        rooms: RoomId[];
        players: PlayerId[];
    };
    /**
     * ゲーム開始
     * @param roomId ルームID
     * @returns ゲーム開始成功時true
     */
    startGame(roomId: RoomId): boolean;
    /**
     * ゲーム状態を取得
     * @param roomId ルームID
     * @returns ゲーム状態（存在しない場合undefined）
     */
    getGameState(roomId: RoomId): GameState | undefined;
    /**
     * ターン終了（次のプレイヤーにターンを回す）
     * @param roomId ルームID
     * @returns ターン変更成功時true
     */
    nextTurn(roomId: RoomId): boolean;
    /**
     * ゲーム終了
     * @param roomId ルームID
     * @returns ゲーム終了成功時true
     */
    endGame(roomId: RoomId): boolean;
    /**
     * ゲーム情報を取得
     * @param roomId ルームID
     * @returns ゲーム情報（存在しない場合undefined）
     */
    getGame(roomId: RoomId): Game | undefined;
    /**
     * ルーム削除時のゲームクリーンアップ
     * @param roomId ルームID
     */
    private cleanupGame;
}
//# sourceMappingURL=RoomManager.d.ts.map