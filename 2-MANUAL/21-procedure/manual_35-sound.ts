import type { MODEL } from "../../1-MODEL/index.ts";

const sound = (
  layer: MODEL["PROCEDURE"],
  { cards }: MODEL["Data"]["Asset"],
): ReturnType<MODEL["MANUAL"]["PROCEDURE"]>["sound"] => {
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
    getStreak: async () => {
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
  };
};

export default sound;
