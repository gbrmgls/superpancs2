import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./index.ts";

const rule: MODEL["PROCEDURE"]["rule"] = {
  isSuperWin(card, otherCard) {
    return card.super && otherCard.type == "common";
  },
  compareCards(playerCard, rivalCard, attributeId) {
    if (this.isSuperWin(playerCard, rivalCard)) {
      return "player";
    }

    if (this.isSuperWin(rivalCard, playerCard)) {
      return "rival";
    }

    const playerValue = playerCard.values[attributeId];
    const rivalValue = rivalCard.values[attributeId];

    if (playerValue == rivalValue) {
      return "draw";
    }

    return playerValue > rivalValue ? "player" : "rival";
  },
  dealCards(match, cards) {
    const cardIds = PROCEDURE.random.shuffle(
      cards.map(({ id }) => id),
      `${match.seed}:deal`,
    );
    const half = cardIds.length / 2;

    return {
      ...match,
      turn: "player",
      playerCards: cardIds.slice(0, half),
      rivalCards: cardIds.slice(half),
      basket: [],
      rounds: [],
    };
  },
  playRound(match, attributeId, cards) {
    const [playerCard, rivalCard] = [
      match.playerCards[0],
      match.rivalCards[0],
    ].map(
      (cardId) => cards.find(({ id }) => id == cardId) as MODEL["Data"]["Card"],
    );
    const winner = this.compareCards(playerCard, rivalCard, attributeId);
    const roundCards =
      winner == "rival"
        ? [rivalCard.id, playerCard.id]
        : [playerCard.id, rivalCard.id];
    const wonCards = winner == "draw" ? [] : [...roundCards, ...match.basket];

    return {
      ...match,
      turn: winner == "draw" ? match.turn : winner,
      playerCards: [
        ...match.playerCards.slice(1),
        ...(winner == "player" ? wonCards : []),
      ],
      rivalCards: [
        ...match.rivalCards.slice(1),
        ...(winner == "rival" ? wonCards : []),
      ],
      basket: winner == "draw" ? [...match.basket, ...roundCards] : [],
      rounds: [
        ...match.rounds,
        {
          attributeId,
          chooser: match.turn,
          playerCard: playerCard.id,
          rivalCard: rivalCard.id,
          winner,
          super:
            this.isSuperWin(playerCard, rivalCard) ||
            this.isSuperWin(rivalCard, playerCard),
          wonCards,
        },
      ],
    };
  },
  getRoundLimit(mode) {
    return mode == "quick" ? 20 : Infinity;
  },
  getChampion(match) {
    const playerQuantity = match.playerCards.length;
    const rivalQuantity = match.rivalCards.length;

    if (
      playerQuantity > 0 &&
      rivalQuantity > 0 &&
      match.rounds.length < this.getRoundLimit(match.mode)
    ) {
      return "";
    }

    if (playerQuantity == rivalQuantity) {
      return "draw";
    }

    return playerQuantity > rivalQuantity ? "player" : "rival";
  },
  getSummary(match, cards) {
    const playerWins = match.rounds.filter(({ winner }) => winner == "player");
    const [bestRound] = playerWins
      .filter((round) => !round.super)
      .map(({ attributeId, playerCard, rivalCard }) => {
        const [card, otherCard] = [playerCard, rivalCard].map(
          (cardId) =>
            cards.find(({ id }) => id == cardId) as MODEL["Data"]["Card"],
        );
        const margin = card.values[attributeId] - otherCard.values[attributeId];

        return { attributeId, margin: Math.round(margin * 100) / 100 };
      })
      .sort((first, second) => second.margin - first.margin);
    const [bestCard] = playerWins
      .map(({ playerCard }) => ({
        id: playerCard,
        wins: playerWins.filter((round) => round.playerCard == playerCard)
          .length,
      }))
      .sort((first, second) => second.wins - first.wins);

    return {
      wins: playerWins.length,
      losses: match.rounds.filter(({ winner }) => winner == "rival").length,
      draws: match.rounds.filter(({ winner }) => winner == "draw").length,
      superWins: playerWins.filter((round) => round.super).length,
      bestMargin: bestRound?.margin ?? 0,
      bestAttributeId: bestRound?.attributeId ?? "",
      bestCard: bestCard?.id ?? "",
      bestCardWins: bestCard?.wins ?? 0,
    };
  },
  getWinChance(card, attributeId, cards) {
    const otherCards = cards.filter(({ id }) => id != card.id);
    const results = otherCards.map((otherCard) =>
      this.compareCards(card, otherCard, attributeId),
    );
    const wins = results.filter((winner) => winner == "player").length;
    const draws = results.filter((winner) => winner == "draw").length;

    return (wins + draws / 2) / otherCards.length;
  },
  getBestAttribute(card, attributes, cards) {
    const [bestAttribute] = attributes
      .map(({ id }) => ({ id, chance: this.getWinChance(card, id, cards) }))
      .sort((first, second) => second.chance - first.chance);

    return bestAttribute.id;
  },
};

export default rule;
