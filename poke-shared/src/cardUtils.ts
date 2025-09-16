import { Card, PokemonCard, TrainerCard, EnergyCard, CardType, EnergyType, CardStatistics } from './types';

// =================================================================
// 型ガード関数
// =================================================================

/**
 * ポケモンカードかどうかを判定
 */
export function isPokemonCard(card: Card): card is PokemonCard {
  return card.cardType === 'pokemon';
}

/**
 * トレーナーカードかどうかを判定
 */
export function isTrainerCard(card: Card): card is TrainerCard {
  return card.cardType === 'trainer';
}

/**
 * エネルギーカードかどうかを判定
 */
export function isEnergyCard(card: Card): card is EnergyCard {
  return card.cardType === 'energy';
}

// =================================================================
// カード分類ユーティリティ
// =================================================================

/**
 * 指定されたカードタイプのカードのみを抽出
 */
export function getCardsByType<T extends Card>(
  cards: Card[], 
  cardType: CardType
): T[] {
  return cards.filter(card => card.cardType === cardType) as T[];
}

/**
 * ポケモンカードのみを抽出
 */
export function getPokemonCards(cards: Card[]): PokemonCard[] {
  return cards.filter(isPokemonCard);
}

/**
 * トレーナーカードのみを抽出
 */
export function getTrainerCards(cards: Card[]): TrainerCard[] {
  return cards.filter(isTrainerCard);
}

/**
 * エネルギーカードのみを抽出
 */
export function getEnergyCards(cards: Card[]): EnergyCard[] {
  return cards.filter(isEnergyCard);
}

// =================================================================
// エネルギー関連ユーティリティ
// =================================================================

/**
 * エネルギーコストを計算（各エネルギータイプの必要数をMapで返す）
 */
export function calculateEnergyCost(energies: EnergyType[]): Map<EnergyType, number> {
  const costMap = new Map<EnergyType, number>();
  energies.forEach(energy => {
    costMap.set(energy, (costMap.get(energy) || 0) + 1);
  });
  return costMap;
}

/**
 * 基本エネルギーカードのみを抽出
 */
export function getBasicEnergyCards(cards: Card[]): EnergyCard[] {
  return cards.filter(card => 
    isEnergyCard(card) && card.isBasic
  ) as EnergyCard[];
}

/**
 * 特殊エネルギーカードのみを抽出
 */
export function getSpecialEnergyCards(cards: Card[]): EnergyCard[] {
  return cards.filter(card => 
    isEnergyCard(card) && !card.isBasic
  ) as EnergyCard[];
}

// =================================================================
// カード検索ユーティリティ
// =================================================================

/**
 * カード名でカードを検索
 */
export function findCardByName(cards: Card[], name: string): Card | undefined {
  return cards.find(card => card.name === name);
}

/**
 * カードIDでカードを検索
 */
export function findCardById(cards: Card[], id: string): Card | undefined {
  return cards.find(card => card.id === id);
}

// =================================================================
// カード統計ユーティリティ
// =================================================================

/**
 * カード配列の統計情報を取得
 */

export function getCardStatistics(cards: Card[]): CardStatistics {
  const energyCards = getEnergyCards(cards);
  
  return {
    total: cards.length,
    pokemon: getPokemonCards(cards).length,
    trainer: getTrainerCards(cards).length,
    energy: energyCards.length,
    basicEnergy: getBasicEnergyCards(cards).length,
    specialEnergy: getSpecialEnergyCards(cards).length
  };
}