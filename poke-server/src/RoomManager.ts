import { RoomId, PlayerId, Room } from './types';

/**
 * ルーム管理クラス
 * ルームの作成・削除・参加・退出を管理する
 */
export class RoomManager {
  private rooms: Map<RoomId, Room> = new Map();
  private playerRooms: Map<PlayerId, RoomId> = new Map();
  private roomIdCounter: number = 1;

  /**
   * ルーム作成（サーバー側でID採番）
   * @returns 作成されたRoom
   */
  createRoom(): Room {
    const roomId: RoomId = `room_${this.roomIdCounter++}`;
    const room = { id: roomId, members: new Set<PlayerId>() };
    this.rooms.set(roomId, room);
    return room;
  }

  /**
   * ルーム参加
   * @param playerId プレイヤーID
   * @param roomId ルームID
   * @returns 参加成功時true
   */
  joinRoom(playerId: PlayerId, roomId: RoomId): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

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
  leaveRoom(playerId: PlayerId): boolean {
    const roomId = this.playerRooms.get(playerId);
    if (!roomId) return false;

    const room = this.rooms.get(roomId);
    if (!room) return false;

    room.members.delete(playerId);
    this.playerRooms.delete(playerId);

    // 空のルームを削除
    if (room.members.size === 0) {
      this.rooms.delete(roomId);
    }

    return true;
  }

  /**
   * ルーム一覧取得
   * @returns ルーム一覧（IDとメンバー数）
   */
  getRoomList(): Array<{ id: RoomId; memberCount: number }> {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      memberCount: room.members.size,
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
   * @returns プレイヤーID一覧
   */
  getRoomMembers(roomId: RoomId): PlayerId[] {
    const room = this.rooms.get(roomId);
    return room ? Array.from(room.members) : [];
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
}