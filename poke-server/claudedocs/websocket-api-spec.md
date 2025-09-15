# WebSocket API 仕様書

## 概要

このドキュメントでは、Poke Serverとクライアント間のWebSocket通信仕様について説明します。

## 型定義

すべての型定義は **`src/types.ts`** で定義されており、このファイルにWebSocket通信の仕様が集約されています。

### 使用方法

**クライアント側:**
```typescript
// types.tsの型定義を参考にして独自に型定義を作成
interface ClientToServerMessage {
  type: 'ping' | 'create_room' | 'get_rooms' | 'join_room' | 'leave_room';
  roomId?: string; // join_roomの場合のみ必要
}

interface ServerToClientMessage {
  type: 'welcome' | 'pong' | 'room_created' | 'room_joined' | 'player_joined' | 'rooms_update' | 'error';
  // 各メッセージタイプに応じた追加プロパティ
}
```

**サーバー側:**
```typescript
// 既に src/types.ts で型定義済み
import { ClientToServerMessage, ServerToClientMessage, RoomId, PlayerId } from './types';
```

### 設計方針

- `src/types.ts` にすべての型定義を集約
- クライアント開発者はこのファイルを参考に独自の型定義を作成
- API仕様書で詳細なメッセージ形式を明記

## クライアント → サーバー メッセージ

### 1. ping
```typescript
{
  type: 'ping'
}
```
**説明**: サーバーの生存確認
**レスポンス**: `pong`メッセージ

### 2. create_room
```typescript
{
  type: 'create_room'
}
```
**説明**: 新しいルームを作成（ルームIDはサーバーが自動生成）
**レスポンス**: `room_created`メッセージ

### 3. get_rooms
```typescript
{
  type: 'get_rooms'
}
```
**説明**: 現在利用可能なルーム一覧を取得
**レスポンス**: `rooms_update`メッセージ

### 4. join_room
```typescript
{
  type: 'join_room',
  roomId: string // 参加したいルームのID
}
```
**説明**: 指定されたルームに参加
**レスポンス**: 成功時 `room_joined`、失敗時 `error`

### 5. leave_room
```typescript
{
  type: 'leave_room'
}
```
**説明**: 現在参加中のルームから退出
**レスポンス**: なし（自動的にルーム一覧が更新される）

### 6. start_game
```typescript
{
  type: 'start_game'
}
```
**説明**: 現在参加中のルームでゲームを開始
**レスポンス**: 成功時 `game_started`、失敗時 `error`

## サーバー → クライアント メッセージ

### 1. welcome
```typescript
{
  type: 'welcome',
  clientId: string,    // プレイヤーID
  message: string      // ウェルカムメッセージ
}
```
**タイミング**: WebSocket接続時に送信

### 2. pong
```typescript
{
  type: 'pong',
  timestamp: number    // サーバーのタイムスタンプ
}
```
**タイミング**: `ping`メッセージへのレスポンス

### 3. room_created
```typescript
{
  type: 'room_created',
  roomId: string       // 作成されたルームのID
}
```
**タイミング**: `create_room`成功時

### 4. room_joined
```typescript
{
  type: 'room_joined',
  roomId: string       // 参加したルームのID
}
```
**タイミング**: `join_room`成功時（参加者本人に送信）

### 5. player_joined
```typescript
{
  type: 'player_joined',
  myPlayerId: string,     // 受信者（自分）のプレイヤーID
  joinedPlayerId: string, // 参加したプレイヤーのID
  roomId: string,         // ルームID
  memberCount: number     // ルームの現在の参加者数
}
```
**タイミング**: 他のプレイヤーがルームに参加した時（ルーム内の既存メンバーに送信）
**注意**: 各受信者に対して個別のメッセージが送信され、myPlayerIdには受信者自身のIDが含まれます

### 6. rooms_update
```typescript
{
  type: 'rooms_update',
  rooms: Array<{
    id: string,        // ルームID
    memberCount: number // 参加者数
  }>
}
```
**タイミング**: 
- `get_rooms`メッセージへのレスポンス
- ルームの作成・参加・退出時（全クライアントにブロードキャスト）

### 7. game_started
```typescript
{
  type: 'game_started',
  roomId: string,         // ルームID
  playerIds: string[]     // ゲーム参加者のプレイヤーIDリスト
}
```
**タイミング**: `start_game`成功時（ルーム内全員に送信）

### 8. error
```typescript
{
  type: 'error',
  message: string      // エラーメッセージ
}
```
**タイミング**: 
- 存在しないルームへの参加試行時
- 不正なメッセージフォーマット受信時

## 実装例

### クライアント側の基本的な使用例

```typescript
const ws = new WebSocket('ws://localhost:8080');

// メッセージ送信
const sendMessage = (message: ClientToServerMessage) => {
  ws.send(JSON.stringify(message));
};

// メッセージ受信
ws.onmessage = (event) => {
  const message: ServerToClientMessage = JSON.parse(event.data);
  
  switch (message.type) {
    case 'welcome':
      console.log(`接続成功: ${message.clientId}`);
      break;
    case 'rooms_update':
      console.log('ルーム一覧:', message.rooms);
      break;
    case 'room_created':
      console.log(`ルーム作成完了: ${message.roomId}`);
      break;
    case 'room_joined':
      console.log(`ルーム参加完了: ${message.roomId}`);
      break;
    case 'player_joined':
      console.log(`プレイヤー参加: ${message.playerId} (${message.memberCount}人)`);
      break;
    case 'error':
      console.error(`エラー: ${message.message}`);
      break;
  }
};

// 使用例
sendMessage({ type: 'create_room' });
sendMessage({ type: 'join_room', roomId: 'room_1' });
sendMessage({ type: 'get_rooms' });
sendMessage({ type: 'leave_room' });
```

## 注意事項

1. **ルームIDの生成**: ルームIDは常にサーバー側で生成されます
2. **単一ルーム参加**: プレイヤーは同時に1つのルームにのみ参加可能
3. **自動クリーンアップ**: 空になったルームは自動的に削除されます
4. **接続切断時**: WebSocket切断時、自動的にルームから退出されます
5. **型安全性**: TypeScriptの型定義を活用して、型安全な通信を実現できます