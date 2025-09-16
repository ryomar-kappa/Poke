export type CardType = 'pokemon' | 'trainer' | 'energy';
export type TrainerSubtype = 'item' | 'supporter' | 'stadium' | 'tool';
export type EnergyType = 'grass' | 'fire' | 'water' | 'lightning' | 'psychic' | 'fighting' | 'darkness' | 'metal' | 'fairy' | 'dragon' | 'colorless';
export type PokemonType = EnergyType;
export interface BaseCard {
    id: string;
    name: string;
    imagePath: string;
    cardType: CardType;
}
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
export interface TrainerCard extends BaseCard {
    cardType: 'trainer';
    subtype: TrainerSubtype;
}
export interface EnergyCard extends BaseCard {
    cardType: 'energy';
    energyType: EnergyType;
    isBasic: boolean;
    provides: EnergyType[];
}
export type Card = PokemonCard | TrainerCard | EnergyCard;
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
    benchIndex?: number;
}
/**
 * ゲーム状態更新理由の拡張
 */
export type GameStateUpdateReason = "turn_change" | "turn_start_draw" | "card_played_battlefield" | "card_played_bench" | "other";
/**
 * プレイヤー状態の共通インターフェース（サーバー・クライアント共通）
 */
export interface BasePlayerState {
    hands: Card[];
    deck: Card[];
    battleField: PokemonCard | null;
    bench: (PokemonCard | null)[];
    prizes: Card[];
    discardPile: Card[];
    attachedEnergies: Map<string, EnergyCard[]>;
    stadiumCard: TrainerCard | null;
}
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
