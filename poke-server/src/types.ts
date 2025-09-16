// 型定義（サーバー内完結）
import * as WebSocket from "ws";
import {
  Card,
  PokemonCard,
  TrainerCard,
  EnergyCard,
  CardType,
  PlayZone,
  PlayCardMessage,
  GameStateUpdateReason,
  BasePlayerState,
} from "../../poke-shared/src/types";

export { Card, PokemonCard, TrainerCard, EnergyCard, CardType };

export type RoomId = string;
export type PlayerId = string;

// Deck Entity
export class Deck {
  constructor(public cards: Card[]) {}

  draw(count: number): Card[] {
    const drawnCards: Card[] = [];
    const drawCount = Math.min(count, this.cards.length);

    for (let i = 0; i < drawCount; i++) {
      const card = this.cards.shift();
      if (card) {
        drawnCards.push(card);
      }
    }

    return drawnCards;
  }

  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  static createSampleDeck(): Deck {
    // CardFactoryは外部で呼び出される際に設定される
    return new Deck([]);
  }
}

// Room Entity
export interface Room {
  id: RoomId; // 一意のルーム識別子
  players: Player[]; // 参加者のプレイヤー配列
}

// Player State - BasePlayerStateインターフェースを実装
export class PlayerState implements BasePlayerState {
  hands: Card[]; // プレイヤーの手札
  deck: Card[]; // プレイヤーのデッキ
  battleField: PokemonCard | null; // バトル場のポケモン
  bench: (PokemonCard | null)[]; // ベンチのポケモン（5要素固定配列）
  prizes: Card[]; // サイドカード
  discardPile: Card[]; // トラッシュ
  attachedEnergies: Map<string, EnergyCard[]>; // ポケモンに付いているエネルギー
  stadiumCard: TrainerCard | null; // スタジアムカード

  constructor(hands: Card[] = [], deck: Card[] = []) {
    this.hands = hands;
    this.deck = deck;
    this.battleField = null;
    this.bench = Array(5).fill(null); // 5要素のnull配列で初期化
    this.prizes = [];
    this.discardPile = [];
    this.attachedEnergies = new Map();
    this.stadiumCard = null;
  }

  /**
   * デッキから1枚カードをドローして手札に追加
   * @returns ドローしたカード（デッキが空の場合はundefined）
   */
  draw(): void {
    if (this.deck.length === 0) {
      // TODO:敗北処理を実装する
      return;
    }

    const drawnCard = this.deck.shift();
    if (drawnCard) {
      this.hands.push(drawnCard);
    }
    return;
  }



  /**
   * カードをバトル場に出すメソッド（後方互換性のため保持）
   * @param cardIndex 手札のカードインデックス
   * @returns プレイしたカード（失敗時はnull）
   */
  playCard(cardIndex: number): Card | null {
    return this.playCardToZone(cardIndex, 'battlefield');
  }

  /**
   * カードをバトル場またはベンチに出すメソッド
   * @param cardIndex 手札のカードインデックス
   * @param targetZone 配置先（PlayZone型）
   * @param benchIndex ベンチの場合のインデックス（0-4）
   * @returns プレイしたカード（失敗時はnull）
   */
  playCardToZone(cardIndex: number, targetZone: PlayZone, benchIndex?: number): Card | null {
    if (cardIndex < 0 || cardIndex >= this.hands.length) {
      return null;
    }
    
    const card = this.hands[cardIndex];
    
    // ポケモンカード以外は配置不可
    if (card.cardType !== 'pokemon') {
      return null;
    }
    
    const pokemonCard = card as PokemonCard;
    
    if (targetZone === 'battlefield') {
      // バトル場に既にカードがある場合は配置不可
      if (this.battleField) {
        return null;
      }
      
      this.hands.splice(cardIndex, 1);
      this.battleField = pokemonCard;
      return card;
      
    } else if (targetZone === 'bench') {
      // ベンチのインデックスチェック
      if (benchIndex === undefined || benchIndex < 0 || benchIndex >= 5) {
        return null;
      }
      
      // ベンチの指定位置に既にカードがある場合は配置不可
      if (this.bench[benchIndex]) {
        return null;
      }
      
      this.hands.splice(cardIndex, 1);
      this.bench[benchIndex] = pokemonCard;
      return card;
    }
    
    return null;
  }
}

