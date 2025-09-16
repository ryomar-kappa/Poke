// ゲーム関連の型定義
// 共有型定義をインポート
import type { Card } from "../../../poke-shared/card-types";

export type PlayerId = string;

// Card Entityは共有型を使用
export type { Card } from "../../../poke-shared/card-types";

// Deck Entity
export interface Deck {
  cards: Card[];
}

// Deck utility functions
export const DeckUtils = {
  draw(deck: Deck, count: number): Card[] {
    const drawnCards: Card[] = [];
    const drawCount = Math.min(count, deck.cards.length);
    
    for (let i = 0; i < drawCount; i++) {
      const card = deck.cards.shift();
      if (card) {
        drawnCards.push(card);
      }
    }
    
    return drawnCards;
  },

  createSampleDeck(): Deck {
    return { cards: [] };
  }
};

// Player State
export interface PlayerState {
  hands: Card[]; // プレイヤーの手札
  deck: Card[]; // プレイヤーのデッキ
  battleField: Card | null; // バトル場のカード
}

// Game State
export interface GameState {
  isGameActive: boolean; // ゲームが開始されているかどうか
  currentTurnPlayerId: PlayerId; // 現在のターンのプレイヤーID
  player1State: PlayerState; // プレイヤー1の状態
  player2State: PlayerState; // プレイヤー2の状態
}

// GameState utility functions
export const GameStateUtils = {
  // 自分のPlayerStateを取得（プレイヤー1かプレイヤー2かを判定）
  getMyPlayerState(gameState: GameState, myPlayerId: PlayerId, player1Id: PlayerId): PlayerState {
    return myPlayerId === player1Id ? gameState.player1State : gameState.player2State;
  },

  // 相手のPlayerStateを取得
  getOpponentPlayerState(gameState: GameState, myPlayerId: PlayerId, player1Id: PlayerId): PlayerState {
    return myPlayerId === player1Id ? gameState.player2State : gameState.player1State;
  },

  // 現在のターンが自分かどうか
  isMyTurn(gameState: GameState, myPlayerId: PlayerId): boolean {
    return gameState.currentTurnPlayerId === myPlayerId;
  },

  // プレイヤー1の状態を取得
  getPlayer1State(gameState: GameState): PlayerState {
    return gameState.player1State;
  },

  // プレイヤー2の状態を取得
  getPlayer2State(gameState: GameState): PlayerState {
    return gameState.player2State;
  },

  // 自分がプレイヤー1かどうか
  isPlayer1(myPlayerId: PlayerId, player1Id: PlayerId): boolean {
    return myPlayerId === player1Id;
  }
};

// Game Entity
export interface Game {
  id: string; // ゲームID
  roomId: string; // 関連するルームID
  gameState: GameState; // ゲーム状態
}