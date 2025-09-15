# Poke Server - WebSocket API仕様書

## 概要
poke-serverは、WebSocketベースのリアルタイム通信サーバーです。基本的なメッセージング機能とルーム機能を提供します。

## 接続情報
- **プロトコル**: WebSocket
- **ポート**: 8080 (環境変数PORTで変更可能)
- **エンドポイント**: `ws://localhost:8080`

---

## イベント仕様

### 📥 クライアント → サーバー (送信イベント)

#### 1. ping
サーバーとの接続確認を行います。

**イベント名**: `ping`
```json
{
  "type": "ping"
}
```

**機能**: 
- サーバーへのヘルスチェック
- レスポンスタイムの測定

---

#### 2. broadcast
全クライアントにメッセージをブロードキャストします。

**イベント名**: `broadcast`
```json
{
  "type": "broadcast",
  "payload": {
    "message": "Hello everyone!",
    "data": {}
  }
}
```

**ペイロード**:
- `payload` (object): ブロードキャストする内容

**機能**:
- 全接続クライアントへの一斉配信
- 任意データの送信

---

#### 3. create_room
新しいルームを作成します。

**イベント名**: `create_room`
```json
{
  "type": "create_room",
  "roomId": "room_001",
  "roomName": "Gaming Room",
  "maxMembers": 50
}
```

**ペイロード**:
- `roomId` (string): 作成するルームID（50文字以内）
- `roomName` (string, optional): ルームの表示名
- `maxMembers` (number, optional): 最大参加者数（デフォルト: 100）

**機能**:
- 指定IDでの新規ルーム作成
- ルーム作成と同時に自動参加
- ルーム設定の初期化

**制約**:
- ルームIDは一意である必要がある
- 既存のルームIDの場合はエラー

---

#### 4. join_room
指定したルームに参加します。

**イベント名**: `join_room`
```json
{
  "type": "join_room",
  "roomId": "room_001"
}
```

**ペイロード**:
- `roomId` (string): 参加するルームID（50文字以内）

**機能**:
- ルーム参加（存在しない場合は自動作成）
- 既に他のルームに参加している場合は自動退室後に参加
- ルーム参加通知の送信

**制約**:
- ルームIDは50文字以内
- 1クライアントは同時に1つのルームのみ参加可能

---

#### 5. leave_room
現在参加しているルームから退室します。

**イベント名**: `leave_room`
```json
{
  "type": "leave_room"
}
```

**機能**:
- 現在のルームからの退室
- 退室通知の送信
- 空になったルームの自動削除

---

#### 6. room_message
参加しているルーム内の全メンバーにメッセージを送信します。

**イベント名**: `room_message`
```json
{
  "type": "room_message",
  "message": "Hello room members!"
}
```

**ペイロード**:
- `message` (string): 送信するメッセージ

**機能**:
- ルーム内メンバーへのメッセージ配信
- 送信者情報の自動付加

**エラー条件**:
- ルームに参加していない場合はエラーレスポンス

---

### 📤 サーバー → クライアント (受信イベント)

#### 1. welcome
クライアント接続時に送信される歓迎メッセージです。

**イベント名**: `welcome`
```json
{
  "type": "welcome",
  "clientId": "client_1642123456789_abc123def",
  "message": "Connected to Poke Server"
}
```

**ペイロード**:
- `clientId` (string): 自動生成されたクライアントID
- `message` (string): 歓迎メッセージ

---

#### 2. pong
pingリクエストへのレスポンスです。

