import type { MODEL } from "../1-MODEL/index.ts";

const PROCEDURE: MODEL["MANUAL"]["PROCEDURE"] = (layer, asset) => ({
  test: {
    runTest: async () => {
      const celebration = "All tests passed! :)";
      let methodsInRunOrder: string[] = [];

      const testWithFailure: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => {
              await Promise.resolve();
              methodsInRunOrder = [...methodsInRunOrder, "note.createNote"];

              return { createNotes: true, incrementIndex: false };
            },
            getNote: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "note.getNote"];

              return { getNote: true };
            },
          },
          list: {
            createList: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "list.createList"];

              return { createLists: true };
            },
          },
        },
      };
      const testWithSkippedMethod: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => ({ createNotes: true }),
            getNote: async () => ({}),
          },
        },
      };
      const testWithOnlySkippedMethods: MODEL["Data"]["Test"] = {
        COMPONENT: { note: { getNote: async () => ({}) } },
      };
      const testWithTextAssertion = {
        COMPONENT: {
          note: { createNote: async () => ({ createNotes: "yes" }) },
        },
      };
      const testWithoutFunctions = {
        COMPONENT: { note: { createNote: true } },
      };

      const logWithFailure = (await layer.test.runTest(testWithFailure)).split(
        "\n",
      );
      const logWithSkippedMethod = (
        await layer.test.runTest(testWithSkippedMethod)
      ).split("\n");
      const logWithOnlySkippedMethods = (
        await layer.test.runTest(testWithOnlySkippedMethods)
      ).split("\n");
      const logWithTextAssertion = (
        await layer.test.runTest(testWithTextAssertion as any)
      ).split("\n");
      const invalidTestError = await layer.test
        .runTest(testWithoutFunctions as any)
        .catch((error) => error);

      return {
        logEveryAssertion: [
          "✅ - COMPONENT.note.createNote.createNotes",
          "❌ - COMPONENT.note.createNote.incrementIndex",
          "✅ - COMPONENT.note.getNote.getNote",
          "✅ - COMPONENT.list.createList.createLists",
        ].every((line, position) => logWithFailure[position] == line),
        logScore: logWithFailure.includes("Score: 3 / 4"),
        logSkippedTests:
          logWithSkippedMethod.includes(
            "➖ - COMPONENT.note.getNote (skipped)",
          ) &&
          logWithSkippedMethod.includes("Skipped: 1") &&
          logWithSkippedMethod.includes("Score: 1 / 1"),
        celebrateWhenAllPassed: logWithSkippedMethod.includes(celebration),
        notCelebrateWhenSomeFailed: !logWithFailure.includes(celebration),
        notCelebrateWhenNothingRan:
          !logWithOnlySkippedMethods.includes(celebration),
        runMethodsInOrder:
          JSON.stringify(methodsInRunOrder) ==
          JSON.stringify([
            "note.createNote",
            "note.getNote",
            "list.createList",
          ]),
        failNonBooleanAssertion: logWithTextAssertion.includes(
          "❌ - COMPONENT.note.createNote.createNotes",
        ),
        rejectInvalidTest: invalidTestError instanceof Error,
      };
    },
  },
  conversion: {
    argsToJson: async () => {
      const playRoundKeys = ["playRound", "cards", "title", "open"];
      const playRoundArgs = [
        "-playRound",
        "-cards",
        "c1",
        "-title",
        "add cards",
        "-open",
      ];
      const argsWithQuotesAndCommas = [
        "-title",
        `say "hi",x`,
        "-content",
        `"q"`,
        "-index",
        `a\\`,
      ];
      const argsWithSeveralValues = [
        "-cards",
        "c1, c2",
        "c3",
        "-rivals",
        "l1",
        "l2 l3",
        "l4",
        "-open",
      ];
      const argsWithNegativeIndex = ["-index", "-1"];
      const argsWithQuotedDashText = [
        "-index",
        `"-1"`,
        "-content",
        `"- add cards"`,
        `"--"`,
      ];
      const argsWithQuotedQuoteText = [
        "-title",
        `""-1""`,
        "-content",
        `""q""`,
        `"""`,
      ];
      const argsWithMisspelledKeys = [
        ...playRoundArgs,
        "-titel",
        "cards",
        "-1",
      ];
      const argsStartingWithValue = ["c1", "-playRound"];
      const argsWithNumber = ["-index", 1];

      const unknownKeyError = await Promise.resolve()
        .then(() =>
          layer.conversion.argsToJson(argsWithMisspelledKeys, playRoundKeys),
        )
        .catch((error) => error);
      const valueWithoutKeyError = await Promise.resolve()
        .then(() =>
          layer.conversion.argsToJson(argsStartingWithValue, playRoundKeys),
        )
        .catch((error) => error);
      const nonTextArgsError = await Promise.resolve()
        .then(() => layer.conversion.argsToJson(argsWithNumber as any))
        .catch((error) => error);
      const nonTextKeysError = await Promise.resolve()
        .then(() => layer.conversion.argsToJson(playRoundArgs, [1] as any))
        .catch((error) => error);

      return {
        getValidConversion:
          JSON.stringify(layer.conversion.argsToJson(playRoundArgs)) ==
          JSON.stringify({
            playRound: true,
            cards: "c1",
            title: "add cards",
            open: true,
          }),
        getVerbatimValues:
          JSON.stringify(
            layer.conversion.argsToJson(argsWithQuotesAndCommas),
          ) ==
          JSON.stringify({ title: `say "hi",x`, content: `"q"`, index: `a\\` }),
        getItemList:
          JSON.stringify(layer.conversion.argsToJson(argsWithSeveralValues)) ==
          JSON.stringify({
            cards: ["c1, c2", "c3"],
            rivals: ["l1", "l2 l3", "l4"],
            open: true,
          }),
        readDashPrefixedItemAsKey:
          JSON.stringify(layer.conversion.argsToJson(argsWithNegativeIndex)) ==
          JSON.stringify({ index: true, 1: true }),
        readQuotedDashTextAsValue:
          JSON.stringify(layer.conversion.argsToJson(argsWithQuotedDashText)) ==
          JSON.stringify({ index: "-1", content: ["- add cards", "--"] }),
        readQuotedQuoteTextAsValue:
          JSON.stringify(
            layer.conversion.argsToJson(argsWithQuotedQuoteText),
          ) == JSON.stringify({ title: `"-1"`, content: [`"q"`, `"`] }),
        acceptGivenKeys:
          JSON.stringify(
            layer.conversion.argsToJson(playRoundArgs, [
              ...playRoundKeys,
              "content",
            ]),
          ) == JSON.stringify(layer.conversion.argsToJson(playRoundArgs)),
        rejectUnknownKey: `${unknownKeyError}`.includes(
          "unknown key -titel -1",
        ),
        rejectValueWithoutKey: `${valueWithoutKeyError}`.includes(
          `"c1" has no key`,
        ),
        rejectNonTextArgs: nonTextArgsError instanceof Error,
        rejectNonTextKeys: nonTextKeysError instanceof Error,
      };
    },
    textToHash: async () => {
      return {
        getKnownHash: layer.conversion.textToHash("a") == 0xe40c292c,
        getSameHashForSameText:
          layer.conversion.textToHash("feira") ==
          layer.conversion.textToHash("feira"),
        getOtherHashForOtherText:
          layer.conversion.textToHash("feira") !=
          layer.conversion.textToHash("feirA"),
      };
    },
    fillText: async () => {
      const text = "{rival} tem {rivalCards} cartas, {rival}!";

      return {
        fillEveryMark:
          layer.conversion.fillText(text, {
            rival: "Seu Zé",
            rivalCards: 18,
          }) == "Seu Zé tem 18 cartas, Seu Zé!",
        keepUnknownMark:
          layer.conversion.fillText(text, { rivalCards: 18 }) ==
          "{rival} tem 18 cartas, {rival}!",
        keepTextWithoutMarks: layer.conversion.fillText("Gol!", {}) == "Gol!",
      };
    },
    roundToText: async () => {
      const { attributes, cards, rivals } = asset;
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "rival",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2", "3"],
      };

      const text = layer.conversion.roundToText(
        round,
        rivals[0],
        attributes,
        cards,
      );
      const superText = layer.conversion.roundToText(
        {
          ...round,
          chooser: "player",
          playerCard: "24",
          super: true,
          wonCards: ["24", "2"],
        },
        rivals[0],
        attributes,
        cards,
      );

      return {
        compareValues: text.includes(" × "),
        tellRivalChoice: text.startsWith("Seu Zé escolheu Proteína."),
        tellBasketCards: text.endsWith("Levou também 1 carta da cesta."),
        explainSuperWin:
          superText ==
          "Super PANC! A Ora-pro-nóbis vence qualquer hortaliça comum.",
      };
    },
    endingToText: async () => {
      const [rival] = asset.rivals;
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: ["3", "4"],
        rivalCards: ["5"],
        basket: [],
        rounds: Array(20).fill(round),
      };

      return {
        tellWhoHasMoreCards:
          layer.conversion.endingToText(match, rival) ==
          "Depois de 20 rodadas, você terminou com mais cartas.",
        tellDrawWithBasket:
          layer.conversion.endingToText(
            { ...match, playerCards: ["3"], basket: ["7", "8"] },
            rival,
          ) ==
          "Depois de 20 rodadas, vocês terminaram com a mesma quantidade de cartas. 2 cartas ficaram na cesta do empate e não contam.",
        tellWhoTookEveryCard:
          layer.conversion.endingToText(
            { ...match, playerCards: [], rounds: [round] },
            rival,
          ) == "Seu Zé ficou com todas as cartas em 1 rodada.",
        tellEmptyHands: layer.conversion
          .endingToText({ ...match, playerCards: [], rivalCards: [] }, rival)
          .startsWith("As últimas cartas dos dois empataram"),
      };
    },
  },
  random: {
    getRandom: async () => {
      const quantity = 4000;
      const numbers = Array(quantity)
        .fill("seed")
        .map((seed, position) => layer.random.getRandom(`${seed}:${position}`));
      const quarters = [0, 1, 2, 3].map(
        (quarter) =>
          numbers.filter((number) => Math.floor(number * 4) == quarter).length,
      );

      return {
        repeatWithSameSeed:
          layer.random.getRandom("seed:0") == layer.random.getRandom("seed:0"),
        stayFromZeroToOne: numbers.every((number) => number >= 0 && number < 1),
        spreadEvenly: quarters.every(
          (numbersInQuarter) =>
            numbersInQuarter > 900 && numbersInQuarter < 1100,
        ),
      };
    },
    shuffle: async () => {
      const { cards } = asset;
      const items = cards.map(({ id }) => id);
      const originalItems = items.join();

      const shuffledItems = layer.random.shuffle(items, "seed");

      return {
        changeOrder: shuffledItems.join() != originalItems,
        keepEveryItem:
          shuffledItems.length == items.length &&
          items.every((item) => shuffledItems.includes(item)),
        repeatWithSameSeed:
          layer.random.shuffle(items, "seed").join() == shuffledItems.join(),
        changeWithOtherSeed:
          layer.random.shuffle(items, "other").join() != shuffledItems.join(),
        keepGivenItems: items.join() == originalItems,
      };
    },
  },
  rule: {
    isSuperWin: async () => {
      const { cards } = asset;
      const [superCard] = cards.filter((card) => card.super);
      const commonCards = cards.filter(({ type }) => type == "common");
      const pancCards = cards.filter(
        (card) => card.type == "panc" && !card.super,
      );
      const [strongCard, weakCard] = [...commonCards].sort(
        (first, second) => second.values.protein - first.values.protein,
      );
      const [strongPanc] = [...pancCards].sort(
        (first, second) => second.values.calories - first.values.calories,
      );

      return {
        beatCommonCard: layer.rule.isSuperWin(superCard, strongCard),
        notBeatPanc: !layer.rule.isSuperWin(superCard, strongPanc),
        notBeatWithCommonCard: !layer.rule.isSuperWin(strongCard, weakCard),
      };
    },
    compareCards: async () => {
      const { cards } = asset;
      const [superCard] = cards.filter((card) => card.super);
      const commonCards = cards.filter(({ type }) => type == "common");
      const pancCards = cards.filter(
        (card) => card.type == "panc" && !card.super,
      );
      const [strongCard, weakCard] = [...commonCards].sort(
        (first, second) => second.values.protein - first.values.protein,
      );
      const [strongPanc] = [...pancCards].sort(
        (first, second) => second.values.calories - first.values.calories,
      );
      const betterCard = { ...strongPanc, values: { ...strongPanc.values } };

      betterCard.values.calories = superCard.values.calories + 1;

      return {
        winWithHighestValue:
          layer.rule.compareCards(strongCard, weakCard, "protein") ==
            "player" &&
          layer.rule.compareCards(weakCard, strongCard, "protein") == "rival",
        drawWithSameValue:
          layer.rule.compareCards(strongCard, strongCard, "protein") == "draw",
        winWithSuperCard:
          layer.rule.compareCards(superCard, strongCard, "protein") ==
            "player" &&
          layer.rule.compareCards(strongCard, superCard, "protein") == "rival",
        compareSuperCardWithPancByValue:
          layer.rule.compareCards(superCard, betterCard, "calories") == "rival",
      };
    },
    dealCards: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: [],
        rivalCards: [],
        basket: [],
        rounds: [],
      };
      const dealtMatch = layer.rule.dealCards(match, cards);

      return {
        dealHalfToEachSide:
          dealtMatch.playerCards.length == 16 &&
          dealtMatch.rivalCards.length == 16,
        dealEveryCardOnce:
          new Set([...dealtMatch.playerCards, ...dealtMatch.rivalCards]).size ==
          32,
        startWithPlayer: dealtMatch.turn == "player",
        repeatWithSameSeed:
          JSON.stringify(layer.rule.dealCards(match, cards)) ==
          JSON.stringify(dealtMatch),
        changeWithOtherSeed:
          JSON.stringify(
            layer.rule.dealCards({ ...match, seed: "other" }, cards)
              .playerCards,
          ) != JSON.stringify(dealtMatch.playerCards),
      };
    },
    playRound: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: [],
        rivalCards: [],
        basket: [],
        rounds: [],
      };
      const [superCard] = cards.filter((card) => card.super);
      const commonCards = cards.filter(({ type }) => type == "common");
      const pancCards = cards.filter(
        (card) => card.type == "panc" && !card.super,
      );
      const [strongCard, weakCard] = [...commonCards].sort(
        (first, second) => second.values.protein - first.values.protein,
      );
      const [strongPanc] = [...pancCards].sort(
        (first, second) => second.values.calories - first.values.calories,
      );
      const [firstCard, secondCard] = cards;
      const basket = [firstCard, secondCard].map(({ id }) => id);
      const matchToWin = {
        ...match,
        basket,
        playerCards: [strongCard.id, superCard.id],
        rivalCards: [weakCard.id, strongPanc.id],
      };
      const matchToLose = {
        ...match,
        basket,
        playerCards: matchToWin.rivalCards,
        rivalCards: matchToWin.playerCards,
      };
      const matchToDraw = {
        ...match,
        turn: "rival" as const,
        playerCards: [strongCard.id, weakCard.id],
        rivalCards: [strongCard.id, superCard.id],
      };
      const originalMatch = JSON.stringify(matchToWin);

      const wonMatch = layer.rule.playRound(matchToWin, "protein", cards);
      const lostMatch = layer.rule.playRound(matchToLose, "protein", cards);
      const drawnMatch = layer.rule.playRound(matchToDraw, "protein", cards);
      const [superRound] = layer.rule.playRound(
        { ...matchToWin, playerCards: [superCard.id] },
        "protein",
        cards,
      ).rounds;

      return {
        giveCardsAndBasketToWinner:
          wonMatch.playerCards.join() ==
            [superCard.id, strongCard.id, weakCard.id, ...basket].join() &&
          wonMatch.rivalCards.join() == strongPanc.id &&
          wonMatch.basket.length == 0,
        putWinnersCardFirst:
          lostMatch.rivalCards.join() ==
          [superCard.id, strongCard.id, weakCard.id, ...basket].join(),
        giveTurnToWinner:
          wonMatch.turn == "player" && lostMatch.turn == "rival",
        putCardsInBasketWhenDrawn:
          drawnMatch.basket.join() == [strongCard.id, strongCard.id].join(),
        keepTurnWhenDrawn: drawnMatch.turn == "rival",
        rememberRound:
          JSON.stringify(wonMatch.rounds) ==
          JSON.stringify([
            {
              attributeId: "protein",
              chooser: "player",
              playerCard: strongCard.id,
              rivalCard: weakCard.id,
              winner: "player",
              super: false,
              wonCards: [strongCard.id, weakCard.id, ...basket],
            },
          ]),
        rememberSuperWin: superRound.super,
        keepGivenMatch: JSON.stringify(matchToWin) == originalMatch,
      };
    },
    getRoundLimit: async () => {
      return {
        limitQuickMatch: layer.rule.getRoundLimit("quick") == 20,
        notLimitClassicMatch: layer.rule.getRoundLimit("classic") == Infinity,
      };
    },
    getChampion: async () => {
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: [],
        rivalCards: [],
        basket: [],
        rounds: [],
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const ongoingMatch = {
        ...match,
        playerCards: ["1", "2"],
        rivalCards: ["3"],
      };
      const lastRounds = Array(20).fill(round);

      return {
        waitForEnd: layer.rule.getChampion(ongoingMatch) == "",
        winWithAllCards:
          layer.rule.getChampion({ ...ongoingMatch, rivalCards: [] }) ==
            "player" &&
          layer.rule.getChampion({ ...ongoingMatch, playerCards: [] }) ==
            "rival",
        winWithMoreCardsAtRoundLimit:
          layer.rule.getChampion({ ...ongoingMatch, rounds: lastRounds }) ==
          "player",
        drawWithSameQuantity:
          layer.rule.getChampion({
            ...ongoingMatch,
            playerCards: ["1"],
            rounds: lastRounds,
          }) == "draw",
        goOnAfterLimitInClassicMatch:
          layer.rule.getChampion({
            ...ongoingMatch,
            mode: "classic",
            rounds: lastRounds,
          }) == "",
      };
    },
    getSummary: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: [],
        rivalCards: [],
        basket: [],
        rounds: [],
      };
      const round: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: "1",
        rivalCard: "2",
        winner: "player",
        super: false,
        wonCards: ["1", "2"],
      };
      const [superCard] = cards.filter((card) => card.super);
      const commonCards = cards.filter(({ type }) => type == "common");
      const [strongCard, weakCard] = [...commonCards].sort(
        (first, second) => second.values.protein - first.values.protein,
      );
      const wonRound = {
        ...round,
        playerCard: strongCard.id,
        rivalCard: weakCard.id,
      };
      const summary = layer.rule.getSummary(
        {
          ...match,
          rounds: [
            { ...wonRound, playerCard: superCard.id, super: true },
            wonRound,
            wonRound,
            { ...round, winner: "rival" },
            { ...round, winner: "draw" },
          ],
        },
        cards,
      );
      const emptySummary = layer.rule.getSummary(match, cards);

      return {
        countResults:
          summary.wins == 3 && summary.losses == 1 && summary.draws == 1,
        countSuperWins: summary.superWins == 1,
        getBiggestMargin:
          summary.bestAttributeId == "protein" &&
          summary.bestMargin ==
            Number(
              (strongCard.values.protein - weakCard.values.protein).toFixed(2),
            ),
        getCardWithMostWins:
          summary.bestCard == strongCard.id && summary.bestCardWins == 2,
        summarizeMatchWithoutWins:
          emptySummary.wins == 0 &&
          emptySummary.bestCard == "" &&
          emptySummary.bestAttributeId == "",
      };
    },
    getWinChance: async () => {
      const { cards } = asset;
      const [superCard] = cards.filter((card) => card.super);
      const commonCards = cards.filter(({ type }) => type == "common");
      const [strongCard, weakCard] = [...commonCards].sort(
        (first, second) => second.values.protein - first.values.protein,
      );
      const strongChance = layer.rule.getWinChance(
        strongCard,
        "protein",
        cards,
      );
      const weakerCards = cards.filter(
        (card) =>
          layer.rule.compareCards(strongCard, card, "protein") == "player",
      );

      return {
        countWins: strongChance >= weakerCards.length / 31 && strongChance <= 1,
        increaseWithValue:
          strongChance > layer.rule.getWinChance(weakCard, "protein", cards),
        countSuperWins:
          layer.rule.getWinChance(superCard, "protein", cards) >=
          commonCards.length / 31,
      };
    },
    getBestAttribute: async () => {
      const { attributes, cards } = asset;

      return {
        chooseHighestChance: cards.every((card) =>
          attributes.every(
            ({ id }) =>
              layer.rule.getWinChance(card, id, cards) <=
              layer.rule.getWinChance(
                card,
                layer.rule.getBestAttribute(card, attributes, cards),
                cards,
              ),
          ),
        ),
      };
    },
  },
  sound: {
    getStreak: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: Array(16).fill("1"),
        rivalCards: Array(16).fill("2"),
        basket: [],
        rounds: [],
      };
      const [strongCard, ...weakerCards] = cards
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const wonRound: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: strongCard.id,
        rivalCard: weakCard.id,
        winner: "player",
        super: false,
        wonCards: [strongCard.id, weakCard.id],
      };
      const lostRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        playerCard: weakCard.id,
        rivalCard: strongCard.id,
        winner: "rival",
      };
      const drawnRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        winner: "draw",
        wonCards: [],
      };

      return {
        countLastWins:
          layer.sound.getStreak({
            ...match,
            rounds: [wonRound, lostRound, wonRound, wonRound],
          }) == 2,
        countEveryRound:
          layer.sound.getStreak({
            ...match,
            rounds: [lostRound, lostRound],
          }) == 2,
        stopWhenDrawn:
          layer.sound.getStreak({
            ...match,
            rounds: [wonRound, drawnRound],
          }) == 0,
        startWithZero: layer.sound.getStreak(match) == 0,
      };
    },
    getEvent: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: Array(16).fill("1"),
        rivalCards: Array(16).fill("2"),
        basket: [],
        rounds: [],
      };
      const [strongCard, ...weakerCards] = cards
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const wonRound: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: strongCard.id,
        rivalCard: weakCard.id,
        winner: "player",
        super: false,
        wonCards: [strongCard.id, weakCard.id],
      };
      const lostRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        playerCard: weakCard.id,
        rivalCard: strongCard.id,
        winner: "rival",
      };
      const drawnRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        winner: "draw",
        wonCards: [],
      };
      const closeRound = { ...wonRound, rivalCard: strongCard.id };
      const basketRound = {
        ...wonRound,
        wonCards: [...wonRound.wonCards, "1", "2"],
      };
      const events = {
        win: [wonRound],
        loss: [lostRound],
        draw: [drawnRound],
        "player-super": [{ ...wonRound, super: true }],
        "rival-super": [{ ...lostRound, super: true }],
        basket: [basketRound],
        "close-call": [closeRound],
        "player-streak": [wonRound, wonRound, wonRound],
        "rival-streak": [lostRound, lostRound, lostRound],
      };

      return {
        announceStart:
          layer.sound.getEvent(match, "before", cards) == "match-start",
        announceLastRound:
          layer.sound.getEvent(
            { ...match, rounds: Array(19).fill(wonRound) },
            "before",
            cards,
          ) == "last-round",
        stayQuietBeforeOtherRounds:
          layer.sound.getEvent(
            { ...match, rounds: [wonRound] },
            "before",
            cards,
          ) == "",
        describeRound: Object.entries(events).every(
          ([event, rounds]) =>
            layer.sound.getEvent({ ...match, rounds }, "after", cards) == event,
        ),
        announceChampion:
          layer.sound.getEvent(
            { ...match, rounds: [wonRound], rivalCards: [] },
            "after",
            cards,
          ) == "match-win" &&
          layer.sound.getEvent(
            { ...match, rounds: [lostRound], playerCards: [] },
            "after",
            cards,
          ) == "match-loss" &&
          layer.sound.getEvent(
            { ...match, rounds: Array(20).fill(drawnRound) },
            "after",
            cards,
          ) == "match-draw",
      };
    },
    getMood: async () => {
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: Array(16).fill("1"),
        rivalCards: Array(16).fill("2"),
        basket: [],
        rounds: [],
      };

      return {
        feelAheadWithManyCards:
          layer.sound.getMood({
            ...match,
            playerCards: Array(13).fill("1"),
            rivalCards: Array(19).fill("2"),
          }) == "ahead",
        feelBehindWithFewCards:
          layer.sound.getMood({
            ...match,
            playerCards: Array(19).fill("1"),
            rivalCards: Array(13).fill("2"),
          }) == "behind",
        feelEven: layer.sound.getMood(match) == "even",
      };
    },
    getExpression: async () => {
      const { cards } = asset;
      const match: MODEL["Data"]["Match"] = {
        id: "m1",
        mode: "quick",
        rivalId: "seu-ze",
        seed: "seed",
        turn: "player",
        playerCards: Array(16).fill("1"),
        rivalCards: Array(16).fill("2"),
        basket: [],
        rounds: [],
      };
      const [strongCard, ...weakerCards] = cards
        .filter(({ type }) => type == "common")
        .sort((first, second) => second.values.protein - first.values.protein);
      const weakCard = weakerCards[weakerCards.length - 1];
      const wonRound: MODEL["Data"]["Round"] = {
        attributeId: "protein",
        chooser: "player",
        playerCard: strongCard.id,
        rivalCard: weakCard.id,
        winner: "player",
        super: false,
        wonCards: [strongCard.id, weakCard.id],
      };
      const lostRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        playerCard: weakCard.id,
        rivalCard: strongCard.id,
        winner: "rival",
      };
      const drawnRound: MODEL["Data"]["Round"] = {
        ...wonRound,
        winner: "draw",
        wonCards: [],
      };

      return {
        thinkOnOwnTurn:
          layer.sound.getExpression(match, "before") == "neutral" &&
          layer.sound.getExpression({ ...match, turn: "rival" }, "before") ==
            "thinking",
        reactToRound:
          layer.sound.getExpression(
            { ...match, rounds: [wonRound] },
            "after",
          ) == "frustrated" &&
          layer.sound.getExpression(
            { ...match, rounds: [lostRound] },
            "after",
          ) == "celebrating" &&
          layer.sound.getExpression(
            { ...match, rounds: [drawnRound] },
            "after",
          ) == "thinking",
        reactToEnd:
          layer.sound.getExpression({ ...match, rivalCards: [] }, "end") ==
            "frustrated" &&
          layer.sound.getExpression({ ...match, playerCards: [] }, "end") ==
            "celebrating" &&
          layer.sound.getExpression(
            { ...match, rounds: Array(20).fill(wonRound) },
            "end",
          ) == "neutral",
      };
    },
    getSoundVolume: async () => {
      const volumes = [0, 1, 2, 3, 4, 5].map((level) =>
        layer.sound.getSoundVolume(level),
      );

      return {
        silenceAtZero: volumes[0] == 0,
        increaseWithLevel: volumes
          .slice(1)
          .every((volume, position) => volume > volumes[position]),
      };
    },
    getMusicVolume: async () => {
      const volumes = [0, 1, 2, 3, 4, 5].map((level) =>
        layer.sound.getMusicVolume(level, "match"),
      );

      return {
        silenceAtZero: volumes[0] == 0,
        increaseWithLevel: volumes
          .slice(1)
          .every((volume, position) => volume > volumes[position]),
        lowerInMenu: layer.sound.getMusicVolume(3, "menu") < volumes[3],
      };
    },
  },
});

export default PROCEDURE;
