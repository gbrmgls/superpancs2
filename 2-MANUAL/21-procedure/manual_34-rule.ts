import type { MODEL } from "../../1-MODEL/index.ts";

const rule = (
  layer: MODEL["PROCEDURE"],
  { attributes, cards }: MODEL["Data"]["Asset"],
): ReturnType<MODEL["MANUAL"]["PROCEDURE"]>["rule"] => {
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
  const pancCards = cards.filter((card) => card.type == "panc" && !card.super);
  const [strongCard, weakCard] = [...commonCards].sort(
    (first, second) => second.values.protein - first.values.protein,
  );
  const [strongPanc] = [...pancCards].sort(
    (first, second) => second.values.calories - first.values.calories,
  );

  return {
    isSuperWin: async () => {
      return {
        beatCommonCard: layer.rule.isSuperWin(superCard, strongCard),
        notBeatPanc: !layer.rule.isSuperWin(superCard, strongPanc),
        notBeatWithCommonCard: !layer.rule.isSuperWin(strongCard, weakCard),
      };
    },
    compareCards: async () => {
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
  };
};

export default rule;
