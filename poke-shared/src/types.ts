// Card Entity
// 基本カードタイプ
export type CardType = 'pokemon' | 'trainer' | 'energy';
export type TrainerSubtype = 'item' | 'supporter' | 'stadium' | 'tool';
export type EnergyType = 
  | 'grass' | 'fire' | 'water' | 'lightning' 
  | 'psychic' | 'fighting' | 'darkness' | 'metal' 
  | 'fairy' | 'dragon' | 'colorless';
export type PokemonType = EnergyType;

// 基本カードインターフェース
export interface BaseCard {
  id: string;
  name: string;
  imagePath: string;
  cardType: CardType;
}

// ポケモンカード
export interface PokemonCard extends BaseCard {
  cardType: 'pokemon';
  pokemonType: PokemonType;
  hp: number;
  stage: 'basic' | 'stage1' | 'stage2' | 'ex' | 'mega';
  evolvesFrom?: string;
  retreatCost: number;
  weakness?: PokemonType;
  resistance?: PokemonType;
}

// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}

// エネルギーカード
export interface EnergyCard extends BaseCard {
  cardType: 'energy';
  energyType: EnergyType;
  isBasic: boolean;
  provides: EnergyType[];
}

// 統合カード型
export type Card = PokemonCard | TrainerCard | EnergyCard;

// =================================================================
// WebSocket通信用型定義
// =================================================================

/**
 * WebSocket通信用の配置対象ゾーン型
 */
export type PlayZone = 'battlefield' | 'bench';

/**
 * カード配置メッセージの拡張
 */
export interface PlayCardMessage {
  type: 'play_card';
  roomId: string;
  cardIndex: number;
  targetZone: PlayZone;
  benchIndex?: number;  // ベンチの場合のインデックス（0-4）
}

/**
 * ゲーム状態更新理由の拡張
 */
export type GameStateUpdateReason = 
  | "turn_change"
  | "turn_start_draw" 
  | "card_played_battlefield"
  | "card_played_bench"
  | "other";

// =================================================================
// プレイヤー状態共通インターフェース
// =================================================================

/**
 * プレイヤー状態の共通インターフェース（サーバー・クライアント共通）
 */
export interface BasePlayerState {
  hands: Card[];
  deck: Card[];
  battleField: PokemonCard | null;
  bench: (PokemonCard | null)[];  // 5要素固定配列
  prizes: Card[];
  discardPile: Card[];
  attachedEnergies: Map<string, EnergyCard[]>;
  stadiumCard: TrainerCard | null;
}

// =================================================================
// ユーティリティ型定義
// =================================================================

/**
 * カード配列の統計情報
 */
export interface CardStatistics {
  total: number;
  pokemon: number;
  trainer: number;
  energy: number;
  basicEnergy: number;
  specialEnergy: number;
}