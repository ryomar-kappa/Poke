import { Card } from './types';

export class Deck {
  constructor(public cards: Card[]) {}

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
}

export class CardFactory {
  createSugoiTsurizao(): Card {
    return { name: 'すごいつりざお', imagePath: '/pokemon-cards/すごいつりざお.jpg' };
  }

  createNakayoshiPoffin(): Card {
    return { name: 'なかよしポフィン', imagePath: '/pokemon-cards/なかよしポフィン.jpg' };
  }

  createFushiginaAme(): Card {
    return { name: 'ふしぎなアメ', imagePath: '/pokemon-cards/ふしぎなアメ.jpg' };
  }

  createEnergyTsukekaé(): Card {
    return { name: 'エネルギーつけかえ', imagePath: '/pokemon-cards/エネルギーつけかえ.jpg' };
  }

  createCounterCatcher(): Card {
    return { name: 'カウンターキャッチャー', imagePath: '/pokemon-cards/カウンターキャッチャー.jpg' };
  }

  createKitchikigisEx(): Card {
    return { name: 'キチキギスex', imagePath: '/pokemon-cards/キチキギスex.jpg' };
  }

  createKirlia(): Card {
    return { name: 'キルリア', imagePath: '/pokemon-cards/キルリア.jpg' };
  }

  createSakebushippo(): Card {
    return { name: 'サケブシッポ', imagePath: '/pokemon-cards/サケブシッポ.jpg' };
  }

  createGardevoirEx(): Card {
    return { name: 'サーナイトex', imagePath: '/pokemon-cards/サーナイトex.jpg' };
  }

  createSecretBoxAceSpec(): Card {
    return { name: 'シークレットボックス(ACE SPEC)', imagePath: '/pokemon-cards/シークレットボックス(ACE SPEC).jpg' };
  }

  createNemona(): Card {
    return { name: 'ナンジャモ', imagePath: '/pokemon-cards/ナンジャモ.jpg' };
  }

  createHyperBall(): Card {
    return { name: 'ハイパーボール', imagePath: '/pokemon-cards/ハイパーボール.jpg' };
  }

  createDrifloon(): Card {
    return { name: 'フワンテ', imagePath: '/pokemon-cards/フワンテ.jpg' };
  }

  createPepper(): Card {
    return { name: 'ペパー', imagePath: '/pokemon-cards/ペパー.jpg' };
  }

  createBowlTown(): Card {
    return { name: 'ボウルタウン', imagePath: '/pokemon-cards/ボウルタウン.jpg' };
  }

  createBossCommand(): Card {
    return { name: 'ボスの指令', imagePath: '/pokemon-cards/ボスの指令.jpg' };
  }

  createMashimashira(): Card {
    return { name: 'マシマシラ', imagePath: '/pokemon-cards/マシマシラ.jpg' };
  }

  createMewEx(): Card {
    return { name: 'ミュウex', imagePath: '/pokemon-cards/ミュウex.jpg' };
  }

  createMegaDiancieEx(): Card {
    return { name: 'メガディアンシーex', imagePath: '/pokemon-cards/メガディアンシーex.jpg' };
  }

  createRalts(): Card {
    return { name: 'ラルトス', imagePath: '/pokemon-cards/ラルトス.jpg' };
  }

  createLilliesPikipekEx(): Card {
    return { name: 'リーリエのピッピex', imagePath: '/pokemon-cards/リーリエのピッピex.jpg' };
  }

  createLilliesResolve(): Card {
    return { name: 'リーリエの決心', imagePath: '/pokemon-cards/リーリエの決心.jpg' };
  }

  createTechnicalMachineEvolution(): Card {
    return { name: 'ワザマシン エヴォリューション', imagePath: '/pokemon-cards/ワザマシン エヴォリューション.jpg' };
  }

  createCourageCharm(): Card {
    return { name: '勇気のおまもり', imagePath: '/pokemon-cards/勇気のおまもり.jpg' };
  }

  createProfessorsResearch(): Card {
    return { name: '博士の研究', imagePath: '/pokemon-cards/博士の研究.jpg' };
  }

  createBasicDarknessEnergy(): Card {
    return { name: '基本悪エネルギー', imagePath: '/pokemon-cards/基本悪エネルギー.jpg' };
  }

  createBasicPsychicEnergy(): Card {
    return { name: '基本超エネルギー', imagePath: '/pokemon-cards/基本超エネルギー.jpg' };
  }

  createNightTanka(): Card {
    return { name: '夜のタンカ', imagePath: '/pokemon-cards/夜のタンカ.jpg' };
  }

  createEarthenVessel(): Card {
    return { name: '大地の器', imagePath: '/pokemon-cards/大地の器.jpg' };
  }
}
