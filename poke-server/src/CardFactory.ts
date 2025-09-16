import { Card, PokemonCard, TrainerCard, EnergyCard, EnergyType, PokemonType } from '../../poke-shared/src/types';
import { Deck } from './types';

export class CardFactory {
  static createSampleDeck(): Deck {
    const factory = new CardFactory();
    const cards: Card[] = [
      factory.createSugoiTsurizao(),
      factory.createNakayoshiPoffin(),
      factory.createFushiginaAme(),
      factory.createEnergyTsukekaé(),
      factory.createCounterCatcher(),
      factory.createKitchikigisEx(),
      factory.createKirlia(),
      factory.createSakebushippo(),
      factory.createGardevoirEx(),
      factory.createSecretBoxAceSpec(),
      factory.createNemona(),
      factory.createHyperBall(),
      factory.createDrifloon(),
      factory.createPepper(),
      factory.createBowlTown(),
      factory.createBossCommand(),
      factory.createMashimashira(),
      factory.createMewEx(),
      factory.createMegaDiancieEx(),
      factory.createRalts(),
      factory.createLilliesPikipekEx(),
      factory.createLilliesResolve(),
      factory.createTechnicalMachineEvolution(),
      factory.createCourageCharm(),
      factory.createProfessorsResearch(),
      factory.createBasicDarknessEnergy(),
      factory.createBasicPsychicEnergy(),
      factory.createNightTanka(),
      factory.createEarthenVessel()
    ];
    return new Deck(cards);
  }

