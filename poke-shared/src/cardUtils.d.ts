import { Card, PokemonCard, TrainerCard, EnergyCard, CardType, EnergyType, CardStatistics } from './types';
/**
 * ポケモンカードかどうかを判定
 */
export declare function isPokemonCard(card: Card): card is PokemonCard;
/**
 * トレーナーカードかどうかを判定
 */
export declare function isTrainerCard(card: Card): card is TrainerCard;
/**
 * エネルギーカードかどうかを判定
 */
export declare function isEnergyCard(card: Card): card is EnergyCard;
/**
 * 指定されたカードタイプのカードのみを抽出
 */
export declare function getCardsByType<T extends Card>(cards: Card[], cardType: CardType): T[];
/**
 * ポケモンカードのみを抽出
 */
export declare function getPokemonCards(cards: Card[]): PokemonCard[];
/**
 * トレーナーカードのみを抽出
 */
export declare function getTrainerCards(cards: Card[]): TrainerCard[];
/**
 * エネルギーカードのみを抽出
 */
export declare function getEnergyCards(cards: Card[]): EnergyCard[];
/**
 * エネルギーコストを計算（各エネルギータイプの必要数をMapで返す）
 */
export declare function calculateEnergyCost(energies: EnergyType[]): Map<EnergyType, number>;
/**
 * 基本エネルギーカードのみを抽出
 */
export declare function getBasicEnergyCards(cards: Card[]): EnergyCard[];
/**
 * 特殊エネルギーカードのみを抽出
 */
export declare function getSpecialEnergyCards(cards: Card[]): EnergyCard[];
/**
 * カード名でカードを検索
 */
export declare function findCardByName(cards: Card[], name: string): Card | undefined;
/**
 * カードIDでカードを検索
 */
export declare function findCardById(cards: Card[], id: string): Card | undefined;
/**
 * カード配列の統計情報を取得
 */
export declare function getCardStatistics(cards: Card[]): CardStatistics;
