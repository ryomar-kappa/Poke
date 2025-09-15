// 共通型定義
import * as WebSocket from 'ws';

export type RoomId = string;
export type PlayerId = string;

// Room Entity
export interface Room {
  id: RoomId;                   // 一意のルーム識別子
  members: Set<PlayerId>;       // 参加者のプレイヤーIDセット
}

// Player拡張
export interface Player {
  id: PlayerId;                 // プレイヤー識別子
  ws: WebSocket;               // WebSocket接続
  currentRoom?: RoomId;        // 現在参加中のルームID（オプション）
}