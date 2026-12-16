import type { MODEL } from "../../1-MODEL/index.ts";

const conversion = (
  layer: MODEL["PROCEDURE"],
  asset: MODEL["Data"]["Asset"],
): ReturnType<MODEL["MANUAL"]["PROCEDURE"]>["conversion"] => ({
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
    const argsWithMisspelledKeys = [...playRoundArgs, "-titel", "cards", "-1"];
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
        JSON.stringify(layer.conversion.argsToJson(argsWithQuotesAndCommas)) ==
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
        JSON.stringify(layer.conversion.argsToJson(argsWithQuotedQuoteText)) ==
        JSON.stringify({ title: `"-1"`, content: [`"q"`, `"`] }),
      acceptGivenKeys:
        JSON.stringify(
          layer.conversion.argsToJson(playRoundArgs, [
            ...playRoundKeys,
            "content",
          ]),
        ) == JSON.stringify(layer.conversion.argsToJson(playRoundArgs)),
      rejectUnknownKey: `${unknownKeyError}`.includes("unknown key -titel -1"),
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
        layer.conversion.fillText(text, { rival: "Seu Zé", rivalCards: 18 }) ==
        "Seu Zé tem 18 cartas, Seu Zé!",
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
});

export default conversion;
