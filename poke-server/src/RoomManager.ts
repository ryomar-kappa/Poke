import {
  RoomId,
  PlayerId,
  Room,
  GameState,
  Game,
  Player,
  Card,
  PlayerState,
  WebSocketRoom,
  Deck,
} from "./types";
import { PlayZone } from "../../poke-shared/src/types";
import { CardFactory } from "./CardFactory";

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
    const playerIndex = room.players.findIndex((p) => p.id === playerId);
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
  getRoomList(): WebSocketRoom[] {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      memberCount: room.players.length,
      players: room.players.map((player) => ({
        playerId: player.id,
        playerName: player.name,
      })),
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
    return room ? room.players.map((p) => p.id) : [];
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
  getDebugInfo(): {
    roomCount: number;
    playerCount: number;
    rooms: RoomId[];
    players: PlayerId[];
  } {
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
      return false;
    }

    // プレイヤー順序をランダムに決定
    const playerOrder = room.players
      .map((p) => p.id)
      .sort(() => Math.random() - 0.5);

    // プレイヤー1とプレイヤー2の初期状態を作成
    const player1Deck = CardFactory.createSampleDeck();
    player1Deck.shuffle(); // デッキをシャッフル
    const player1Hand = player1Deck.draw(7); // 7枚ドロー
    const player1State = new PlayerState(player1Hand, player1Deck.cards);

    const player2Deck = CardFactory.createSampleDeck();
    player2Deck.shuffle(); // デッキをシャッフル
    const player2Hand = player2Deck.draw(7); // 7枚ドロー
    const player2State = new PlayerState(player2Hand, player2Deck.cards);

    // ゲームを作成
    const gameId = `game_${this.gameIdCounter++}`;
    const game: Game = {
      id: gameId,
      roomId: roomId,
      gameState: {
        isGameActive: true,
        currentTurnPlayerId: playerOrder[0], // 最初のプレイヤーから開始
        player1State: player1State,
        player2State: player2State,
      },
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
   * ターン開始時の自動ドロー処理
   * @param roomId ルームID
   * @param playerId ターンを開始するプレイヤーID
   * @returns ドローしたカード（デッキが空の場合は空配列）
   */
  private performTurnStartDraw(roomId: RoomId, playerId: PlayerId): void {
    const game = this.games.get(roomId);
    if (!game) return undefined;

    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    // プレイヤー1とプレイヤー2のどちらかを判定
    const playerIds = room.players.map((p) => p.id);
    const isPlayer1 = playerIds[0] === playerId;

    const playerState = isPlayer1
      ? game.gameState.player1State
      : game.gameState.player2State;

    // PlayerStateのdrawメソッドを使用
    playerState.draw();

    return;
  }

  /**
   * ターン終了（次のプレイヤーにターンを回す）
   * @param roomId ルームID
   * @returns ターン変更成功時true
   */
  /**
   * カードをプレイ（手札からバトル場に出す）（後方互換性のため保持）
   * @param roomId ルームID
   * @param playerId プレイヤーID  
   * @param cardIndex 手札のカードインデックス
   * @returns プレイ成功時true
   */
  playCard(roomId: RoomId, playerId: PlayerId, cardIndex: number): boolean {
    return this.playCardToZone(roomId, playerId, cardIndex, 'battlefield');
  }

  /**
   * カードをバトル場またはベンチにプレイ
   * @param roomId ルームID
   * @param playerId プレイヤーID
   * @param cardIndex 手札のカードインデックス
   * @param targetZone 配置先ゾーン
   * @param benchIndex ベンチの場合のインデックス（0-4）
   * @returns プレイ成功時true
   */
  playCardToZone(roomId: RoomId, playerId: PlayerId, cardIndex: number, targetZone: PlayZone, benchIndex?: number): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;

    const room = this.rooms.get(roomId);
    if (!room) return false;

    // プレイヤー1とプレイヤー2のどちらかを判定
    const playerIds = room.players.map(p => p.id);
    const isPlayer1 = playerIds[0] === playerId;

    const playerState = isPlayer1 
      ? game.gameState.player1State 
      : game.gameState.player2State;

    // カードをプレイ
    const playedCard = playerState.playCardToZone(cardIndex, targetZone, benchIndex);
    
    const zoneText = targetZone === 'battlefield' ? 'battlefield' : `bench slot ${benchIndex}`;
    console.log(`🎴 Player ${playerId} played card: ${playedCard?.name} from index ${cardIndex} to ${zoneText}`);
    return playedCard !== null;
  }

  nextTurn(roomId: RoomId): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;

    const room = this.rooms.get(roomId);
    if (!room) return false;

    const playerIds = room.players.map((p) => p.id);
    const currentIndex = playerIds.indexOf(game.gameState.currentTurnPlayerId);
    const nextIndex = (currentIndex + 1) % playerIds.length;
    const nextPlayerId = playerIds[nextIndex];

    // ターンを変更
    game.gameState.currentTurnPlayerId = nextPlayerId;

    // 新しいターンのプレイヤーに1枚ドローさせる
    this.performTurnStartDraw(roomId, nextPlayerId);

    console.log(
      `🔄 Turn changed from ${playerIds[currentIndex]} to ${nextPlayerId}`
    );
    return true;
  }

  /**
   * プレイヤーのターンを終了
   * @param roomId ルームID
   * @param playerId 現在のプレイヤーID
   * @returns ターン終了成功時true
   */
  endPlayerTurn(roomId: RoomId, playerId: PlayerId): boolean {
    // 次のプレイヤーにターンを回す（自動ドロー含む）
    return this.nextTurn(roomId);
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
      const player = room.players.find((p) => p.id === playerId);
      if (player) return player;
    }
    return undefined;
  }
}
