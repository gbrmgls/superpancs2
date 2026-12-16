import type { MODEL } from "../../1-MODEL/index.ts";

const collect = (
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
): ReturnType<MODEL["MANUAL"]["OPERATION"]>["collect"] => ({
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
        rejectEmailWithoutConsent: missingConsentError.cause?.code == "consent",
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
});

export default collect;
