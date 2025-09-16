// =================================================================
// 型ガード関数
// =================================================================
/**
 * ポケモンカードかどうかを判定
 */
export function isPokemonCard(card) {
    return card.cardType === 'pokemon';
}
/**
 * トレーナーカードかどうかを判定
 */
export function isTrainerCard(card) {
    return card.cardType === 'trainer';
}
/**
 * エネルギーカードかどうかを判定
 */
export function isEnergyCard(card) {
    return card.cardType === 'energy';
}
// =================================================================
// カード分類ユーティリティ
// =================================================================
/**
 * 指定されたカードタイプのカードのみを抽出
 */
export function getCardsByType(cards, cardType) {
    return cards.filter(card => card.cardType === cardType);
}
/**
 * ポケモンカードのみを抽出
 */
export function getPokemonCards(cards) {
    return cards.filter(isPokemonCard);
}
/**
 * トレーナーカードのみを抽出
 */
export function getTrainerCards(cards) {
    return cards.filter(isTrainerCard);
}
/**
 * エネルギーカードのみを抽出
 */
export function getEnergyCards(cards) {
    return cards.filter(isEnergyCard);
}
// =================================================================
// エネルギー関連ユーティリティ
// =================================================================
/**
 * エネルギーコストを計算（各エネルギータイプの必要数をMapで返す）
 */
export function calculateEnergyCost(energies) {
    const costMap = new Map();
    energies.forEach(energy => {
        costMap.set(energy, (costMap.get(energy) || 0) + 1);
    });
    return costMap;
}
/**
 * 基本エネルギーカードのみを抽出
 */
export function getBasicEnergyCards(cards) {
    return cards.filter(card => isEnergyCard(card) && card.isBasic);
}
/**
 * 特殊エネルギーカードのみを抽出
 */
export function getSpecialEnergyCards(cards) {
    return cards.filter(card => isEnergyCard(card) && !card.isBasic);
}
// =================================================================
// カード検索ユーティリティ
// =================================================================
/**
 * カード名でカードを検索
 */
export function findCardByName(cards, name) {
    return cards.find(card => card.name === name);
}
/**
 * カードIDでカードを検索
 */
export function findCardById(cards, id) {
    return cards.find(card => card.id === id);
}
// =================================================================
// カード統計ユーティリティ
// =================================================================
/**
 * カード配列の統計情報を取得
 */
export function getCardStatistics(cards) {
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
