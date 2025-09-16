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
}|// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}|// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}|// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}|// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}|// トレーナーカード
export interface TrainerCard extends BaseCard {
  cardType: 'trainer';
  subtype: TrainerSubtype;
}|// トレーナーカード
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