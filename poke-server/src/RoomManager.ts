import { RoomId, PlayerId, Room, GameState, Game, Player } from './types';

/**
 * ルーム管理クラス
 * ルームの作成・削除・参加・退出を管理する
 */
export class RoomManager {
  private rooms: Map<RoomId, Room> = new Map();
  private playerRooms: Map<PlayerId, RoomId> = new Map();
  private games: Map<RoomId, Game> = new Map();
  private roomIdCounter: number = 1;
  private gameIdCounter: number = 1;

  /**
   * ルーム作成（サーバー側でID採番）
   * @returns 作成されたRoom
   */
  createRoom(): Room {
    const roomId: RoomId = `room_${this.roomIdCounter++}`;
    const room = { id: roomId, players: [] };
    this.rooms.set(roomId, room);
    return room;
  }

  /**
   * ルーム参加
   * @param player プレイヤーオブジェクト
   * @param roomId ルームID
   * @returns 参加成功時true
   */
  joinRoom(player: Player, roomId: RoomId): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    // 現在のルームから退出（1つのルームのみ参加可能）
    this.leaveCurrentRoom(player.id);

    // 新しいルームに参加
    room.players.push(player);
    this.playerRooms.set(player.id, roomId);
    player.currentRoom = roomId;
    return true;
  }

  /**
   * ルーム退出
   * @param playerId プレイヤーID
   * @returns 退出成功時true
   */
  leaveRoom(playerId: PlayerId): boolean {
    const roomId = this.playerRooms.get(playerId);
    if (!roomId) return false;

    const room = this.rooms.get(roomId);
    if (!room) return false;

    // プレイヤーをルームから削除
    const playerIndex = room.players.findIndex(p => p.id === playerId);
    if (playerIndex !== -1) {
      const player = room.players[playerIndex];
      player.currentRoom = undefined;
      room.players.splice(playerIndex, 1);
    }
    
    this.playerRooms.delete(playerId);

    // 空のルームを削除
    if (room.players.length === 0) {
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
  getRoomList(): Array<{ id: RoomId; memberCount: number; players: Array<{ id: PlayerId; name: string }> }> {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      memberCount: room.players.length,
      players: room.players.map(player => ({ id: player.id, name: player.name })),
    }));
  }

  /**
   * プレイヤー切断時のクリーンアップ
   * @param playerId プレイヤーID
   */
  handlePlayerDisconnect(playerId: PlayerId): void {
    this.leaveRoom(playerId);
  }

  /**
   * ルーム内のプレイヤー一覧を取得
   * @param roomId ルームID
   * @returns プレイヤー配列
   */
  getRoomPlayers(roomId: RoomId): Player[] {
    const room = this.rooms.get(roomId);
    return room ? room.players : [];
  }

  /**
   * ルーム内のプレイヤーID一覧を取得（互換性のため）
   * @param roomId ルームID
   * @returns プレイヤーID一覧
   */
  getRoomMembers(roomId: RoomId): PlayerId[] {
    const room = this.rooms.get(roomId);
    return room ? room.players.map(p => p.id) : [];
  }

  /**
   * プレイヤーが参加中のルームIDを取得
   * @param playerId プレイヤーID
   * @returns ルームID（参加していない場合はundefined）
   */
  getPlayerRoom(playerId: PlayerId): RoomId | undefined {
    return this.playerRooms.get(playerId);
  }

  /**
   * ルーム詳細情報を取得
   * @param roomId ルームID
   * @returns Room情報（存在しない場合はundefined）
   */
  getRoom(roomId: RoomId): Room | undefined {
    return this.rooms.get(roomId);
  }

  /**
   * 現在のルームから退出（内部使用）
   * @param playerId プレイヤーID
   */
  private leaveCurrentRoom(playerId: PlayerId): void {
    const currentRoomId = this.playerRooms.get(playerId);
    if (currentRoomId) {
      this.leaveRoom(playerId);
    }
  }

  /**
   * デバッグ用：現在の状態を取得
   * @returns デバッグ情報
   */
  getDebugInfo(): { roomCount: number; playerCount: number; rooms: RoomId[]; players: PlayerId[] } {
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
  startGame(roomId: RoomId): boolean {
    const room = this.rooms.get(roomId);
    if (!room || room.players.length < 2) {
      return false; // ルームが存在しないか、参加者が2人未満
    }

    // 既にゲームが存在する場合は開始しない
    if (this.games.has(roomId)) {
      return false;
    }

    // プレイヤー順序をランダムに決定
    const playerOrder = room.players.map(p => p.id).sort(() => Math.random() - 0.5);
    
    // ゲームを作成
    const gameId = `game_${this.gameIdCounter++}`;
    const game: Game = {
      id: gameId,
      roomId: roomId,
      gameState: {
        isGameActive: true,
        currentTurnPlayerId: playerOrder[0], // 最初のプレイヤーから開始
        playerOrder: playerOrder,
        hands: {} // 初期状態では空の手札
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
  getGameState(roomId: RoomId): GameState | undefined {
    const game = this.games.get(roomId);
    return game?.gameState;
  }

  /**
   * ターン終了（次のプレイヤーにターンを回す）
   * @param roomId ルームID
   * @returns ターン変更成功時true
   */
  nextTurn(roomId: RoomId): boolean {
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
  endGame(roomId: RoomId): boolean {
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
  getGame(roomId: RoomId): Game | undefined {
    return this.games.get(roomId);
  }

  /**
   * ルーム削除時のゲームクリーンアップ
   * @param roomId ルームID
   */
  private cleanupGame(roomId: RoomId): void {
    this.games.delete(roomId);
  }

  /**
   * プレイヤーをIDで検索
   * @param playerId プレイヤーID
   * @returns プレイヤーオブジェクト（存在しない場合undefined）
   */
  findPlayer(playerId: PlayerId): Player | undefined {
    for (const room of this.rooms.values()) {
      const player = room.players.find(p => p.id === playerId);
      if (player) return player;
    }
    return undefined;
  }
}