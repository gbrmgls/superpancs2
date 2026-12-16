import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./index.ts";

const sound: MODEL["PROCEDURE"]["sound"] = {
  getStreak(match) {
    const winners = match.rounds.map(({ winner }) => winner).reverse();
    const [lastWinner] = winners;
    const streakEnd = winners.findIndex((winner) => winner != lastWinner);

    if (lastWinner === undefined || lastWinner == "draw") {
      return 0;
    }

    return streakEnd == -1 ? winners.length : streakEnd;
  },
  getEvent(match, moment, cards) {
    const champion = PROCEDURE.rule.getChampion(match);
    const roundLimit = PROCEDURE.rule.getRoundLimit(match.mode);
    const playedRounds = match.rounds.length;

    if (moment == "before" && playedRounds > 0) {
      return playedRounds + 1 == roundLimit ? "last-round" : "";
    }

    if (playedRounds == 0) {
      return moment == "before" ? "match-start" : "";
    }

    if (champion != "") {
      return { player: "match-win", rival: "match-loss", draw: "match-draw" }[
        champion
      ];
    }

    const closeness = 0.1;
    const longStreak = 3;
    const round = match.rounds[match.rounds.length - 1];
    const [playerCard, rivalCard] = [round.playerCard, round.rivalCard].map(
      (cardId) => cards.find(({ id }) => id == cardId) as MODEL["Data"]["Card"],
    );
    const playerValue = playerCard.values[round.attributeId];
    const rivalValue = rivalCard.values[round.attributeId];
    const hasWinner = round.winner != "draw";
    const isClose =
      Math.abs(playerValue - rivalValue) <
      closeness * Math.max(playerValue, rivalValue);

    if (round.super) {
      return round.winner == "player" ? "player-super" : "rival-super";
    }

    if (round.wonCards.length > 2) {
      return "basket";
    }

    if (hasWinner && isClose) {
      return "close-call";
    }

    if (this.getStreak(match) >= longStreak) {
      return round.winner == "player" ? "player-streak" : "rival-streak";
    }

    return { player: "win", rival: "loss", draw: "draw" }[round.winner];
  },
  getMood(match) {
    const bigDifference = 6;
    const fewCards = 4;
    const difference = match.rivalCards.length - match.playerCards.length;

    if (difference >= bigDifference) {
      return "ahead";
    }

    return difference <= -bigDifference || match.rivalCards.length <= fewCards
      ? "behind"
      : "even";
  },
  getExpression(match, moment) {
    if (moment == "before") {
      return match.turn == "player" ? "neutral" : "thinking";
    }

    const champion = PROCEDURE.rule.getChampion(match);
    const winner =
      moment == "end"
        ? champion
        : match.rounds[match.rounds.length - 1]?.winner;

    if (winner == "player") {
      return "frustrated";
    }

    if (winner == "rival") {
      return "celebrating";
    }

    return moment == "end" ? "neutral" : "thinking";
  },
  getSoundVolume(level) {
    return [0, 0.3, 0.55, 0.8, 1, 1.4][level];
  },
  getMusicVolume(level, mood) {
    return (
      [0, 0.4, 0.7, 1, 1.3, 1.6][level] *
      { showcase: 0.75, menu: 0.6, match: 0.85 }[mood]
    );
  },
};

export default sound;
