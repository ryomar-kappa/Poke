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