  createSugoiTsurizao(): TrainerCard {
    return {
      id: 'sugoi-tsurizao-001',
      name: 'すごいつりざお',
      imagePath: '/pokemon-cards/すごいつりざお.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createNakayoshiPoffin(): TrainerCard {
    return {
      id: 'nakayoshi-poffin-001',
      name: 'なかよしポフィン',
      imagePath: '/pokemon-cards/なかよしポフィン.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createFushiginaAme(): TrainerCard {
    return {
      id: 'fushigina-ame-001',
      name: 'ふしぎなアメ',
      imagePath: '/pokemon-cards/ふしぎなアメ.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createEnergyTsukekaé(): TrainerCard {
    return {
      id: 'energy-tsukekae-001',
      name: 'エネルギーつけかえ',
      imagePath: '/pokemon-cards/エネルギーつけかえ.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createCounterCatcher(): TrainerCard {
    return {
      id: 'counter-catcher-001',
      name: 'カウンターキャッチャー',
      imagePath: '/pokemon-cards/カウンターキャッチャー.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createKitchikigisEx(): PokemonCard {
    return {
      id: 'kitchikigis-ex-001',
      name: 'キチキギスex',
      imagePath: '/pokemon-cards/キチキギスex.jpg',
      cardType: 'pokemon',
      pokemonType: 'darkness',
      hp: 210,
      stage: 'ex',
      retreatCost: 1
    };
  }

  createKirlia(): PokemonCard {
    return {
      id: 'kirlia-001',
      name: 'キルリア',
      imagePath: '/pokemon-cards/キルリア.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 90,
      stage: 'stage1',
      evolvesFrom: 'ラルトス',
      retreatCost: 1
    };
  }

  createSakebushippo(): PokemonCard {
    return {
      id: 'sakebushippo-001',
      name: 'サケブシッポ',
      imagePath: '/pokemon-cards/サケブシッポ.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 70,
      stage: 'basic',
      retreatCost: 1
    };
  }

  createGardevoirEx(): PokemonCard {
    return {
      id: 'gardevoir-ex-001',
      name: 'サーナイトex',
      imagePath: '/pokemon-cards/サーナイトex.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 230,
      stage: 'ex',
      evolvesFrom: 'キルリア',
      retreatCost: 2
    };
  }

  createSecretBoxAceSpec(): TrainerCard {
    return {
      id: 'secret-box-ace-spec-001',
      name: 'シークレットボックス(ACE SPEC)',
      imagePath: '/pokemon-cards/シークレットボックス(ACE SPEC).jpg',
      cardType: 'trainer',
      subtype: 'tool'
    };
  }

  createNemona(): TrainerCard {
    return {
      id: 'nemona-001',
      name: 'ナンジャモ',
      imagePath: '/pokemon-cards/ナンジャモ.jpg',
      cardType: 'trainer',
      subtype: 'supporter'
    };
  }

  createHyperBall(): TrainerCard {
    return {
      id: 'hyper-ball-001',
      name: 'ハイパーボール',
      imagePath: '/pokemon-cards/ハイパーボール.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createDrifloon(): PokemonCard {
    return {
      id: 'drifloon-001',
      name: 'フワンテ',
      imagePath: '/pokemon-cards/フワンテ.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 60,
      stage: 'basic',
      retreatCost: 1
    };
  }

  createPepper(): TrainerCard {
    return {
      id: 'pepper-001',
      name: 'ペパー',
      imagePath: '/pokemon-cards/ペパー.jpg',
      cardType: 'trainer',
      subtype: 'supporter'
    };
  }

  createBowlTown(): TrainerCard {
    return {
      id: 'bowl-town-001',
      name: 'ボウルタウン',
      imagePath: '/pokemon-cards/ボウルタウン.jpg',
      cardType: 'trainer',
      subtype: 'stadium'
    };
  }

  createBossCommand(): TrainerCard {
    return {
      id: 'boss-command-001',
      name: 'ボスの指令',
      imagePath: '/pokemon-cards/ボスの指令.jpg',
      cardType: 'trainer',
      subtype: 'supporter'
    };
  }

  createMashimashira(): PokemonCard {
    return {
      id: 'mashimashira-001',
      name: 'マシマシラ',
      imagePath: '/pokemon-cards/マシマシラ.jpg',
      cardType: 'pokemon',
      pokemonType: 'fighting',
      hp: 110,
      stage: 'basic',
      retreatCost: 2
    };
  }

  createMewEx(): PokemonCard {
    return {
      id: 'mew-ex-001',
      name: 'ミュウex',
      imagePath: '/pokemon-cards/ミュウex.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 180,
      stage: 'ex',
      retreatCost: 1
    };
  }

  createMegaDiancieEx(): PokemonCard {
    return {
      id: 'mega-diancie-ex-001',
      name: 'メガディアンシーex',
      imagePath: '/pokemon-cards/メガディアンシーex.jpg',
      cardType: 'pokemon',
      pokemonType: 'fairy',
      hp: 210,
      stage: 'mega',
      retreatCost: 3
    };
  }

  createRalts(): PokemonCard {
    return {
      id: 'ralts-001',
      name: 'ラルトス',
      imagePath: '/pokemon-cards/ラルトス.jpg',
      cardType: 'pokemon',
      pokemonType: 'psychic',
      hp: 60,
      stage: 'basic',
      retreatCost: 1
    };
  }

  createLilliesPikipekEx(): PokemonCard {
    return {
      id: 'lillies-pikipek-ex-001',
      name: 'リーリエのピッピex',
      imagePath: '/pokemon-cards/リーリエのピッピex.jpg',
      cardType: 'pokemon',
      pokemonType: 'colorless',
      hp: 160,
      stage: 'ex',
      retreatCost: 1
    };
  }

  createLilliesResolve(): TrainerCard {
    return {
      id: 'lillies-resolve-001',
      name: 'リーリエの決心',
      imagePath: '/pokemon-cards/リーリエの決心.jpg',
      cardType: 'trainer',
      subtype: 'supporter'
    };
  }

  createTechnicalMachineEvolution(): TrainerCard {
    return {
      id: 'technical-machine-evolution-001',
      name: 'ワザマシン エヴォリューション',
      imagePath: '/pokemon-cards/ワザマシン エヴォリューション.jpg',
      cardType: 'trainer',
      subtype: 'tool'
    };
  }

  createCourageCharm(): TrainerCard {
    return {
      id: 'courage-charm-001',
      name: '勇気のおまもり',
      imagePath: '/pokemon-cards/勇気のおまもり.jpg',
      cardType: 'trainer',
      subtype: 'tool'
    };
  }

  createProfessorsResearch(): TrainerCard {
    return {
      id: 'professors-research-001',
      name: '博士の研究',
      imagePath: '/pokemon-cards/博士の研究.jpg',
      cardType: 'trainer',
      subtype: 'supporter'
    };
  }

  createBasicDarknessEnergy(): EnergyCard {
    return {
      id: 'basic-darkness-energy-001',
      name: '基本悪エネルギー',
      imagePath: '/pokemon-cards/基本悪エネルギー.jpg',
      cardType: 'energy',
      energyType: 'darkness',
      isBasic: true,
      provides: ['darkness']
    };
  }

  createBasicPsychicEnergy(): EnergyCard {
    return {
      id: 'basic-psychic-energy-001',
      name: '基本超エネルギー',
      imagePath: '/pokemon-cards/基本超エネルギー.jpg',
      cardType: 'energy',
      energyType: 'psychic',
      isBasic: true,
      provides: ['psychic']
    };
  }

  createNightTanka(): TrainerCard {
    return {
      id: 'night-tanka-001',
      name: '夜のタンカ',
      imagePath: '/pokemon-cards/夜のタンカ.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }

  createEarthenVessel(): TrainerCard {
    return {
      id: 'earthen-vessel-001',
      name: '大地の器',
      imagePath: '/pokemon-cards/大地の器.jpg',
      cardType: 'trainer',
      subtype: 'item'
    };
  }
}
