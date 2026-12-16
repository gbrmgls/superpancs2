import type { MODEL } from "../../1-MODEL/index.ts";

const play = (
  layer: MODEL["OPERATION"],
  {
    PROCEDURE,
    INSTRUMENT,
    COMPONENT,
    SYSTEM,
  }: {
    PROCEDURE: MODEL["PROCEDURE"];
    INSTRUMENT: MODEL["INSTRUMENT"];
    COMPONENT: MODEL["COMPONENT"];
    SYSTEM: MODEL["SYSTEM"];
  },
): ReturnType<MODEL["MANUAL"]["OPERATION"]>["play"] => ({
  startMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = await layer.play.startMatch("quick", "seu-ze", "seed");

    try {
      const invalidModeError = await layer.play
        .startMatch("long" as any, "seu-ze")
        .catch((error) => error);
      const unknownRivalError = await layer.play
        .startMatch("quick", "tiao" as any)
        .catch((error) => error);
      const invalidSeedError = await layer.play
        .startMatch("quick", "seu-ze", "")
        .catch((error) => error);

      return {
        startMatch: match.playerCards.length == 16 && match.seed == "seed",
        rejectInvalidMode: invalidModeError instanceof Error,
        rejectUnknownRival: unknownRivalError.cause?.code == "unknown",
        rejectInvalidSeed: invalidSeedError instanceof Error,
      };
    } finally {
      await layer.play.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  getMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = await layer.play.startMatch("quick", "seu-ze");

    try {
      const invalidIdsError = await layer.play
        .getMatch(match.id as any)
        .catch((error) => error);

      return {
        getMatch:
          JSON.stringify(await layer.play.getMatch([match.id])) ==
          JSON.stringify([match]),
        ignoreUnknownMatch:
          (await layer.play.getMatch([crypto.randomUUID()])).length == 0,
        rejectInvalidIds: invalidIdsError instanceof Error,
      };
    } finally {
      await layer.play.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  playRound: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = await layer.play.startMatch("quick", "seu-ze", "seed");

    try {
      const missingAttributeError = await layer.play
        .playRound(match.id)
        .catch((error) => error);
      const unknownAttributeError = await layer.play
        .playRound(match.id, "salt" as any)
        .catch((error) => error);
      const unknownMatchError = await layer.play
        .playRound(crypto.randomUUID(), "protein")
        .catch((error) => error);
      const playedMatch = await layer.play.playRound(match.id, "protein");

      COMPONENT.match.updateMatch([{ ...match, turn: "rival" }]);

      const otherTurnError = await layer.play
        .playRound(match.id, "protein")
        .catch((error) => error);

      COMPONENT.match.updateMatch([{ ...match, rivalCards: [] }]);

      const finishedMatchError = await layer.play
        .playRound(match.id, "protein")
        .catch((error) => error);

      return {
        playRound: playedMatch.rounds.length == 1,
        rejectMissingAttribute: missingAttributeError instanceof Error,
        rejectUnknownAttribute: unknownAttributeError.cause?.code == "unknown",
        rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
        rejectChoiceOnRivalTurn: `${otherTurnError}`.includes("rival's turn"),
        rejectFinishedMatch: `${finishedMatchError}`.includes("over"),
      };
    } finally {
      await layer.play.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
    }
  },
  deleteMatch: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const match = await layer.play.startMatch("quick", "seu-ze");

    COMPONENT.setting.updateSetting(originalSetting);

    const deleted = await layer.play.deleteMatch([match.id]);
    const unknownMatchError = await layer.play
      .deleteMatch([match.id])
      .catch((error) => error);
    const missingIdsError = await layer.play
      .deleteMatch([])
      .catch((error) => error);

    return {
      deleteMatch:
        deleted && (await layer.play.getMatch([match.id])).length == 0,
      rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
      rejectMissingIds: missingIdsError instanceof Error,
    };
  },
  getBroadcast: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
    const match = await layer.play.startMatch("quick", "seu-ze");

    try {
      const unknownMatchError = await layer.play
        .getBroadcast(crypto.randomUUID(), "before")
        .catch((error) => error);
      const invalidMomentError = await layer.play
        .getBroadcast(match.id, "end" as any)
        .catch((error) => error);

      return {
        getBroadcast:
          (await layer.play.getBroadcast(match.id, "before"))[0].speaker ==
          "ticker",
        rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
        rejectInvalidMoment: invalidMomentError instanceof Error,
      };
    } finally {
      await layer.play.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
      INSTRUMENT.memory.setMemory("pickedLines", originalLines);
    }
  },
  getRivalLine: async () => {
    const originalSetting = COMPONENT.setting.getSetting();
    const originalLines = INSTRUMENT.memory.getMemory("pickedLines");
    const match = await layer.play.startMatch("quick", "dona-cida");

    try {
      COMPONENT.match.updateMatch([{ ...match, turn: "rival" }]);

      const [line] = await layer.play.getRivalLine(match.id, "before");
      const unknownMatchError = await layer.play
        .getRivalLine(crypto.randomUUID(), "before")
        .catch((error) => error);
      const invalidMomentError = await layer.play
        .getRivalLine(match.id, "later" as any)
        .catch((error) => error);

      return {
        getRivalLine: line.speaker == "dona-cida",
        rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
        rejectInvalidMoment: invalidMomentError instanceof Error,
      };
    } finally {
      await layer.play.deleteMatch([match.id]);
      COMPONENT.setting.updateSetting(originalSetting);
      INSTRUMENT.memory.setMemory("pickedLines", originalLines);
    }
  },
});

export default play;
