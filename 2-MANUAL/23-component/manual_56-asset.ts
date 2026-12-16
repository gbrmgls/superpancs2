import type { MODEL } from "../../1-MODEL/index.ts";

const asset = (
  layer: MODEL["COMPONENT"],
  { INSTRUMENT }: { INSTRUMENT: MODEL["INSTRUMENT"] },
): ReturnType<MODEL["MANUAL"]["COMPONENT"]>["asset"] => ({
  updateAsset: async () => {
    const dataTypes = ["attributes", "cards", "rivals", "lines", "sounds"];
    const originalItems = dataTypes.map((dataType) => ({
      dataType,
      items: INSTRUMENT.memory.getMemory(dataType),
    }));
    const [attribute] = layer.asset.getAttribute();
    const [card] = layer.asset.getCard();
    const [rival] = layer.asset.getRival();
    const [line] = layer.asset.getLine("narrator", "draw");
    const [sound] = layer.asset.getSound();
    const newAsset = {
      attributes: [attribute],
      cards: [{ ...card, id: "new" }],
      rivals: [rival],
      lines: [line],
      sounds: [sound],
    };

    try {
      layer.asset.updateAsset(newAsset);

      return {
        replaceAsset:
          layer.asset.getAttribute().length == 1 &&
          layer.asset.getRival().length == 1 &&
          layer.asset.getLine("narrator", "draw").length == 1 &&
          layer.asset.getSound().length == 1 &&
          layer.asset
            .getCard()
            .map(({ id }) => id)
            .join() == "new",
      };
    } finally {
      originalItems.map(({ dataType, items }) =>
        INSTRUMENT.memory.setMemory(dataType, items),
      );
    }
  },
  getAttribute: async () => {
    const attributeIds = ["calories", "protein", "salt"];

    return {
      getAllAttributesByDefault:
        layer.asset
          .getAttribute()
          .map(({ id }) => id)
          .join() == "protein,carbohydrate,fiber,calories",
      getAttributesInGivenOrder:
        layer.asset
          .getAttribute(attributeIds)
          .map(({ id }) => id)
          .join() == "calories,protein",
    };
  },
  getCard: async () => {
    const cards = layer.asset.getCard();
    const attributeIds = layer.asset.getAttribute().map(({ id }) => id);
    const [changedOutside] = layer.asset.getCard(["1"]);

    changedOutside.values.protein = 100;

    return {
      getAllCardsByDefault:
        cards.length == 32 && new Set(cards.map(({ id }) => id)).size == 32,
      getCardsInGivenOrder:
        layer.asset
          .getCard(["24", "missing", "1"])
          .map(({ id }) => id)
          .join() == "24,1",
      haveOneSuperCard:
        cards
          .filter((card) => card.super)
          .map(({ name }) => name)
          .join() == "Ora-pro-nóbis",
      giveEveryAttributeToEveryCard: cards.every(({ values }) =>
        attributeIds.every((attributeId) =>
          Number.isFinite(values[attributeId]),
        ),
      ),
      returnCopy:
        layer.asset.getCard(["1"])[0].values.protein == cards[0].values.protein,
    };
  },
  getRival: async () => {
    return {
      getAllRivalsByDefault:
        layer.asset
          .getRival()
          .map(({ id, level }) => `${id}:${level}`)
          .join() == "seu-ze:easy,dona-cida:hard",
      getRival:
        layer.asset.getRival(["dona-cida", "missing"])[0].id == "dona-cida",
      ignoreUnknownRival: layer.asset.getRival(["missing"]).length == 0,
    };
  },
  getSound: async () => {
    const effects = [
      ...["choose", "turn", "land", "basket", "whistle", "win", "loss"],
      ...["draw", "super", "match-win", "match-loss", "match-draw"],
    ];
    const music = ["music-showcase", "music-menu", "music-match"];

    return {
      haveEveryEffect:
        layer.asset
          .getSound(effects)
          .filter(({ loopDuration }) => loopDuration == 0).length ==
        effects.length,
      loopMusic:
        layer.asset
          .getSound(music)
          .filter(({ loopDuration }) => loopDuration > 0).length ==
        music.length,
      ignoreUnknownSound: layer.asset.getSound(["missing"]).length == 0,
    };
  },
  getLine: async () => {
    const speakers: MODEL["Data"]["Line"]["speaker"][] = [
      "ticker",
      "narrator",
      "commentator",
    ];
    const events = [
      ...["match-start", "last-round", "win", "loss", "draw"],
      ...["player-super", "rival-super", "basket", "close-call"],
      ...["player-streak", "rival-streak"],
      ...["match-win", "match-loss", "match-draw"],
    ];
    const expressions = ["neutral", "thinking", "celebrating", "frustrated"];
    const moods = ["ahead", "even", "behind"];
    const attributeIds = layer.asset.getAttribute().map(({ id }) => id);

    const winLines = layer.asset.getLine("narrator", "win", "protein");
    const drawLines = layer.asset.getLine("narrator", "draw");

    return {
      getLine:
        winLines.length > 0 &&
        winLines.every(
          (line) =>
            line.speaker == "narrator" &&
            line.event == "win" &&
            line.group == "protein",
        ),
      haveLineForEveryEvent: speakers.every((speaker) =>
        events.every((event) =>
          attributeIds.every(
            (group) => layer.asset.getLine(speaker, event, group).length > 0,
          ),
        ),
      ),
      haveRivalLineForEveryMood: layer.asset
        .getRival()
        .every(({ id }) =>
          expressions.every((expression) =>
            moods.every(
              (mood) => layer.asset.getLine(id, expression, mood).length > 0,
            ),
          ),
        ),
      fallBackToGeneralGroup:
        JSON.stringify(layer.asset.getLine("narrator", "draw", "protein")) ==
        JSON.stringify(drawLines),
      ignoreUnknownEvent:
        layer.asset.getLine("narrator", "missing").length == 0,
    };
  },
});

export default asset;