**イベント名**: `pong`
```json
{
  "type": "pong",
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `timestamp` (number): サーバーの現在時刻（UnixTime）

---

#### 3. room_created
ルーム作成完了通知です。

**イベント名**: `room_created`
```json
{
  "type": "room_created",
  "roomId": "room_001",
  "roomName": "Gaming Room",
  "creator": "client_1642123456789_abc123def",
  "maxMembers": 50,
  "currentMembers": 1,
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `roomId` (string): 作成されたルームID
- `roomName` (string): ルーム名
- `creator` (string): 作成者のクライアントID
- `maxMembers` (number): 最大参加者数
- `currentMembers` (number): 現在の参加者数
- `timestamp` (number): 作成時刻

---

#### 4. broadcast
ブロードキャストメッセージです。

**イベント名**: `broadcast`
```json
{
  "type": "broadcast",
  "from": "client_1642123456789_abc123def",
  "timestamp": 1642123456789,
  "payload": {
    "message": "Hello everyone!",
    "data": {}
  }
}
```

**ペイロード**:
- `from` (string): 送信者のクライアントID
- `timestamp` (number): 送信時刻
- `payload` (object): 元のブロードキャスト内容

---

#### 5. room_joined
ルーム参加成功通知です。

**イベント名**: `room_joined`
```json
{
  "type": "room_joined",
  "roomId": "room_001",
  "memberCount": 5,
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `roomId` (string): 参加したルームID
- `memberCount` (number): ルーム内の現在のメンバー数
- `timestamp` (number): 参加時刻

---

#### 6. room_left
ルーム退室完了通知です。

**イベント名**: `room_left`
```json
{
  "type": "room_left",
  "roomId": "room_001",
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `roomId` (string): 退室したルームID
- `timestamp` (number): 退室時刻

---

#### 7. room_broadcast
ルーム内メッセージ配信です。

**イベント名**: `room_broadcast`
```json
{
  "type": "room_broadcast",
  "from": "client_1642123456789_abc123def",
  "roomId": "room_001",
  "message": "Hello room members!",
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `from` (string): 送信者のクライアントID
- `roomId` (string): 対象ルームID
- `message` (string): メッセージ内容
- `timestamp` (number): 送信時刻

---

#### 8. user_joined_room
他のユーザーがルームに参加した際の通知です。

**イベント名**: `user_joined_room`
```json
{
  "type": "user_joined_room",
  "clientId": "client_1642123456789_abc123def",
  "roomId": "room_001",
  "memberCount": 6,
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `clientId` (string): 参加したクライアントID
- `roomId` (string): 対象ルームID
- `memberCount` (number): 現在のメンバー数
- `timestamp` (number): 参加時刻

---

#### 9. user_left_room
他のユーザーがルームから退室した際の通知です。

**イベント名**: `user_left_room`
```json
{
  "type": "user_left_room",
  "clientId": "client_1642123456789_abc123def",
  "roomId": "room_001",
  "memberCount": 4,
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `clientId` (string): 退室したクライアントID
- `roomId` (string): 対象ルームID
- `memberCount` (number): 現在のメンバー数
- `timestamp` (number): 退室時刻

---

#### 10. error
エラー発生時の通知です。

**イベント名**: `error`
```json
{
  "type": "error",
  "message": "Unknown message type: invalid_type",
  "code": "INVALID_MESSAGE_TYPE",
  "timestamp": 1642123456789
}
```

**ペイロード**:
- `message` (string): エラーメッセージ
- `code` (string, optional): エラーコード
- `timestamp` (number): エラー発生時刻

**エラーコード一覧**:
- `INVALID_MESSAGE_TYPE`: 不正なメッセージタイプ
- `INVALID_JSON`: JSONパース失敗
- `NOT_IN_ROOM`: ルーム未参加状態でのルーム操作
- `ROOM_ID_TOO_LONG`: ルームID文字数制限超過
- `ROOM_FULL`: ルーム参加者数上限到達
- `ROOM_ALREADY_EXISTS`: 既存のルームIDでの作成試行

---

## 使用例

### 基本的な操作
```javascript
// ping送信
ws.send(JSON.stringify({ type: 'ping' }));

// 全員にブロードキャスト
ws.send(JSON.stringify({
  type: 'broadcast',
  payload: {
    message: 'Hello everyone!',
    data: { type: 'announcement' }
  }
}));
```

### ルーム機能の使用
```javascript
// ルーム作成
ws.send(JSON.stringify({
  type: 'create_room',
  roomId: 'gaming_room',
  roomName: 'Gaming Room',
  maxMembers: 50
}));

// ルーム参加
ws.send(JSON.stringify({
  type: 'join_room',
  roomId: 'gaming_room'
}));

// ルーム内メッセージ送信
ws.send(JSON.stringify({
  type: 'room_message',
  message: 'Hello room!'
}));

// ルーム退室
ws.send(JSON.stringify({
  type: 'leave_room'
}));
```

---

## システム制約

### ルーム機能制約
- **ルームID**: 50文字以内の文字列
- **同時参加ルーム数**: 1クライアントあたり1つまで
- **ルーム参加者数**: 最大100人まで
- **ルーム永続化**: なし（サーバー再起動で全ルーム削除）

### 接続制約
- **自動切断**: 長時間非アクティブ時の自動切断なし
- **再接続**: クライアント側での実装が必要
- **認証**: なし（誰でも接続可能）

### メッセージ制約
- **メッセージサイズ**: 特に制限なし（WebSocketの制限に準拠）
- **メッセージ形式**: JSON形式のみ
- **文字エンコーディング**: UTF-8

---

## 接続ライフサイクル

1. **接続**: WebSocket接続確立
2. **認証**: なし（自動的にクライアントID生成）
3. **welcome**: 歓迎メッセージ受信
4. **通信**: 各種イベントの送受信
5. **切断**: 接続終了（自動的にルームからも退室）