import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./index.ts";

const conversion: MODEL["PROCEDURE"]["conversion"] = {
  argsToJson(args, keys) {
    if (
      !Array.isArray(args) ||
      !args.every((item: any) => typeof item == "string")
    ) {
      throw new Error("args must be an array of strings");
    }

    if (
      keys !== undefined &&
      (!Array.isArray(keys) ||
        !keys.every((key: any) => typeof key == "string"))
    ) {
      throw new Error("keys must be an array of strings");
    }

    const keyPositions: number[] = args
      .map((item, position) => (item.startsWith("-") ? position : -1))
      .filter((position) => position != -1);

    if (keys !== undefined) {
      const unknownKeys = keyPositions
        .map((keyPosition) => args[keyPosition].slice(1))
        .filter((key) => !keys.includes(key));

      if (unknownKeys.length > 0) {
        throw new Error(
          `unknown key ${unknownKeys.map((key) => `-${key}`).join(" ")} (a value that starts with "-" goes in double quotes)`,
        );
      }

      if (args.length > 0 && keyPositions[0] != 0) {
        throw new Error(
          `"${args[0]}" has no key: every value follows its key, as in -mode <mode>`,
        );
      }
    }

    return Object.fromEntries(
      keyPositions.map((keyPosition, keyNumber) => {
        const values = args
          .slice(keyPosition + 1, keyPositions[keyNumber + 1] ?? args.length)
          .map((value) =>
            value.length >= 3 &&
            value.startsWith('"') &&
            value.endsWith('"') &&
            (value.slice(1, -1).startsWith("-") ||
              value.slice(1, -1).startsWith('"'))
              ? value.slice(1, -1)
              : value,
          );

        return [
          args[keyPosition].slice(1),
          values.length == 0 ? true : values.length == 1 ? values[0] : values,
        ];
      }),
    );
  },
  textToHash(text) {
    return [...text].reduce(
      (hash, letter) =>
        Math.imul(hash ^ Number(letter.codePointAt(0)), 0x01000193) >>> 0,
      0x811c9dc5,
    );
  },
  fillText(text, values) {
    return text.replace(/\{(\w+)\}/g, (mark, name) =>
      name in values ? String(values[name]) : mark,
    );
  },
  roundToText(round, rival, attributes, cards) {
    const [attribute] = attributes.filter(({ id }) => id == round.attributeId);
    const [playerCard, rivalCard] = [round.playerCard, round.rivalCard].map(
      (cardId) => cards.find(({ id }) => id == cardId) as MODEL["Data"]["Card"],
    );
    const [playerValue, rivalValue] = [playerCard, rivalCard].map(
      ({ values }) =>
        `${values[attribute.id].toLocaleString("pt-BR")} ${attribute.unit}`,
    );
    const superCard = playerCard.super ? playerCard : rivalCard;
    const basketQuantity = round.wonCards.length - 2;
    const basketCards = basketQuantity == 1 ? "carta" : "cartas";

    return [
      ...(round.chooser == "rival"
        ? [`${rival.name} escolheu ${attribute.name}.`]
        : []),
      round.super
        ? `Super PANC! A ${superCard.name} vence qualquer hortaliça comum.`
        : `${attribute.name}: ${playerCard.name} ${playerValue} × ${rivalValue} ${rivalCard.name}.`,
      ...(basketQuantity > 0
        ? [`Levou também ${basketQuantity} ${basketCards} da cesta.`]
        : []),
    ].join(" ");
  },
  endingToText(match, rival) {
    const champion = PROCEDURE.rule.getChampion(match);
    const rounds = match.rounds.length;
    const roundCount = `${rounds} ${rounds == 1 ? "rodada" : "rodadas"}`;
    const winner = champion == "player" ? "você" : rival.name;
    const hasCardsLeft =
      match.playerCards.length > 0 && match.rivalCards.length > 0;

    if (!hasCardsLeft) {
      return champion == "draw"
        ? "As últimas cartas dos dois empataram e ninguém ficou com cartas na mão."
        : `${champion == "player" ? "Você" : rival.name} ficou com todas as cartas em ${roundCount}.`;
    }

    return [
      champion == "draw"
        ? `Depois de ${roundCount}, vocês terminaram com a mesma quantidade de cartas.`
        : `Depois de ${roundCount}, ${winner} terminou com mais cartas.`,
      ...(match.basket.length > 0
        ? [
            `${match.basket.length} cartas ficaram na cesta do empate e não contam.`,
          ]
        : []),
    ].join(" ");
  },
};

export default conversion;
