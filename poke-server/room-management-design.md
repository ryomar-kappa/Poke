# 最小構成ルーム管理システム設計書

## 概要

現在の PokeServer にシンプルなルーム管理機能を追加する最小構成の設計提案です。必要最低限の機能でルーム作成とリアルタイム更新を実現します。

## システム要件（最小構成）

### 機能要件

1. **ルーム作成**: クライアントが新しいルームを作成可能
2. **ルーム参加・退出**: クライアントがルームに参加・退出可能
3. **リアルタイム更新**: ルーム一覧の即座な全クライアント通知
4. **ルーム一覧取得**: 現在利用可能なルーム一覧の取得

### 制約事項

- メモリベース（永続化なし）
- ルームは空になったら自動削除
- プレイヤーは 1 つのルームのみ参加可能

## データ構造設計（最小構成）

### 型定義

```typescript
type RoomId = string;
type PlayerId = string;
```

### Room Entity

```typescript
interface Room {
  id: RoomId; // 一意のルーム識別子
  members: Set<PlayerId>; // 参加者のプレイヤーIDセット
}
```

### Player 拡張

```typescript
interface Player {
  id: PlayerId; // プレイヤー識別子
  ws: WebSocket; // WebSocket接続
  currentRoom?: RoomId; // 現在参加中のルームID（オプション）
}
```

## メッセージプロトコル（最小構成）

### プレイヤー → サーバー

#### 1. ルーム作成

```json
{
  "type": "create_room"
}
```

#### 2. ルーム一覧取得

```json
{
  "type": "get_rooms"
}
```

#### 3. ルーム参加

```json
{
  "type": "join_room",
  "roomId": "room_001"
}
```

#### 4. ルーム退出

```json
{
  "type": "leave_room"
}
```

### サーバー → プレイヤー

#### 1. ルーム一覧更新（全プレイヤー）

```json
{
  "type": "rooms_update",
  "rooms": [
    {
      "id": "room_001",
      "memberCount": 3
    },
    {
      "id": "room_002",
      "memberCount": 1
    }
  ]
}
```

#### 2. ルーム作成成功

```json
{
  "type": "room_created",
  "roomId": "room_001"
}
```

#### 3. ルーム参加成功

```json
{
  "type": "room_joined",
  "roomId": "room_001"
}
```

#### 4. プレイヤー参加通知（ルーム内）

```json
{
  "type": "player_joined",
  "playerId": "player_123",
  "roomId": "room_001",
  "memberCount": 4
}
```

#### 5. エラーレスポンス

```json
{
  "type": "error",
  "message": "Room not found"
}
```

## 実装設計（最小構成）

### RoomManager クラス

```typescript
class RoomManager {
  private rooms: Map<RoomId, Room> = new Map();
  private playerRooms: Map<PlayerId, RoomId> = new Map();
  private roomIdCounter: number = 1;

  // ルーム作成（サーバー側でID採番）
  createRoom(): Room {
    const roomId: RoomId = `room_${this.roomIdCounter++}`;
    const room = { id: roomId, members: new Set<PlayerId>() };
    this.rooms.set(roomId, room);
    return room;
  }

  // ルーム参加
  joinRoom(playerId: PlayerId, roomId: RoomId): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;

    // 新しいルームに参加
    room.members.add(playerId);
    this.playerRooms.set(playerId, roomId);
    return true;
  }

  // ルーム退出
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

  // ルーム一覧取得
  getRoomList(): Array<{ id: RoomId; memberCount: number }> {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      memberCount: room.members.size,
    }));
  }

  // プレイヤー切断時のクリーンアップ
  handlePlayerDisconnect(playerId: PlayerId): void {
    this.leaveRoom(playerId);
  }

  // ルーム内のプレイヤー一覧を取得
  getRoomMembers(roomId: RoomId): PlayerId[] {
    const room = this.rooms.get(roomId);
    return room ? Array.from(room.members) : [];
  }

  private leaveCurrentRoom(playerId: PlayerId): void {
    const currentRoomId = this.playerRooms.get(playerId);
    if (currentRoomId) {
      this.leaveRoom(playerId);
    }
  }
}
```

## 既存コード統合

### index.ts への追加

