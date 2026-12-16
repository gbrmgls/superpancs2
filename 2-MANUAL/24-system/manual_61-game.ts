import type { MODEL } from "../../1-MODEL/index.ts";

const game = (
  layer: MODEL["SYSTEM"],
  {
    PROCEDURE,
    INSTRUMENT,
    COMPONENT,
  }: {
    PROCEDURE: MODEL["PROCEDURE"];
    INSTRUMENT: MODEL["INSTRUMENT"];
    COMPONENT: MODEL["COMPONENT"];
  },
): ReturnType<MODEL["MANUAL"]["SYSTEM"]>["game"] => ({
  startMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = layer.game.startMatch("classic", "dona-cida", "seed");
    const otherMatch = layer.game.startMatch("classic", "dona-cida", "seed");

    try {
      const setting = COMPONENT.setting.getSetting();

      return {
        startMatch:
          JSON.stringify(layer.game.getMatch([match.id])) ==
            JSON.stringify([match]) &&
          match.mode == "classic" &&
          match.rivalId == "dona-cida",
        dealCards:
          match.playerCards.length == 16 && match.rivalCards.length == 16,
        dealSameCardsWithSameSeed:
          match.playerCards.join() == otherMatch.playerCards.join(),
        rememberChoices:
          setting.mode == "classic" && setting.rivalId == "dona-cida",
      };
    } finally {
      layer.game.deleteMatch([match.id, otherMatch.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  getMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = layer.game.startMatch("quick", "seu-ze");

    try {
      return {
        getMatch: layer.game.getMatch([match.id])[0].id == match.id,
        getAllMatchesByDefault: layer.game
          .getMatch()
          .some(({ id }) => id == match.id),
      };
    } finally {
      layer.game.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  playRound: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const easyMatch = layer.game.startMatch("quick", "seu-ze", "seed");
    const hardMatch = layer.game.startMatch("quick", "dona-cida", "seed");

    try {
      const [rivalCard] = COMPONENT.asset.getCard([hardMatch.rivalCards[0]]);
      const playedMatch = layer.game.playRound(easyMatch.id, "fiber");

      COMPONENT.match.updateMatch([
        { ...easyMatch, turn: "rival" },
        { ...hardMatch, turn: "rival" },
      ]);

      const [easyRound] = layer.game.playRound(easyMatch.id).rounds;

      COMPONENT.match.updateMatch([{ ...easyMatch, turn: "rival" }]);

      const [repeatedRound] = layer.game.playRound(easyMatch.id).rounds;
      const [hardRound] = layer.game.playRound(hardMatch.id).rounds;

      return {
        playChosenAttribute:
          playedMatch.rounds.length == 1 &&
          playedMatch.rounds[0].attributeId == "fiber" &&
          playedMatch.rounds[0].chooser == "player",
        chooseForRival:
          easyRound.chooser == "rival" &&
          COMPONENT.asset.getAttribute([easyRound.attributeId]).length == 1,
        repeatRivalChoiceWithSameSeed:
          easyRound.attributeId == repeatedRound.attributeId,
        chooseBestAttributeForHardRival:
          hardRound.attributeId ==
          PROCEDURE.rule.getBestAttribute(
            rivalCard,
            COMPONENT.asset.getAttribute(),
            COMPONENT.asset.getCard(),
          ),
      };
    } finally {
      layer.game.deleteMatch([easyMatch.id, hardMatch.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  deleteMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = layer.game.startMatch("quick", "seu-ze");

    COMPONENT.setting.updateSetting(originalSetting);

    return {
      deleteMatch:
        layer.game.deleteMatch([match.id]) &&
        layer.game.getMatch([match.id]).length == 0,
    };
  },
});

export default game;
