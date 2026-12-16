import type { MODEL } from "../1-MODEL/index.ts";

const OPERATION: MODEL["MANUAL"]["OPERATION"] = (
  layer,
  { PROCEDURE, INSTRUMENT, COMPONENT, SYSTEM },
) => ({
  play: {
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
          rejectUnknownAttribute:
            unknownAttributeError.cause?.code == "unknown",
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
  },
  listen: {
    getSetting: async () => {
      return {
        getSetting:
          JSON.stringify(await layer.listen.getSetting()) ==
          JSON.stringify(SYSTEM.sound.getSetting()),
      };
    },
    updateSetting: async () => {
      const originalSetting = await layer.listen.getSetting();
      const invalidSettings = [
        undefined,
        ...[
          { name: 1 },
          { mode: "long" },
          { rivalId: "tiao" },
          { radio: "yes" },
          { musicLevel: 6 },
          { soundLevel: 1.5 },
          { pace: -1 },
          { pace: undefined },
        ].map((changes) => ({ ...originalSetting, ...changes })),
      ] as any[];

      try {
        const invalidSettingErrors = await Promise.all(
          invalidSettings.map((setting) =>
            layer.listen.updateSetting(setting).catch((error) => error),
          ),
        );

        await layer.listen.updateSetting({
          ...originalSetting,
          autoplay: !originalSetting.autoplay,
          pace: 0.5,
          unknown: true,
        } as any);

        const updatedSetting = await layer.listen.getSetting();

        return {
          updateSetting:
            updatedSetting.autoplay == !originalSetting.autoplay &&
            updatedSetting.pace == 0.5,
          dropUnknownOption: !("unknown" in updatedSetting),
          rejectInvalidSetting: invalidSettingErrors.every(
            (error) => error instanceof Error,
          ),
        };
      } finally {
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    unlockSound: async () => {
      return {
        returnFalseWithoutAudio: (await layer.listen.unlockSound()) === false,
      };
    },
    playEffect: async () => {
      const unknownEffectError = await layer.listen
        .playEffect("missing")
        .catch((error) => error);

      return {
        returnFalseWithoutAudio:
          (await layer.listen.playEffect("win")) === false,
        rejectUnknownEffect: unknownEffectError.cause?.code == "unknown",
      };
    },
    playLine: async () => {
      const [line] = COMPONENT.asset.getLine("narrator", "draw");
      const missingLineError = await layer.listen
        .playLine(undefined as any)
        .catch((error) => error);

      return {
        returnFalseWithoutAudio: (await layer.listen.playLine(line)) === false,
        rejectMissingLine: missingLineError instanceof Error,
      };
    },
    stopLine: async () => {
      return {
        returnFalseWithoutLine: (await layer.listen.stopLine()) === false,
      };
    },
    playMusic: async () => {
      try {
        const played = await layer.listen.playMusic("menu");
        const invalidMoodError = await layer.listen
          .playMusic("party" as any)
          .catch((error) => error);

        return {
          returnFalseWithoutAudio: played === false,
          rememberMoodForUnlock:
            INSTRUMENT.memory.getMemory("music")[0].mood == "menu",
          rejectInvalidMood: invalidMoodError instanceof Error,
        };
      } finally {
        INSTRUMENT.memory.setMemory("music", []);
      }
    },
  },
  collect: {
    signUp: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = await layer.collect.getPlayer();
      const player = {
        id: "player",
        email: "bia@feira.com",
        consent: true,
        expiresAt: 0,
      };
      const invalidEmails = ["bia", "bia@", "bia@feira", "bia @feira.com"];

      try {
        const signedUpPlayer = await layer.collect.signUp("  Bia   da Feira ", {
          ...player,
          email: " bia@feira.com ",
        });
        const { name: savedName } = COMPONENT.setting.getSetting();
        const visitor = await layer.collect.signUp("Bia", {
          ...player,
          email: "",
        });
        const invalidEmailErrors = await Promise.all(
          invalidEmails.map((email) =>
            layer.collect
              .signUp("Bia", { ...player, email })
              .catch((error) => error),
          ),
        );
        const longNameError = await layer.collect
          .signUp("B".repeat(31), player)
          .catch((error) => error);
        const missingConsentError = await layer.collect
          .signUp("Bia", { ...player, consent: false })
          .catch((error) => error);
        const missingPlayerError = await layer.collect
          .signUp("Bia", undefined as any)
          .catch((error) => error);

        return {
          signUp:
            savedName == "Bia da Feira" &&
            signedUpPlayer.email == "bia@feira.com",
          acceptMissingEmail: visitor.email == "",
          rejectInvalidEmail: invalidEmailErrors.every(
            (error) => error.cause?.code == "email",
          ),
          rejectLongName: longNameError.cause?.code == "name",
          rejectEmailWithoutConsent:
            missingConsentError.cause?.code == "consent",
          rejectMissingPlayer: missingPlayerError instanceof Error,
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    signOut: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = await layer.collect.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });

        return {
          signOut:
            (await layer.collect.signOut()) &&
            (await layer.collect.getPlayer()).email == "",
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    renewPlayer: async () => {
      const originalPlayer = await layer.collect.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 0,
        });

        return {
          renewPlayer: (await layer.collect.renewPlayer()).expiresAt > 0,
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    expirePlayer: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = await layer.collect.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "bia@feira.com",
          consent: true,
          expiresAt: 1,
        });

        return {
          expirePlayer:
            (await layer.collect.expirePlayer()) &&
            (await layer.collect.getPlayer()).email == "",
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
    getPlayer: async () => {
      return {
        getPlayer:
          JSON.stringify(await layer.collect.getPlayer()) ==
          JSON.stringify(SYSTEM.collection.getPlayer()),
      };
    },
    getAlbum: async () => {
      const originalPlayer = await layer.collect.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        const [album] = await layer.collect.getAlbum();

        return { getEmptyAlbum: album.cards.length == 0 };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    syncAlbum: async () => {
      const originalPlayer = await layer.collect.getPlayer();

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: `${crypto.randomUUID()}@feira.com`,
          consent: true,
          expiresAt: 0,
        });

        return {
          keepAlbumWithoutSpreadsheet:
            JSON.stringify(await layer.collect.syncAlbum()) ==
            JSON.stringify(await layer.collect.getAlbum()),
        };
      } finally {
        COMPONENT.player.updatePlayer(originalPlayer);
      }
    },
    pasteSticker: async () => {
      const originalSetting = COMPONENT.setting.getSetting();
      const originalPlayer = await layer.collect.getPlayer();
      const match = SYSTEM.game.startMatch("quick", "seu-ze");

      try {
        COMPONENT.player.updatePlayer({
          id: "player",
          email: "",
          consent: false,
          expiresAt: 0,
        });

        const ongoingMatchError = await layer.collect
          .pasteSticker(match.id)
          .catch((error) => error);
        const unknownMatchError = await layer.collect
          .pasteSticker(crypto.randomUUID())
          .catch((error) => error);

        COMPONENT.match.updateMatch([{ ...match, rivalCards: [] }]);

        return {
          acceptFinishedMatch:
            (await layer.collect.pasteSticker(match.id)).length == 0,
          rejectOngoingMatch: ongoingMatchError instanceof Error,
          rejectUnknownMatch: unknownMatchError.cause?.code == "unknown",
        };
      } finally {
        SYSTEM.game.deleteMatch([match.id]);
        COMPONENT.player.updatePlayer(originalPlayer);
        COMPONENT.setting.updateSetting(originalSetting);
      }
    },
  },
});

export default OPERATION;