```typescript
class PokeServer {
  private roomManager: RoomManager = new RoomManager();
  private playerConnections: Map<PlayerId, WebSocket> = new Map();

  private handleMessage(ws: WebSocket, playerId: PlayerId, data: WebSocket.Data): void {
    // 既存のswitch文に追加
    case 'create_room':
      this.handleCreateRoom(ws, playerId, message);
      break;
    case 'get_rooms':
      this.handleGetRooms(ws, playerId);
      break;
    case 'join_room':
      this.handleJoinRoom(ws, playerId, message);
      break;
    case 'leave_room':
      this.handleLeaveRoom(ws, playerId);
      break;
  }

  private handleCreateRoom(ws: WebSocket, playerId: PlayerId, message: any): void {
    const room = this.roomManager.createRoom();
    this.sendMessage(ws, { type: 'room_created', roomId: room.id });
    this.broadcastRoomUpdate();
  }

  private handleGetRooms(ws: WebSocket, playerId: PlayerId): void {
    const rooms = this.roomManager.getRoomList();
    this.sendMessage(ws, { type: 'rooms_update', rooms });
  }

  private handleJoinRoom(ws: WebSocket, playerId: PlayerId, message: any): void {
    const roomId = message.roomId as RoomId;
    const success = this.roomManager.joinRoom(playerId, roomId);
    if (success) {
      // 参加者に成功通知
      this.sendMessage(ws, { type: 'room_joined', roomId: roomId });
      
      // ルーム内の他のプレイヤーに参加通知
      this.broadcastToRoom(roomId, {
        type: 'player_joined',
        playerId: playerId,
        roomId: roomId,
        memberCount: this.roomManager.getRoomMembers(roomId).length
      }, playerId);
      
      // 全プレイヤーにルーム一覧更新通知
      this.broadcastRoomUpdate();
    } else {
      this.sendMessage(ws, { type: 'error', message: 'Room not found' });
    }
  }

  private handleLeaveRoom(ws: WebSocket, playerId: PlayerId): void {
    const success = this.roomManager.leaveRoom(playerId);
    if (success) {
      this.broadcastRoomUpdate();
    }
  }

  private broadcastRoomUpdate(): void {
    const rooms = this.roomManager.getRoomList();
    this.broadcast({ type: 'rooms_update', rooms });
  }

  // ルーム内のプレイヤーにブロードキャスト
  private broadcastToRoom(roomId: RoomId, message: Record<string, unknown>, excludePlayerId?: PlayerId): void {
    const roomMembers = this.roomManager.getRoomMembers(roomId);
    roomMembers.forEach(memberId => {
      if (memberId !== excludePlayerId) {
        const memberWs = this.playerConnections.get(memberId);
        if (memberWs) {
          this.sendMessage(memberWs, message);
        }
      }
    });
  }

  // WebSocket切断時にルームからも退出
  private setupWebSocketHandlers(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      const playerId = this.generatePlayerId();
      
      // プレイヤー接続を登録
      this.playerConnections.set(playerId, ws);

      ws.on('close', (code: number) => {
        console.log(`🔌 Player disconnected: ${playerId} (${code})`);
        this.roomManager.handlePlayerDisconnect(playerId); // 追加
        this.playerConnections.delete(playerId); // 接続情報削除
        this.broadcastRoomUpdate(); // 追加
      });
    });
  }
}
```

## イベントフロー

### ルーム作成フロー

```
Player A                Server              All Players
   |                      |                     |
   |-- create_room -----> |                     |
   |                      | [ID採番・作成]      |
   |<--- room_created --- |                     |
   |                      |-- rooms_update ----> |
```

### ルーム参加フロー

```
Player B                Server              Room Members        All Players
   |                      |                     |                   |
   |-- join_room -------> |                     |                   |
   |                      | [参加処理]         |                   |
   |<--- room_joined ---- |                     |                   |
   |                      |-- player_joined ---> |                   |
   |                      |                     |                   |
   |                      |-- rooms_update -----------------------> |
```

### ルーム退出・削除フロー

```
Player A                Server              All Players
   |                      |                     |
   |-- leave_room ------> |                     |
   |                      | [退出・削除]       |
   |                      |-- rooms_update ----> |
```

## エラーハンドリング（最小構成）

### エラーケース

1. **存在しないルーム ID**: `Room not found`
2. **無効なメッセージ**: `Invalid message format`

### エラー処理方針

- 単純な文字列エラーメッセージ
- プレイヤーに即座に返却
- サーバーログに記録

## テスト項目（最小構成）

### 基本機能テスト

- [ ] ルーム作成・削除
- [ ] ルーム参加・退出
- [ ] ルーム一覧取得
- [ ] リアルタイム更新通知

### エラーケーステスト

- [ ] 存在しないルームへの参加
- [ ] 不正メッセージフォーマット

### 統合テスト

- [ ] 複数プレイヤーでのルーム操作
- [ ] プレイヤー切断時のクリーンアップ

## 実装優先度

### Phase 1: 基本実装（1 週間）

1. RoomManager クラス実装
2. メッセージハンドラー追加
3. リアルタイム更新機能

### Phase 2: テスト・デバッグ（3 日）

1. 基本機能テスト
2. エラーケース検証
3. バグ修正

## まとめ

この最小構成により、以下を実現します：

- **シンプル**: ルーム ID と参加者のみの最小データ構造
- **リアルタイム**: 状態変更の即座な全クライアント通知
- **拡張可能**: 将来的な機能追加に対応可能な設計
- **軽量**: 既存システムへの影響を最小限に抑制

実装は既存の PokeServer クラスに最小限の変更で統合でき、段階的なロールアウトが可能です。
