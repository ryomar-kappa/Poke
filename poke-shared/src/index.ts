// =================================================================
// 型定義のエクスポート
// =================================================================

export type {
  // 基本型
  CardType,
  TrainerSubtype,
  EnergyType,
  PokemonType,
  
  // カードインターフェース
  BaseCard,
  PokemonCard,
  TrainerCard,
  EnergyCard,
  Card,
  
  // ユーティリティ型
  CardStatistics
} from './types';

// =================================================================
// ユーティリティ関数のエクスポート
// =================================================================

export {
  // 型ガード関数
  isPokemonCard,
  isTrainerCard,
  isEnergyCard,
  
  // カード分類ユーティリティ
  getCardsByType,
  getPokemonCards,
  getTrainerCards,
  getEnergyCards,
  
  // エネルギー関連ユーティリティ
  calculateEnergyCost,
  getBasicEnergyCards,
  getSpecialEnergyCards,
  
  // カード検索ユーティリティ
  findCardByName,
  findCardById,
  
  // カード統計ユーティリティ
  getCardStatistics
} from './cardUtils';