// Game State
export interface GameState {
  isGameActive: boolean; // ゲームが開始されているかどうか
  currentTurnPlayerId: PlayerId; // 現在のターンのプレイヤーID
  player1State: PlayerState; // プレイヤー1の状態
  player2State: PlayerState; // プレイヤー2の状態
}

// Game Entity
export interface Game {
  id: string; // ゲームID
  roomId: RoomId; // 関連するルームID
  gameState: GameState; // ゲーム状態
}

// Player Entity
export class Player {
  id: PlayerId; // プレイヤー識別子
  name: string; // プレイヤー名
  ws: WebSocket; // WebSocket接続
  currentRoom?: RoomId; // 現在参加中のルームID（オプション）

  constructor(id: PlayerId, name: string, ws: WebSocket) {
    this.id = id;
    this.name = name;
    this.ws = ws;
  }
}

// =================================================================
// WebSocket通信メッセージ型定義
// =================================================================

// WebSocket通信用のPlayer型定義（Player Entityとは別）
export interface WebSocketPlayer {
  playerId: PlayerId;
  playerName: string;
}

// WebSocket通信用のRoom型定義（Room Entityとは別）
export interface WebSocketRoom {
  id: RoomId;
  memberCount: number;
  players: WebSocketPlayer[];
}

// クライアント → サーバー メッセージ
export interface ClientToServerMessage {
  type:
    | "ping"
    | "create_room"
    | "get_rooms"
    | "join_room"
    | "leave_room"
    | "start_game"
    | "turn_end"
    | "play_card"; // 追加
  roomId?: RoomId; // join_room, turn_end, play_cardの場合のみ必要
  playerName?: string; // join_room, create_roomの場合に必要
  cardIndex?: number; // play_card用
  targetZone?: PlayZone; // play_card用：配置先ゾーン
  benchIndex?: number; // play_card用：ベンチの場合のインデックス（0-4）
}

// サーバー → クライアント メッセージ
export type ServerToClientMessage =
  | WelcomeMessage
  | PongMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
  | RoomsUpdateMessage
  | GameStartedMessage
  | GameStateUpdatedMessage
  | GameEndedMessage
  | TurnStartDrawMessage
  | ErrorMessage;

// 個別メッセージ型定義
export interface WelcomeMessage {
  type: "welcome";
  clientId: PlayerId;
  message: string;
}

export interface PongMessage {
  type: "pong";
  timestamp: number;
}

export interface RoomCreatedMessage {
  type: "room_created";
  roomId: RoomId;
}

export interface RoomJoinedMessage {
  type: "room_joined";
  roomId: RoomId;
  players: WebSocketPlayer[]; // ルーム内の全プレイヤー
}

export interface RoomsUpdateMessage {
  type: "rooms_update";
  rooms: WebSocketRoom[];
}

export interface GameStartedMessage {
  type: "game_started";
  roomId: RoomId;
  players: WebSocketPlayer[]; // プレイヤー情報配列
  gameState: GameState;
}

export interface GameStateUpdatedMessage {
  type: "game_state_updated";
  roomId: RoomId;
  gameState: GameState;
  reason: GameStateUpdateReason; // poke-sharedから
}

export interface TurnStartDrawMessage {
  type: "turn_start_draw";
  roomId: RoomId;
  playerId: PlayerId;
  drawnCards: Card[]; // ドローしたカード（自分のターンの場合のみ具体的なカード情報）
  drawnCardCount: number; // ドローした枚数（相手ターンの場合）
}

export interface ErrorMessage {
  type: "error";
  message: string;
}

export interface GameEndedMessage {
  type: "game_ended";
  roomId: RoomId;
  gameState: GameState;
}
